// All of the API's error handling lives here, so the controllers can just deal
// with the case where everything works and not repeat try/catch everywhere.

// Wraps an async controller. If it throws, the error is passed to next() and ends
// up in errorHandler below, which saves writing try/catch in every controller.
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// Runs when the URL did not match any route, and turns that into a 404 error.
const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
};

// The one error handler for the whole API. It is added last in server.js. It picks
// the status code and always replies in the same shape, { message }, so the front
// end only has to handle one format.
// Express only treats a function as an error handler if it takes 4 arguments, so
// next has to stay here even though it is not used.
const errorHandler = (err, req, res, next) => {
  // If a controller already set a status (like 404) keep it, otherwise use 500.
  let status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  // Turn the common Mongoose errors into sensible status codes.
  if (err.name === 'ValidationError') status = 400; // a required field was missing
  if (err.name === 'CastError') status = 404; // the id was not a valid ObjectId

  // Errors that come from the login/register side.
  let message = err.message;
  if (err.code === 11000) {
    // MongoDB's duplicate key error, which here means the username is taken.
    status = 400;
    message = 'Username already taken';
  }
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Not authenticated';
  }

  res.status(status).json({ message });
};

module.exports = { asyncHandler, notFound, errorHandler };
