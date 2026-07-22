const express = require('express');
const { body } = require('express-validator');
const rideController = require('./ride.controller');
const { requireAuth } = require('./auth.middleware');
const validate = require('./validate.middleware');

const router = express.Router();

router.post('/estimate', requireAuth, [
  body('pickup.lat').isFloat(),
  body('pickup.lng').isFloat(),
  body('dropoff.lat').isFloat(),
  body('dropoff.lng').isFloat(),
  body('vehicle_type').isIn(['bike', 'rickshaw', 'economy', 'sedan', 'van']),
], validate, rideController.estimateFare);

router.post('/book', requireAuth, [
  body('pickup.lat').isFloat(),
  body('dropoff.lat').isFloat(),
  body('vehicle_type').isIn(['bike', 'rickshaw', 'economy', 'sedan', 'van']),
  body('payment_method').isIn(['cash', 'wallet', 'jazzcash', 'easypaisa', 'nayapay']),
], validate, rideController.bookRide);

router.get('/active', requireAuth, rideController.getActiveRide);
router.get('/history', requireAuth, rideController.getHistory);
router.get('/:id', requireAuth, rideController.getRide);

router.put('/:id/status', requireAuth, [
  body('status').isIn(['accepted', 'arrived', 'in_progress', 'completed', 'cancelled']),
], validate, rideController.updateRideStatus);

module.exports = router;
