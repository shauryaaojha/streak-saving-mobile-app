const express = require('express');
const router = express.Router();
const {
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    getFriends,
    getFriendRequests,
    searchUsers,
    removeFriend
} = require('../controllers/friendController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected
router.post('/request', protect, sendFriendRequest);
router.post('/accept/:requestId', protect, acceptFriendRequest);
router.delete('/reject/:requestId', protect, rejectFriendRequest);
router.get('/', protect, getFriends);
router.get('/requests', protect, getFriendRequests);
router.get('/search', protect, searchUsers);
router.delete('/:friendId', protect, removeFriend);

module.exports = router;
