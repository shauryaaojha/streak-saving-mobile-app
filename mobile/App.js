import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar, View, ActivityIndicator } from 'react-native';
import { AuthNavigator, MainNavigator } from './src/navigation/AppNavigator';
import { isLoggedIn } from './src/utils/storage';
import { initializeNotifications } from './src/services/notificationService';
import { COLORS } from './src/constants/theme';

const App = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        checkAuthStatus();
        setupNotifications();
    }, []);

    const checkAuthStatus = async () => {
        const loggedIn = await isLoggedIn();
        setIsAuthenticated(loggedIn);
        setLoading(false);
    };

    const setupNotifications = async () => {
        try {
            await initializeNotifications();
        } catch (error) {
            console.error('Error setting up notifications:', error);
        }
    };

    // Re-check auth status periodically
    useEffect(() => {
        const interval = setInterval(checkAuthStatus, 1000);
        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background }}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
            {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
        </NavigationContainer>
    );
};

export default App;
