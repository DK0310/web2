const mongoose = require('mongoose');

// One finished quiz for one user (Phase 6c). This is the source of truth for the
// Stats page's quiz metrics: history, average score, daily streak and daily goal.
// Per-word accuracy lives on the Word counters instead (see models/Word.js).
const quizResultSchema = new mongoose.Schema(
  {
    // Who took the quiz — every query is scoped to this (per-user, like Word.owner).
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // Translation direction, e.g. 'en-fr' or 'en-de' (English → French / German).
    direction: { type: String, required: true, trim: true },
    score: { type: Number, required: true, min: 0 }, // number correct
    total: { type: Number, required: true, min: 1 }, // number of questions
  },
  { timestamps: true } // createdAt is the "when" used for streaks / daily goal
);

module.exports = mongoose.model('QuizResult', quizResultSchema);
