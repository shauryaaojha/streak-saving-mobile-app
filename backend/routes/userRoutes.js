const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, updateFCMToken } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/fcm-token', protect, updateFCMToken);

module.exports = router;
