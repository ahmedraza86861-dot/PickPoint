const express = require('express');
const { body } = require('express-validator');
const authController = require('./auth.controller');
const validate = require('./validate.middleware');

const router = express.Router();

router.post('/register', [
  body('name').notEmpty(),
  body('phone').isMobilePhone('any'),
  body('password').isLength({ min: 6 }),
  body('role').optional().isIn(['passenger', 'driver']),
], validate, authController.register);

router.post('/verify-otp', [
  body('phone').isMobilePhone('any'),
  body('otp').isLength({ min: 6, max: 6 }),
], validate, authController.verifyOtp);

router.post('/login', [
  body('phone').isMobilePhone('any'),
  body('password').notEmpty(),
], validate, authController.login);

router.post('/resend-otp', [
  body('phone').isMobilePhone('any'),
], validate, authController.resendOtp);

module.exports = router;
