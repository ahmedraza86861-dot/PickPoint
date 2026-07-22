const express = require('express');
const { body } = require('express-validator');
const paymentController = require('./payment.controller');
const { requireAuth } = require('./auth.middleware');
const validate = require('./validate.middleware');

const router = express.Router();

router.post('/initiate', requireAuth, [
  body('ride_id').isUUID(),
  body('method').isIn(['jazzcash', 'easypaisa', 'nayapay', 'cash', 'wallet']),
  body('amount').isFloat({ min: 1 }),
], validate, paymentController.initiatePayment);

router.post('/verify', requireAuth, [
  body('transaction_id').isUUID(),
], validate, paymentController.verifyPayment);

router.get('/history', requireAuth, paymentController.getTransactionHistory);
router.get('/wallet/balance', requireAuth, paymentController.getWalletBalance);

module.exports = router;
