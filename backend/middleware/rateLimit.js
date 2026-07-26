const rateLimit = require('express-rate-limit');

// Limits how many login and register attempts one IP address can make, so nobody
// can sit there guessing passwords. 30 tries in 15 minutes is plenty for a real
// user but far too slow for an automated attack.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true, // sends the RateLimit headers back to the client
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please wait a few minutes and try again.' },
});

module.exports = { authLimiter };
