// Centralized async error handling for the API.
// Goal: keep controllers focused on the happy path (no repetitive try/catch).
// See ARCHITECTURE.md §4.3.

// Wrap an async controller so any thrown/rejected error is forwarded to Express's
// error-handling middleware via next(), instead of needing a try/catch in every controller.
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// 404 handler — runs when no route matched the request.
const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
};

// Central error-handling middleware. Registered LAST in server.js (after the routes).
// It decides the HTTP status code and returns one consistent JSON error shape.
// NOTE: Express identifies this as an error handler by its 4 arguments — `next`
// must stay in the signature even though it is unused.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Start from any status a controller already set (e.g. 404), otherwise 500.
  let status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  // Map common Mongoose errors to the correct status code.
  if (err.name === 'ValidationError') status = 400; // e.g. required field missing
  if (err.name === 'CastError') status = 404; // malformed id → treat as not found

  // Auth-related mappings.
  let message = err.message;
  if (err.code === 11000) {
    // Duplicate unique key (e.g. username already registered).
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
