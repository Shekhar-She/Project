const express = require('express');
const router = express.Router();
const {
  signup,
  login,
  forgotPassword,
  verifyOtp,
  resetPassword,
  getMe,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Public routes
router.post('/signup', signup);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/verify-otp', verifyOtp);
router.post('/reset-password', resetPassword);

// Protected route
router.get('/me', protect, getMe);

module.exports = router;
