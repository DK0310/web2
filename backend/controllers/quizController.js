const mongoose = require('mongoose');
const Word = require('../models/Word');
const QuizResult = require('../models/QuizResult');
const { asyncHandler } = require('../middleware/errorHandler');

// Quiz results + performance stats (Phase 6c). Same conventions as wordController:
// thin controllers wrapped in asyncHandler (no try/catch), every query scoped to
// req.user (set by the `protect` middleware) so users only see their own data.

const DAILY_GOAL = 20; // target number of quiz questions answered per day
const WEAK_LIMIT = 10; // how many weak words the practice mode pulls

// --- helpers -----------------------------------------------------------------

// Convert a Date to a UTC "day number" (days since the epoch) so we can compare
// calendar days and measure streaks without time-of-day noise.
function dayNumber(date) {
  return Math.floor(new Date(date).getTime() / 86400000);
}

// Given the set of active day-numbers, count consecutive days ending today
// (a missed today but active yesterday still counts as a live streak).
function currentStreak(daySet) {
  const today = dayNumber(Date.now());
  let anchor = daySet.has(today) ? today : daySet.has(today - 1) ? today - 1 : null;
  if (anchor === null) return 0;
  let streak = 0;
  while (daySet.has(anchor)) {
    streak++;
    anchor--;
  }
  return streak;
}

// Longest run of consecutive active days across all history.
function longestStreak(days) {
  const sorted = [...days].sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  let prev = null;
  for (const d of sorted) {
    run = prev !== null && d === prev + 1 ? run + 1 : 1;
    if (run > best) best = run;
    prev = d;
  }
  return best;
}

// Words the user is weakest at: answered at least once, sorted by accuracy asc
// (ties broken by fewest attempts). Returns full word docs for building questions.
function weakWordsPipeline(owner, limit) {
  return [
    { $match: { owner, timesSeen: { $gt: 0 } } },
    { $addFields: { accuracy: { $divide: ['$timesCorrect', '$timesSeen'] } } },
    { $sort: { accuracy: 1, timesSeen: 1 } },
    { $limit: limit },
  ];
}

// --- controllers -------------------------------------------------------------

// POST /api/quiz/results
// Body: { direction, answers: [{ wordId, correct }] }
// Records one finished quiz and folds each answer into the word's counters.
exports.submitResult = asyncHandler(async (req, res) => {
  const owner = req.user._id;
  const { direction, answers } = req.body;

  // Derive score/total from the answers themselves (don't trust a client total).
  const total = answers.length;
  const score = answers.filter((a) => a.correct).length;

  // Bump per-word counters — one $inc per answered word (only for valid ids we own).
  const ops = answers
    .filter((a) => mongoose.Types.ObjectId.isValid(a.wordId))
    .map((a) => ({
      updateOne: {
        filter: { _id: a.wordId, owner },
        update: { $inc: { timesSeen: 1, timesCorrect: a.correct ? 1 : 0 } },
      },
    }));
  if (ops.length) await Word.bulkWrite(ops);

  const result = await QuizResult.create({ owner, direction, score, total });
  res.status(201).json(result);
});

// GET /api/quiz/weak-words  — pool for the "practice my weak words" quiz mode
exports.getWeakWords = asyncHandler(async (req, res) => {
  const words = await Word.aggregate(weakWordsPipeline(req.user._id, WEAK_LIMIT));
  res.json(words);
});

// GET /api/quiz/stats  — quiz metrics for the Stats page
exports.getQuizStats = asyncHandler(async (req, res) => {
  const owner = req.user._id;
  const results = await QuizResult.find({ owner }).select('score total createdAt').lean();

  const totalQuizzes = results.length;
  const questions = results.reduce((sum, r) => sum + r.total, 0);
  const correct = results.reduce((sum, r) => sum + r.score, 0);
  const averageScorePct = questions ? Math.round((correct / questions) * 100) : 0;

  // Streaks + today's progress, derived from result timestamps.
  const days = results.map((r) => dayNumber(r.createdAt));
  const daySet = new Set(days);
  const today = dayNumber(Date.now());
  const todayCount = results
    .filter((r) => dayNumber(r.createdAt) === today)
    .reduce((sum, r) => sum + r.total, 0);

  // A short weak-words list for the panel (english + accuracy%).
  const weak = await Word.aggregate([
    ...weakWordsPipeline(owner, 5),
    { $project: { english: 1, timesSeen: 1, timesCorrect: 1, accuracy: 1 } },
  ]);

  res.json({
    totalQuizzes,
    averageScorePct,
    currentStreak: currentStreak(daySet),
    longestStreak: longestStreak(days),
    dailyGoal: DAILY_GOAL,
    todayCount,
    weakWords: weak.map((w) => ({
      english: w.english,
      accuracyPct: Math.round(w.accuracy * 100),
      timesSeen: w.timesSeen,
    })),
  });
});
