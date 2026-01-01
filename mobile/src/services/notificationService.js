import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usersAPI } from './api';

/**
 * Request notification permissions
 */
export const requestNotificationPermission = async () => {
    try {
        const authStatus = await messaging().requestPermission();
        const enabled =
            authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
            authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (enabled) {
            console.log('Notification permission granted');
            return true;
        } else {
            console.log('Notification permission denied');
            return false;
        }
    } catch (error) {
        console.error('Error requesting notification permission:', error);
        return false;
    }
};

/**
 * Get FCM token and register with backend
 */
export const registerFCMToken = async () => {
    try {
        const hasPermission = await requestNotificationPermission();

        if (!hasPermission) {
            console.log('No notification permission, skipping FCM registration');
            return null;
        }

        const fcmToken = await messaging().getToken();

        if (fcmToken) {
            console.log('FCM Token:', fcmToken);

            // Save token to backend
            try {
                await usersAPI.updateFCMToken(fcmToken);
                await AsyncStorage.setItem('fcmToken', fcmToken);
                console.log('FCM token registered with backend');
            } catch (error) {
                console.error('Error registering FCM token with backend:', error);
            }

            return fcmToken;
        }

        return null;
    } catch (error) {
        console.error('Error getting FCM token:', error);
        return null;
    }
};

/**
 * Handle foreground notifications
 */
export const setupForegroundNotificationHandler = () => {
    const unsubscribe = messaging().onMessage(async (remoteMessage) => {
        console.log('Foreground notification received:', remoteMessage);

        // You can show a custom in-app notification here
        // For now, we'll just log it
        if (remoteMessage.notification) {
            console.log('Notification Title:', remoteMessage.notification.title);
            console.log('Notification Body:', remoteMessage.notification.body);
        }
    });

    return unsubscribe;
};

/**
 * Handle background/quit state notifications
 */
export const setupBackgroundNotificationHandler = () => {
    messaging().setBackgroundMessageHandler(async (remoteMessage) => {
        console.log('Background notification received:', remoteMessage);
    });
};

/**
 * Handle notification tap when app is in background
 */
export const getInitialNotification = async () => {
    const remoteMessage = await messaging().getInitialNotification();

    if (remoteMessage) {
        console.log('App opened from notification:', remoteMessage);
        return remoteMessage;
    }

    return null;
};

/**
 * Listen for notification taps when app is in background
 */
export const setupNotificationOpenedListener = () => {
    const unsubscribe = messaging().onNotificationOpenedApp((remoteMessage) => {
        console.log('Notification opened app:', remoteMessage);
        // Navigate to appropriate screen based on notification data
    });

    return unsubscribe;
};

/**
 * Initialize all notification handlers
 */
export const initializeNotifications = async () => {
    try {
        // Request permission and register token
        await registerFCMToken();

        // Setup handlers
        setupBackgroundNotificationHandler();
        const foregroundUnsubscribe = setupForegroundNotificationHandler();
        const openedUnsubscribe = setupNotificationOpenedListener();

        // Check if app was opened from a notification
        await getInitialNotification();

        return () => {
            foregroundUnsubscribe();
            openedUnsubscribe();
        };
    } catch (error) {
        console.error('Error initializing notifications:', error);
        return () => { };
    }
};
