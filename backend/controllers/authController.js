const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');

// Sign a 7-day JWT carrying just the user id.
const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Shape the user object returned to the client — never include the password hash.
const publicUser = (u) => ({ id: u._id, username: u.username });

// POST /api/auth/register  — create an account and return a token
exports.register = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  // Model validation (required/minlength) and hashing happen in the schema.
  const user = await User.create({ username, password });
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
});

// POST /api/auth/login  — verify credentials and return a token
exports.login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username: (username || '').toLowerCase() }).select('+password');
  // Same generic message whether the username or the password is wrong (don't leak which).
  if (!user || !(await user.comparePassword(password || ''))) {
    res.status(401);
    throw new Error('Invalid username or password');
  }
  res.json({ token: signToken(user._id), user: publicUser(user) });
});

// GET /api/auth/me  — the current user (behind `protect`)
exports.me = asyncHandler(async (req, res) => {
  res.json({ user: publicUser(req.user) });
});
