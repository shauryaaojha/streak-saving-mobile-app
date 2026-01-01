import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { authAPI } from '../services/api';
import { saveAuthToken, saveUserData } from '../utils/storage';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { isValidEmail } from '../utils/helpers';

const LoginScreen = ({ navigation }) => {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        // Validation
        if (!identifier.trim() || !password.trim()) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setLoading(true);

        try {
            const response = await authAPI.login({ identifier, password });

            if (response.data.success) {
                const { token, user } = response.data.data;

                // Save token and user data
                await saveAuthToken(token);
                await saveUserData(user);

                // Navigation will be handled by App.js checking auth state
                Alert.alert('Success', 'Login successful!');
            }
        } catch (error) {
            console.error('Login error:', error);
            const message = error.response?.data?.message || 'Login failed. Please try again.';
            Alert.alert('Error', message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.header}>
                    <Text style={styles.emoji}>🔥</Text>
                    <Text style={styles.title}>Daily Save Streak</Text>
                    <Text style={styles.subtitle}>Build your saving habit</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Email or Username</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter your email or username"
                            value={identifier}
                            onChangeText={setIdentifier}
                            autoCapitalize="none"
                            autoCorrect={false}
                            editable={!loading}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter your password"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            autoCapitalize="none"
                            editable={!loading}
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color={COLORS.surface} />
                        ) : (
                            <Text style={styles.buttonText}>Login</Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Don't have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                            <Text style={styles.link}>Sign Up</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: SIZES.lg,
    },
    header: {
        alignItems: 'center',
        marginBottom: SIZES.xxl,
    },
    emoji: {
        fontSize: 64,
        marginBottom: SIZES.md,
    },
    title: {
        fontSize: SIZES.fontXxl,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SIZES.xs,
    },
    subtitle: {
        fontSize: SIZES.fontMd,
        color: COLORS.textSecondary,
    },
    form: {
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radiusLg,
        padding: SIZES.lg,
        ...SHADOWS.medium,
    },
    inputContainer: {
        marginBottom: SIZES.md,
    },
    label: {
        fontSize: SIZES.fontSm,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: SIZES.xs,
    },
    input: {
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusMd,
        padding: SIZES.md,
        fontSize: SIZES.fontMd,
        color: COLORS.text,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    button: {
        backgroundColor: COLORS.primary,
        borderRadius: SIZES.radiusMd,
        padding: SIZES.md,
        alignItems: 'center',
        marginTop: SIZES.md,
        ...SHADOWS.small,
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: COLORS.surface,
        fontSize: SIZES.fontLg,
        fontWeight: 'bold',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: SIZES.lg,
    },
    footerText: {
        fontSize: SIZES.fontSm,
        color: COLORS.textSecondary,
    },
    link: {
        fontSize: SIZES.fontSm,
        color: COLORS.primary,
        fontWeight: 'bold',
    },
});

export default LoginScreen;
