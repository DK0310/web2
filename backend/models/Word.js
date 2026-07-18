const mongoose = require('mongoose');

// A vocabulary entry. The base lab system has 2 languages (english + french);
// for the coursework we add a 3rd language (german) -- mark booster #3.
const wordSchema = new mongoose.Schema(
  {
    english: { type: String, required: true, trim: true },
    french: { type: String, required: true, trim: true },
    german: { type: String, required: true, trim: true }, // added 3rd language
    category: { type: String, trim: true, default: 'general' },
    // Each word belongs to the user who created it (per-user word lists).
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    // Quiz performance counters (Phase 6c) — updated when this word is answered in a quiz.
    // accuracy = timesCorrect / timesSeen; drives the "practice my weak words" mode.
    timesSeen: { type: Number, default: 0 },
    timesCorrect: { type: Number, default: 0 },
    // Whether the user has starred this word to focus on it (favorites filter + decks).
    favorite: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Word', wordSchema);
