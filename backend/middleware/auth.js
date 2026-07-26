const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { asyncHandler } = require('./errorHandler');

// Checks that the request has a valid login token. It reads the token, finds the
// user it belongs to, and puts them on req.user so the controllers can use them.
// If anything is wrong the request is rejected with a 401.
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    res.status(401);
    throw new Error('Not authenticated');
  }

  // jwt.verify throws if the token is fake or expired, and the error handler
  // turns that into a 401.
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
