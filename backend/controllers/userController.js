const User = require('../models/User');

/**
 * @route   GET /api/users/profile
 * @desc    Get user profile
 * @access  Private
 */
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .populate('friends', 'username name streak')
            .select('-password');

        res.status(200).json({
            success: true,
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    name: user.name,
                    email: user.email,
                    streak: user.streak,
                    longestStreak: user.longestStreak,
                    totalSaved: user.totalSaved,
                    lastSaved: user.lastSaved,
                    friendsCount: user.friends.length,
                    createdAt: user.createdAt
                }
            }
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching profile',
            error: error.message
        });
    }
};

/**
 * @route   PUT /api/users/profile
 * @desc    Update user profile
 * @access  Private
 */
const updateProfile = async (req, res) => {
    try {
        const { name } = req.body;
        const user = await User.findById(req.user.id);

        if (name) {
            user.name = name;
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    name: user.name,
                    email: user.email
                }
            }
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating profile',
            error: error.message
        });
    }
};

/**
 * @route   PUT /api/users/fcm-token
 * @desc    Update FCM token for push notifications
 * @access  Private
 */
const updateFCMToken = async (req, res) => {
    try {
        const { fcmToken } = req.body;
        const user = await User.findById(req.user.id);

        if (!fcmToken) {
            return res.status(400).json({
                success: false,
                message: 'FCM token is required'
            });
        }

        user.fcmToken = fcmToken;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'FCM token updated successfully'
        });
    } catch (error) {
        console.error('Update FCM token error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating FCM token',
            error: error.message
        });
    }
};

module.exports = {
    getProfile,
    updateProfile,
    updateFCMToken
};
