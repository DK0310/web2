const Word = require('../models/Word');
const { asyncHandler } = require('../middleware/errorHandler');

// Every controller here is wrapped in asyncHandler, so if something throws it goes
// straight to the error handler and there is no try/catch in this file. They all
// filter on req.user (set by the protect middleware) so a user can only ever see
// and change their own words.

// The search box builds a regular expression, so any regex characters the user
// types have to be escaped first. Without this, searching for something like "("
// would crash the query with a syntax error instead of just finding nothing.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/words  -- the user's words, optionally filtered by ?search=, ?category=
// and ?favorite=true
exports.getWords = asyncHandler(async (req, res) => {
  const { search, category, favorite } = req.query;
  const filter = { owner: req.user._id };
  if (category) filter.category = category;
  if (favorite === 'true') filter.favorite = true; // only starred words
  if (search) {
    // $or means the search text can match any of the three languages.
    const rx = new RegExp(escapeRegex(search), 'i'); // 'i' makes it case-insensitive
    filter.$or = [{ english: rx }, { french: rx }, { japanese: rx }];
  }
  const words = await Word.find(filter).sort({ createdAt: -1 }); // newest first
  res.json(words);
});

// GET /api/words/:id  -- one word, used to fill in the edit form
exports.getWord = asyncHandler(async (req, res) => {
  const word = await Word.findOne({ _id: req.params.id, owner: req.user._id });
  if (!word) {
    res.status(404);
    throw new Error('Word not found');
  }
  res.json(word);
});

// POST /api/words  -- create a word and set the logged in user as its owner
exports.createWord = asyncHandler(async (req, res) => {
  const word = await Word.create({ ...req.body, owner: req.user._id });
  res.status(201).json(word); // 201 means created
});

// PUT /api/words/:id  -- update a word
// Searching by id and owner together means someone else's word is simply not
// found, so one user can never edit another user's words.
exports.updateWord = asyncHandler(async (req, res) => {
  const word = await Word.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    req.body,
    { new: true, runValidators: true } // return the updated word and check the schema
  );
  if (!word) {
    res.status(404);
    throw new Error('Word not found');
  }
  res.json(word);
});

// DELETE /api/words/:id  -- delete a word, again only if this user owns it
exports.deleteWord = asyncHandler(async (req, res) => {
  const word = await Word.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!word) {
    res.status(404);
    throw new Error('Word not found');
  }
  res.json({ message: 'Word deleted' });
});

// GET /api/words/stats/summary  -- the numbers shown on the Stats page
exports.getStats = asyncHandler(async (req, res) => {
  const owner = req.user._id;
  const total = await Word.countDocuments({ owner });
  // An aggregation groups the user's words by category and counts each group.
  const byCategory = await Word.aggregate([
    { $match: { owner } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } }, // biggest category first
  ]);
  res.json({ total, byCategory });
});
