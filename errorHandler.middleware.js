const { failure } = require('./response.util');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('Unhandled error:', err);
  const statusCode = err.statusCode || 500;
  return failure(res, err.message || 'Internal server error', statusCode);
}

module.exports = errorHandler;
