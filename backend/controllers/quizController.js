const mongoose = require('mongoose');
const Word = require('../models/Word');
const QuizResult = require('../models/QuizResult');
const { asyncHandler } = require('../middleware/errorHandler');

// Saving quiz results and working out the stats from them. Same style as
// wordController: asyncHandler instead of try/catch, and everything filtered by
// req.user so one user never sees another user's results.

const DAILY_GOAL = 20; // how many questions a day the Stats page aims for
const WEAK_LIMIT = 10; // how many weak words the practice mode asks for

// --- helpers ---

// Turns a date into a plain day number (how many whole days since 1 Jan 1970).
// Comparing those numbers is an easy way to tell if two results are on the same
// day without worrying about the time.
function dayNumber(date) {
  return Math.floor(new Date(date).getTime() / 86400000);
}

// Counts back from today to see how many days in a row have a quiz in them.
// If there is nothing today but there was one yesterday the streak is still alive,
// because the day is not over yet.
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

// The best run of days in a row the user has ever managed. It sorts the days and
// counts how long each unbroken run is, keeping the longest.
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

// The aggregation steps for finding the user's worst words. It only looks at words
// they have actually been asked, works out the accuracy, then sorts worst first.
// Two controllers use it, so it is written once here.
function weakWordsPipeline(owner, limit) {
  return [
    { $match: { owner, timesSeen: { $gt: 0 } } },
    { $addFields: { accuracy: { $divide: ['$timesCorrect', '$timesSeen'] } } },
    { $sort: { accuracy: 1, timesSeen: 1 } }, // if two are equal, the less practised first
    { $limit: limit },
  ];
}

// --- controllers ---

// POST /api/quiz/results
// The browser sends { direction, answers: [{ wordId, correct }] } when a quiz ends.
exports.submitResult = asyncHandler(async (req, res) => {
  const owner = req.user._id;
  const { direction, answers } = req.body;

  // The score is counted here from the answers rather than being taken from the
  // browser, so it cannot be faked.
  const total = answers.length;
  const score = answers.filter((a) => a.correct).length;

  // Update the counters on each word that was asked. bulkWrite sends them all in
  // one go instead of one database call per answer. Ids that are not real ObjectIds
  // are dropped, and the owner filter means only this user's words can change.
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

// GET /api/quiz/weak-words  -- the words the "my weak words" quiz mode uses
exports.getWeakWords = asyncHandler(async (req, res) => {
  const words = await Word.aggregate(weakWordsPipeline(req.user._id, WEAK_LIMIT));
  res.json(words);
});

// GET /api/quiz/stats  -- everything the quiz panel on the Stats page needs
exports.getQuizStats = asyncHandler(async (req, res) => {
  const owner = req.user._id;
  // lean() gives plain objects instead of full Mongoose documents, which is all
  // that is needed for adding numbers up.
  const results = await QuizResult.find({ owner }).select('score total createdAt').lean();

  const totalQuizzes = results.length;
  const questions = results.reduce((sum, r) => sum + r.total, 0);
  const correct = results.reduce((sum, r) => sum + r.score, 0);
  // The check for 0 avoids dividing by zero when there are no quizzes yet.
  const averageScorePct = questions ? Math.round((correct / questions) * 100) : 0;

  // The streaks and today's total all come from the dates on the saved results.
  const days = results.map((r) => dayNumber(r.createdAt));
  const daySet = new Set(days); // a Set makes "was this day used?" quick to check
  const today = dayNumber(Date.now());
  const todayCount = results
    .filter((r) => dayNumber(r.createdAt) === today)
    .reduce((sum, r) => sum + r.total, 0);

  // A short list of weak words for the panel. $project keeps only the fields the
  // page actually shows.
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
