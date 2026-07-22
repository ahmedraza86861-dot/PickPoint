const express = require('express');
const { body } = require('express-validator');
const driverController = require('./driver.controller');
const { requireAuth, requireRole } = require('./auth.middleware');
const validate = require('./validate.middleware');

const router = express.Router();

router.post('/register', requireAuth, requireRole('driver'), [
  body('cnic_number').notEmpty(),
  body('license_number').notEmpty(),
  body('vehicle_type').isIn(['bike', 'rickshaw', 'economy', 'sedan', 'van']),
], validate, driverController.registerDriver);

router.put('/status', requireAuth, requireRole('driver'), [
  body('is_online').isBoolean(),
], validate, driverController.setStatus);

router.put('/location', requireAuth, requireRole('driver'), [
  body('lat').isFloat(),
  body('lng').isFloat(),
], validate, driverController.updateLocation);

router.get('/earnings', requireAuth, requireRole('driver'), driverController.getEarnings);

module.exports = router;
