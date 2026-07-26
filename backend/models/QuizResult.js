const mongoose = require('mongoose');

// One finished quiz belonging to one user. The Stats page works these out from
// here: how many quizzes, the average score, the daily streak and the daily goal.
// Accuracy for a single word is kept on the Word model instead.
const quizResultSchema = new mongoose.Schema(
  {
    // Who took the quiz. Queries filter on this, the same as Word.owner does.
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // Which way round the quiz was, either 'en-fr' or 'en-ja'.
    direction: { type: String, required: true, trim: true },
    score: { type: Number, required: true, min: 0 }, // how many were right
    total: { type: Number, required: true, min: 1 }, // how many questions there were
  },
  { timestamps: true } // createdAt is the date the streak calculation uses
);

module.exports = mongoose.model('QuizResult', quizResultSchema);
