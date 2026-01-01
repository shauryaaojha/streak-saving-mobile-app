const express = require('express');
const router = express.Router();
const { addSaving, getSavingHistory, getSavingStats } = require('../controllers/savingController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected
router.post('/add', protect, addSaving);
router.get('/history', protect, getSavingHistory);
router.get('/stats', protect, getSavingStats);

module.exports = router;
