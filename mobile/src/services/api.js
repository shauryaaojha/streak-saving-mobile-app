import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Base URL - change this based on your environment
const API_BASE_URL = 'http://localhost:5000/api';
// For Android emulator: 'http://10.0.2.2:5000/api'
// For iOS simulator: 'http://localhost:5000/api'
// For physical device: 'http://YOUR_IP:5000/api'

// Create axios instance
const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('authToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            await AsyncStorage.removeItem('authToken');
            await AsyncStorage.removeItem('userData');
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
};

// Savings API
export const savingsAPI = {
    addSaving: (data) => api.post('/savings/add', data),
    getHistory: (params) => api.get('/savings/history', { params }),
    getStats: () => api.get('/savings/stats'),
};

// Friends API
export const friendsAPI = {
    sendRequest: (data) => api.post('/friends/request', data),
    acceptRequest: (requestId) => api.post(`/friends/accept/${requestId}`),
    rejectRequest: (requestId) => api.delete(`/friends/reject/${requestId}`),
    getFriends: () => api.get('/friends'),
    getRequests: () => api.get('/friends/requests'),
    searchUsers: (query) => api.get('/friends/search', { params: { query } }),
    removeFriend: (friendId) => api.delete(`/friends/${friendId}`),
};

// Users API
export const usersAPI = {
    getProfile: () => api.get('/users/profile'),
    updateProfile: (data) => api.put('/users/profile', data),
    updateFCMToken: (token) => api.put('/users/fcm-token', { fcmToken: token }),
};

export default api;
