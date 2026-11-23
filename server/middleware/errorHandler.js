// server/middleware/errorHandler.js — Global error handler
/**
 * Express global error handling middleware.
 * Catches all errors passed via next(err) and returns a structured JSON response.
 */
export function errorHandler(err, req, res, next) {
  console.error('❌ Server Error:', err.message);
  console.error(err.stack);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}
