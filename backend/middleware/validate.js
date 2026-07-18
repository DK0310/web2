const { validationResult } = require('express-validator');

// Runs after a set of express-validator rules: if any failed, respond 400 with the
// first message (routed through the central error handler). Edge validation +
// sanitisation, in addition to the Mongoose schema (defense in depth).
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    return next(new Error(errors.array()[0].msg));
  }
  next();
};

module.exports = { validate };
