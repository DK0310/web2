const mongoose = require('mongoose');

// One vocabulary entry. Each word is stored in three languages and belongs to one user.
const wordSchema = new mongoose.Schema(
  {
    english: { type: String, required: true, trim: true },
    french: { type: String, required: true, trim: true },
    // Japanese is kept as romaji (Latin letters) so it can be typed on any keyboard
    // and searched the same way as the other two languages.
    japanese: { type: String, required: true, trim: true },
    category: { type: String, trim: true, default: 'general' },
    // Who created the word. Every query filters on this so users only see their own.
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // Quiz counters. They go up each time the word is answered in a quiz, and
    // timesCorrect / timesSeen gives the accuracy used by the weak words mode.
    timesSeen: { type: Number, default: 0 },
    timesCorrect: { type: Number, default: 0 },
    // True if the user has starred the word (used by the favorites filter and deck).
    favorite: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Word', wordSchema);
