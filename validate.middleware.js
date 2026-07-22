const { validationResult } = require('express-validator');
const { failure } = require('./response.util');

/**
 * Wrap an array of express-validator checks and run this after them:
 *   router.post('/x', [body('foo').notEmpty()], validate, controller.x)
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return failure(res, 'Validation failed', 422, errors.array());
  }
  next();
}

module.exports = validate;
