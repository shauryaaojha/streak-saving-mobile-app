import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
    AUTH_TOKEN: 'authToken',
    USER_DATA: 'userData',
    FCM_TOKEN: 'fcmToken',
};

/**
 * Save auth token
 */
export const saveAuthToken = async (token) => {
    try {
        await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
    } catch (error) {
        console.error('Error saving auth token:', error);
    }
};

/**
 * Get auth token
 */
export const getAuthToken = async () => {
    try {
        return await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
        console.error('Error getting auth token:', error);
        return null;
    }
};

/**
 * Save user data
 */
export const saveUserData = async (userData) => {
    try {
        await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(userData));
    } catch (error) {
        console.error('Error saving user data:', error);
    }
};

/**
 * Get user data
 */
export const getUserData = async () => {
    try {
        const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Error getting user data:', error);
        return null;
    }
};

/**
 * Clear all auth data (logout)
 */
export const clearAuthData = async () => {
    try {
        await AsyncStorage.multiRemove([
            STORAGE_KEYS.AUTH_TOKEN,
            STORAGE_KEYS.USER_DATA,
        ]);
    } catch (error) {
        console.error('Error clearing auth data:', error);
    }
};

/**
 * Check if user is logged in
 */
export const isLoggedIn = async () => {
    try {
        const token = await getAuthToken();
        return !!token;
    } catch (error) {
        console.error('Error checking login status:', error);
        return false;
    }
};
