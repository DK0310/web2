const rateLimit = require('express-rate-limit');

// Throttle auth attempts per IP to blunt brute-force / credential-stuffing.
// 30 requests / 15 min is generous for real use but stops automated guessing.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true, // send RateLimit-* headers
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please wait a few minutes and try again.' },
});

module.exports = { authLimiter };
