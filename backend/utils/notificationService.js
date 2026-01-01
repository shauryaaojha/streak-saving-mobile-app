const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
// Note: You'll need to download your service account key from Firebase Console
// and place it in the config folder
let firebaseInitialized = false;

const initializeFirebase = () => {
    if (firebaseInitialized) {
        return;
    }

    try {
        // Check if service account file exists
        const serviceAccount = require('../config/firebase-service-account.json');

        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
            projectId: process.env.FCM_PROJECT_ID
        });

        firebaseInitialized = true;
        console.log('Firebase Admin SDK initialized successfully');
    } catch (error) {
        console.warn('Firebase service account not found. Notifications will be disabled.');
        console.warn('To enable notifications, add firebase-service-account.json to backend/config/');
    }
};

/**
 * Send push notification to a user
 * @param {String} fcmToken - User's FCM token
 * @param {String} title - Notification title
 * @param {String} body - Notification body
 * @param {Object} data - Additional data payload
 */
const sendNotification = async (fcmToken, title, body, data = {}) => {
    if (!firebaseInitialized) {
        console.log('Firebase not initialized. Skipping notification.');
        return;
    }

    if (!fcmToken) {
        console.log('No FCM token provided. Skipping notification.');
        return;
    }

    const message = {
        notification: {
            title,
            body
        },
        data,
        token: fcmToken
    };

    try {
        const response = await admin.messaging().send(message);
        console.log('Successfully sent notification:', response);
        return response;
    } catch (error) {
        console.error('Error sending notification:', error);
        throw error;
    }
};

/**
 * Send daily reminder notification
 * @param {String} fcmToken - User's FCM token
 * @param {Number} currentStreak - User's current streak
 */
const sendDailyReminder = async (fcmToken, currentStreak) => {
    const title = "Don't break your streak 🔥";
    const body = currentStreak > 0
        ? `You're on a ${currentStreak} day streak! Save today to keep it going!`
        : "Start your saving streak today!";

    return sendNotification(fcmToken, title, body, {
        type: 'daily_reminder',
        streak: currentStreak.toString()
    });
};

/**
 * Send friend activity notification
 * @param {String} fcmToken - User's FCM token
 * @param {String} friendName - Friend's name
 * @param {Number} amount - Amount saved
 */
const sendFriendActivityNotification = async (fcmToken, friendName, amount) => {
    const title = "Friend Activity 💸";
    const body = `${friendName} just saved ₹${amount}!`;

    return sendNotification(fcmToken, title, body, {
        type: 'friend_activity',
        friendName,
        amount: amount.toString()
    });
};

/**
 * Send streak broken notification
 * @param {String} fcmToken - User's FCM token
 * @param {Number} brokenStreak - The streak that was broken
 */
const sendStreakBrokenNotification = async (fcmToken, brokenStreak) => {
    const title = "Your streak has ended 😢";
    const body = `Your ${brokenStreak} day streak is over. Start again today!`;

    return sendNotification(fcmToken, title, body, {
        type: 'streak_broken',
        brokenStreak: brokenStreak.toString()
    });
};

/**
 * Send new friend request notification
 * @param {String} fcmToken - User's FCM token
 * @param {String} requesterName - Name of person who sent request
 */
const sendFriendRequestNotification = async (fcmToken, requesterName) => {
    const title = "New Friend Request 👋";
    const body = `${requesterName} wants to be your friend!`;

    return sendNotification(fcmToken, title, body, {
        type: 'friend_request',
        requesterName
    });
};

module.exports = {
    initializeFirebase,
    sendNotification,
    sendDailyReminder,
    sendFriendActivityNotification,
    sendStreakBrokenNotification,
    sendFriendRequestNotification
};
