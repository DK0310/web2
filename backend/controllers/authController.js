const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Word = require('../models/Word');
const starterWords = require('../data/starterWords');
const { asyncHandler } = require('../middleware/errorHandler');

// Makes a login token that lasts 7 days. It only holds the user's id, nothing secret.
const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Builds the user object we send back. It leaves out the password on purpose.
const publicUser = (u) => ({ id: u._id, username: u.username });

// POST /api/auth/register  -- make an account and log straight in
exports.register = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  // The User schema checks the fields and hashes the password for us.
  const user = await User.create({ username, password });
  // Give the new account its own copy of the starter words, otherwise they would
  // log in to a completely empty list. seed.js uses the same file.
  await Word.insertMany(starterWords.map((w) => ({ ...w, owner: user._id })));
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
});

// POST /api/auth/login  -- check the password and hand back a token
exports.login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  // select('+password') is needed because the schema normally hides the password.
  const user = await User.findOne({ username: (username || '').toLowerCase() }).select('+password');
  // The message is the same either way, so an attacker cannot work out which
  // usernames actually exist.
  if (!user || !(await user.comparePassword(password || ''))) {
    res.status(401);
    throw new Error('Invalid username or password');
  }
  res.json({ token: signToken(user._id), user: publicUser(user) });
});

// GET /api/auth/me  -- who am I? The protect middleware has already found the user.
exports.me = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});
