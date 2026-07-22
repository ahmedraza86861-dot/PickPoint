const express = require('express');
const { body } = require('express-validator');
const userController = require('./user.controller');
const { requireAuth } = require('./auth.middleware');
const validate = require('./validate.middleware');

const router = express.Router();

router.get('/profile', requireAuth, userController.getProfile);

router.put('/profile', requireAuth, [
  body('email').optional().isEmail(),
  body('language_pref').optional().isIn(['ur', 'en']),
], validate, userController.updateProfile);

router.post('/saved-addresses', requireAuth, [
  body('address').notEmpty(),
  body('lat').isFloat(),
  body('lng').isFloat(),
], validate, userController.addSavedAddress);

router.delete('/saved-addresses/:id', requireAuth, userController.deleteSavedAddress);

module.exports = router;
