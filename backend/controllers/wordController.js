const Word = require('../models/Word');
const { asyncHandler } = require('../middleware/errorHandler');

// Controllers are wrapped in asyncHandler so thrown errors flow to the central
// error middleware (no try/catch here). Every query is scoped to req.user (set by
// the `protect` middleware) so users only ever see and touch their own words.

// GET /api/words  -- list the current user's words (optional ?search= and ?category=)
exports.getWords = asyncHandler(async (req, res) => {
  const { search, category, favorite } = req.query;
  const filter = { owner: req.user._id };
  if (category) filter.category = category;
  if (favorite === 'true') filter.favorite = true; // ?favorite=true → starred words only
  if (search) {
    const rx = new RegExp(search, 'i');
    filter.$or = [{ english: rx }, { french: rx }, { german: rx }];
  }
  const words = await Word.find(filter).sort({ createdAt: -1 });
  res.json(words);
});

// GET /api/words/:id  -- single word owned by the current user
exports.getWord = asyncHandler(async (req, res) => {
  const word = await Word.findOne({ _id: req.params.id, owner: req.user._id });
  if (!word) {
    res.status(404);
    throw new Error('Word not found');
  }
  res.json(word);
});

// POST /api/words  -- create, owned by the current user
exports.createWord = asyncHandler(async (req, res) => {
  const word = await Word.create({ ...req.body, owner: req.user._id });
  res.status(201).json(word);
});

// PUT /api/words/:id  -- update (only if owned by the current user)
exports.updateWord = asyncHandler(async (req, res) => {
  const word = await Word.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!word) {
    res.status(404);
    throw new Error('Word not found');
  }
  res.json(word);
});

// DELETE /api/words/:id  -- delete (only if owned by the current user)
exports.deleteWord = asyncHandler(async (req, res) => {
  const word = await Word.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!word) {
    res.status(404);
    throw new Error('Word not found');
  }
  res.json({ message: 'Word deleted' });
});

// GET /api/words/stats/summary  -- counts for the current user (mark booster #2)
exports.getStats = asyncHandler(async (req, res) => {
  const owner = req.user._id;
  const total = await Word.countDocuments({ owner });
  const byCategory = await Word.aggregate([
    { $match: { owner } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
  res.json({ total, byCategory });
});
