const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { asyncHandler } = require('./errorHandler');

// Route guard: require a valid Bearer JWT. Verifies the token, loads the user,
// and attaches it as req.user for downstream controllers. Any failure → 401.
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    res.status(401);
    throw new Error('Not authenticated');
  }

  // jwt.verify throws on a bad/expired token — the error handler maps that to 401.
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);
  if (!user) {
    res.status(401);
    throw new Error('Not authenticated');
  }

  req.user = user;
  next();
});

module.exports = { protect };
