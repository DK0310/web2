const { validationResult } = require('express-validator');

// Runs after the express-validator rules on a route. If any rule failed it sends
// back a 400 with the first message, through the central error handler.
// This is a second layer of checking on top of the rules in the Mongoose schemas.
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    return next(new Error(errors.array()[0].msg));
  }
  next();
};

module.exports = { validate };
