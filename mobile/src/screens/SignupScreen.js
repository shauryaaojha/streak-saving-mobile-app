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
import { isValidEmail, isValidUsername } from '../utils/helpers';

const SignupScreen = ({ navigation }) => {
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignup = async () => {
        // Validation
        if (!name.trim() || !username.trim() || !email.trim() || !password.trim()) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        if (!isValidEmail(email)) {
            Alert.alert('Error', 'Please enter a valid email address');
            return;
        }

        if (!isValidUsername(username)) {
            Alert.alert(
                'Error',
                'Username must be 3-30 characters long and contain only lowercase letters, numbers, and underscores'
            );
            return;
        }

        if (password.length < 6) {
            Alert.alert('Error', 'Password must be at least 6 characters long');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            const response = await authAPI.register({
                name: name.trim(),
                username: username.trim().toLowerCase(),
                email: email.trim().toLowerCase(),
                password,
            });

            if (response.data.success) {
                const { token, user } = response.data.data;

                // Save token and user data
                await saveAuthToken(token);
                await saveUserData(user);

                Alert.alert('Success', 'Account created successfully!');
            }
        } catch (error) {
            console.error('Signup error:', error);
            const message = error.response?.data?.message || 'Signup failed. Please try again.';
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
                    <Text style={styles.emoji}>🎯</Text>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>Start your saving journey</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Full Name</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter your full name"
                            value={name}
                            onChangeText={setName}
                            autoCapitalize="words"
                            editable={!loading}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Username</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Choose a unique username"
                            value={username}
                            onChangeText={(text) => setUsername(text.toLowerCase())}
                            autoCapitalize="none"
                            autoCorrect={false}
                            editable={!loading}
                        />
                        <Text style={styles.hint}>Lowercase letters, numbers, and underscores only</Text>
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Email</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter your email"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            autoCorrect={false}
                            editable={!loading}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Create a password"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            autoCapitalize="none"
                            editable={!loading}
                        />
                    </View>

                    <View style={styles.inputContainer}>
                        <Text style={styles.label}>Confirm Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                            autoCapitalize="none"
                            editable={!loading}
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={handleSignup}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color={COLORS.surface} />
                        ) : (
                            <Text style={styles.buttonText}>Sign Up</Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Already have an account? </Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                            <Text style={styles.link}>Login</Text>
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
        marginBottom: SIZES.xl,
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
    hint: {
        fontSize: SIZES.fontXs,
        color: COLORS.textLight,
        marginTop: SIZES.xs,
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

export default SignupScreen;
