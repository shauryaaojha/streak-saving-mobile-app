const User = require('../models/User');
const SavingEntry = require('../models/SavingEntry');
const { calculateStreak, hasSavedToday, getStartOfDay } = require('../utils/streakCalculator');
const { sendFriendActivityNotification } = require('../utils/notificationService');

/**
 * @route   POST /api/savings/add
 * @desc    Add daily saving
 * @access  Private
 */
const addSaving = async (req, res) => {
    try {
        const { amount, note } = req.body;
        const userId = req.user.id;

        // Validate amount
        if (!amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid amount greater than 0'
            });
        }

        const user = await User.findById(userId);
        const today = getStartOfDay(new Date());

        // Check if user already saved today
        if (hasSavedToday(user.lastSaved, today)) {
            return res.status(400).json({
                success: false,
                message: 'You have already saved today! Come back tomorrow to continue your streak 🔥'
            });
        }

        // Calculate new streak
        const newStreak = calculateStreak(user.lastSaved, today, user.streak);

        // Create saving entry
        const savingEntry = await SavingEntry.create({
            userId,
            amount,
            date: today,
            note: note || ''
        });

        // Update user
        user.streak = newStreak;
        user.totalSaved += amount;
        user.lastSaved = today;
        await user.save();

        // Notify friends about the activity
        const friendsWithTokens = await User.find({
            _id: { $in: user.friends },
            fcmToken: { $exists: true, $ne: null }
        }).select('fcmToken');

        // Send notifications to friends (async, don't wait)
        friendsWithTokens.forEach(friend => {
            sendFriendActivityNotification(friend.fcmToken, user.name, amount)
                .catch(err => console.error('Error sending friend notification:', err));
        });

        res.status(201).json({
            success: true,
            message: `Great! Your streak is now ${newStreak} day${newStreak > 1 ? 's' : ''} 🔥`,
            data: {
                savingEntry: {
                    id: savingEntry._id,
                    amount: savingEntry.amount,
                    date: savingEntry.date,
                    note: savingEntry.note
                },
                user: {
                    streak: user.streak,
                    longestStreak: user.longestStreak,
                    totalSaved: user.totalSaved,
                    lastSaved: user.lastSaved
                }
            }
        });
    } catch (error) {
        console.error('Add saving error:', error);

        // Handle duplicate entry error (already saved today)
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'You have already saved today!'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error adding saving',
            error: error.message
        });
    }
};

/**
 * @route   GET /api/savings/history
 * @desc    Get user's saving history
 * @access  Private
 */
const getSavingHistory = async (req, res) => {
    try {
        const userId = req.user.id;
        const { limit = 30, page = 1 } = req.query;

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const savings = await SavingEntry.find({ userId })
            .sort({ date: -1 })
            .limit(parseInt(limit))
            .skip(skip);

        const total = await SavingEntry.countDocuments({ userId });

        res.status(200).json({
            success: true,
            data: {
                savings,
                pagination: {
                    total,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    pages: Math.ceil(total / parseInt(limit))
                }
            }
        });
    } catch (error) {
        console.error('Get saving history error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching saving history',
            error: error.message
        });
    }
};

/**
 * @route   GET /api/savings/stats
 * @desc    Get user's saving statistics
 * @access  Private
 */
const getSavingStats = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId);

        // Get this month's savings
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const monthSavings = await SavingEntry.aggregate([
            {
                $match: {
                    userId: user._id,
                    date: { $gte: startOfMonth }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            }
        ]);

        const monthTotal = monthSavings.length > 0 ? monthSavings[0].total : 0;
        const monthCount = monthSavings.length > 0 ? monthSavings[0].count : 0;

        res.status(200).json({
            success: true,
            data: {
                currentStreak: user.streak,
                longestStreak: user.longestStreak,
                totalSaved: user.totalSaved,
                lastSaved: user.lastSaved,
                thisMonth: {
                    total: monthTotal,
                    count: monthCount
                }
            }
        });
    } catch (error) {
        console.error('Get saving stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching saving statistics',
            error: error.message
        });
    }
};

module.exports = {
    addSaving,
    getSavingHistory,
    getSavingStats
};
