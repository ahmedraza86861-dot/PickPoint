const { verifyToken } = require('./jwt.util');
const { failure } = require('./response.util');

function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return failure(res, 'Missing or invalid Authorization header', 401);
  }

  const token = header.split(' ')[1];
  try {
    const decoded = verifyToken(token);
    req.user = decoded; // { id, role, phone }
    next();
  } catch (err) {
    return failure(res, 'Invalid or expired token', 401);
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return failure(res, 'Forbidden: insufficient permissions', 403);
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
