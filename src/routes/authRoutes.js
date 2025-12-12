const express = require('express');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes
router.post('/send-otp', authController.sendOTP);
router.post('/verify-otp', authController.verifyOTPAndLogin);
router.post('/verify-pin', authController.verifyPin);

// Protected routes
router.get('/me', authMiddleware, authController.getCurrentUser);
router.post('/set-pin', authMiddleware, authController.setPin);

module.exports = router;
