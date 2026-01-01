const User = require('../models/User');
const { sendFriendRequestNotification } = require('../utils/notificationService');

/**
 * @route   POST /api/friends/request
 * @desc    Send friend request
 * @access  Private
 */
const sendFriendRequest = async (req, res) => {
    try {
        const { username } = req.body;
        const userId = req.user.id;

        if (!username) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a username'
            });
        }

        // Find the user to add
        const friendUser = await User.findOne({ username: username.toLowerCase() });

        if (!friendUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Can't add yourself
        if (friendUser._id.toString() === userId) {
            return res.status(400).json({
                success: false,
                message: 'You cannot add yourself as a friend'
            });
        }

        const currentUser = await User.findById(userId);

        // Check if already friends
        if (currentUser.friends.includes(friendUser._id)) {
            return res.status(400).json({
                success: false,
                message: 'You are already friends with this user'
            });
        }

        // Check if request already sent
        if (friendUser.friendRequests.includes(userId)) {
            return res.status(400).json({
                success: false,
                message: 'Friend request already sent'
            });
        }

        // Check if the other user already sent you a request (auto-accept)
        if (currentUser.friendRequests.includes(friendUser._id)) {
            // Auto-accept: add to both friends lists
            currentUser.friends.push(friendUser._id);
            currentUser.friendRequests = currentUser.friendRequests.filter(
                id => id.toString() !== friendUser._id.toString()
            );

            friendUser.friends.push(userId);

            await currentUser.save();
            await friendUser.save();

            return res.status(200).json({
                success: true,
                message: `You are now friends with ${friendUser.name}!`,
                data: {
                    friend: {
                        id: friendUser._id,
                        username: friendUser.username,
                        name: friendUser.name,
                        streak: friendUser.streak,
                        lastSaved: friendUser.lastSaved
                    }
                }
            });
        }

        // Add to friend requests
        friendUser.friendRequests.push(userId);
        await friendUser.save();

        // Send notification
        if (friendUser.fcmToken) {
            sendFriendRequestNotification(friendUser.fcmToken, currentUser.name)
                .catch(err => console.error('Error sending friend request notification:', err));
        }

        res.status(200).json({
            success: true,
            message: 'Friend request sent successfully'
        });
    } catch (error) {
        console.error('Send friend request error:', error);
        res.status(500).json({
            success: false,
            message: 'Error sending friend request',
            error: error.message
        });
    }
};

/**
 * @route   POST /api/friends/accept/:requestId
 * @desc    Accept friend request
 * @access  Private
 */
const acceptFriendRequest = async (req, res) => {
    try {
        const { requestId } = req.params;
        const userId = req.user.id;

        const currentUser = await User.findById(userId);
        const requester = await User.findById(requestId);

        if (!requester) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Check if request exists
        if (!currentUser.friendRequests.includes(requestId)) {
            return res.status(400).json({
                success: false,
                message: 'No friend request from this user'
            });
        }

        // Add to friends lists
        currentUser.friends.push(requestId);
        currentUser.friendRequests = currentUser.friendRequests.filter(
            id => id.toString() !== requestId
        );

        requester.friends.push(userId);

        await currentUser.save();
        await requester.save();

        res.status(200).json({
            success: true,
            message: `You are now friends with ${requester.name}!`,
            data: {
                friend: {
                    id: requester._id,
                    username: requester.username,
                    name: requester.name,
                    streak: requester.streak,
                    lastSaved: requester.lastSaved
                }
            }
        });
    } catch (error) {
        console.error('Accept friend request error:', error);
        res.status(500).json({
            success: false,
            message: 'Error accepting friend request',
            error: error.message
        });
    }
};

/**
 * @route   DELETE /api/friends/reject/:requestId
 * @desc    Reject friend request
 * @access  Private
 */
const rejectFriendRequest = async (req, res) => {
    try {
        const { requestId } = req.params;
        const userId = req.user.id;

        const currentUser = await User.findById(userId);

        currentUser.friendRequests = currentUser.friendRequests.filter(
            id => id.toString() !== requestId
        );

        await currentUser.save();

        res.status(200).json({
            success: true,
            message: 'Friend request rejected'
        });
    } catch (error) {
        console.error('Reject friend request error:', error);
        res.status(500).json({
            success: false,
            message: 'Error rejecting friend request',
            error: error.message
        });
    }
};

/**
 * @route   GET /api/friends
 * @desc    Get friends list
 * @access  Private
 */
const getFriends = async (req, res) => {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId).populate('friends', 'username name streak longestStreak totalSaved lastSaved');

        const friendsData = user.friends.map(friend => ({
            id: friend._id,
            username: friend.username,
            name: friend.name,
            streak: friend.streak,
            longestStreak: friend.longestStreak,
            totalSaved: friend.totalSaved,
            lastSaved: friend.lastSaved,
            isActive: friend.lastSaved && (new Date() - new Date(friend.lastSaved)) < 86400000 // Active if saved in last 24 hours
        }));

        res.status(200).json({
            success: true,
            data: {
                friends: friendsData
            }
        });
    } catch (error) {
        console.error('Get friends error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching friends',
            error: error.message
        });
    }
};

/**
 * @route   GET /api/friends/requests
 * @desc    Get pending friend requests
 * @access  Private
 */
const getFriendRequests = async (req, res) => {
    try {
        const userId = req.user.id;

        const user = await User.findById(userId).populate('friendRequests', 'username name streak');

        const requestsData = user.friendRequests.map(requester => ({
            id: requester._id,
            username: requester.username,
            name: requester.name,
            streak: requester.streak
        }));

        res.status(200).json({
            success: true,
            data: {
                requests: requestsData
            }
        });
    } catch (error) {
        console.error('Get friend requests error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching friend requests',
            error: error.message
        });
    }
};

/**
 * @route   GET /api/friends/search
 * @desc    Search users by username
 * @access  Private
 */
const searchUsers = async (req, res) => {
    try {
        const { query } = req.query;
        const userId = req.user.id;

        if (!query || query.length < 2) {
            return res.status(400).json({
                success: false,
                message: 'Search query must be at least 2 characters'
            });
        }

        const users = await User.find({
            username: { $regex: query, $options: 'i' },
            _id: { $ne: userId }
        })
            .select('username name streak')
            .limit(10);

        res.status(200).json({
            success: true,
            data: {
                users: users.map(user => ({
                    id: user._id,
                    username: user.username,
                    name: user.name,
                    streak: user.streak
                }))
            }
        });
    } catch (error) {
        console.error('Search users error:', error);
        res.status(500).json({
            success: false,
            message: 'Error searching users',
            error: error.message
        });
    }
};

/**
 * @route   DELETE /api/friends/:friendId
 * @desc    Remove friend
 * @access  Private
 */
const removeFriend = async (req, res) => {
    try {
        const { friendId } = req.params;
        const userId = req.user.id;

        const currentUser = await User.findById(userId);
        const friend = await User.findById(friendId);

        if (!friend) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Remove from both friends lists
        currentUser.friends = currentUser.friends.filter(
            id => id.toString() !== friendId
        );
        friend.friends = friend.friends.filter(
            id => id.toString() !== userId
        );

        await currentUser.save();
        await friend.save();

        res.status(200).json({
            success: true,
            message: 'Friend removed successfully'
        });
    } catch (error) {
        console.error('Remove friend error:', error);
        res.status(500).json({
            success: false,
            message: 'Error removing friend',
            error: error.message
        });
    }
};

module.exports = {
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    getFriends,
    getFriendRequests,
    searchUsers,
    removeFriend
};
