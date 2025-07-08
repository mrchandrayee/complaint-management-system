const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const rateLimitMiddleware = require('../middleware/rateLimitMiddleware');

const router = express.Router();

// Validation rules
const registerValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('phone')
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('userType')
    .isIn(['poster', 'solver', 'both'])
    .withMessage('Invalid user type')
];

const loginValidation = [
  body('identifier')
    .notEmpty()
    .withMessage('Email or phone is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

const otpValidation = [
  body('phone')
    .isMobilePhone()
    .withMessage('Please provide a valid phone number'),
  body('otp')
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('OTP must be 6 digits')
];

// Routes
router.post('/register', registerValidation, authController.register);
router.post('/login', loginValidation, authController.login);
router.post('/logout', authMiddleware.authenticate, authController.logout);
router.post('/refresh-token', authController.refreshToken);

// OTP routes
router.post('/send-otp', 
  rateLimitMiddleware.otpLimiter,
  body('phone').isMobilePhone().withMessage('Valid phone number required'),
  authController.sendOTP
);
router.post('/verify-otp', otpValidation, authController.verifyOTP);

// Password reset
router.post('/forgot-password',
  rateLimitMiddleware.passwordResetLimiter,
  body('email').isEmail().withMessage('Valid email required'),
  authController.forgotPassword
);
router.post('/reset-password',
  body('token').notEmpty().withMessage('Reset token required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  authController.resetPassword
);

// Email verification
router.get('/verify-email/:token', authController.verifyEmail);
router.post('/resend-verification',
  authMiddleware.authenticate,
  authController.resendEmailVerification
);

// Account management
router.post('/change-password',
  authMiddleware.authenticate,
  body('currentPassword').notEmpty().withMessage('Current password required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  authController.changePassword
);

router.delete('/delete-account',
  authMiddleware.authenticate,
  body('password').notEmpty().withMessage('Password required for account deletion'),
  authController.deleteAccount
);

// Profile routes
router.get('/me', authMiddleware.authenticate, authController.getProfile);
router.put('/profile', authMiddleware.authenticate, authController.updateProfile);

module.exports = router;
