import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { usersAPI } from '../services/api';
import { clearAuthData } from '../utils/storage';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { formatCurrency, formatDate, getStreakEmoji } from '../utils/helpers';

const ProfileScreen = ({ navigation }) => {
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const response = await usersAPI.getProfile();
            if (response.data.success) {
                setProfile(response.data.data.user);
            }
        } catch (error) {
            console.error('Error loading profile:', error);
        }
    };

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        await clearAuthData();
                        // Navigation will be handled by App.js
                    },
                },
            ]
        );
    };

    if (!profile) {
        return null;
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* Profile Header */}
            <View style={styles.header}>
                <View style={styles.avatarLarge}>
                    <Text style={styles.avatarLargeText}>{profile.name[0].toUpperCase()}</Text>
                </View>
                <Text style={styles.name}>{profile.name}</Text>
                <Text style={styles.username}>@{profile.username}</Text>
                <Text style={styles.email}>{profile.email}</Text>
            </View>

            {/* Stats Cards */}
            <View style={styles.statsContainer}>
                <View style={styles.statCard}>
                    <Text style={styles.statEmoji}>{getStreakEmoji(profile.streak)}</Text>
                    <Text style={styles.statValue}>{profile.streak}</Text>
                    <Text style={styles.statLabel}>Current Streak</Text>
                </View>

                <View style={styles.statCard}>
                    <Text style={styles.statEmoji}>🏆</Text>
                    <Text style={styles.statValue}>{profile.longestStreak}</Text>
                    <Text style={styles.statLabel}>Longest Streak</Text>
                </View>
            </View>

            <View style={styles.statsContainer}>
                <View style={styles.statCard}>
                    <Text style={styles.statEmoji}>💰</Text>
                    <Text style={styles.statValue}>{formatCurrency(profile.totalSaved)}</Text>
                    <Text style={styles.statLabel}>Total Saved</Text>
                </View>

                <View style={styles.statCard}>
                    <Text style={styles.statEmoji}>👥</Text>
                    <Text style={styles.statValue}>{profile.friendsCount}</Text>
                    <Text style={styles.statLabel}>Friends</Text>
                </View>
            </View>

            {/* Info Section */}
            <View style={styles.infoSection}>
                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Last Saved</Text>
                    <Text style={styles.infoValue}>{formatDate(profile.lastSaved)}</Text>
                </View>

                <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Member Since</Text>
                    <Text style={styles.infoValue}>
                        {new Date(profile.createdAt).toLocaleDateString('en-IN', {
                            month: 'long',
                            year: 'numeric',
                        })}
                    </Text>
                </View>
            </View>

            {/* Logout Button */}
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Text style={styles.logoutButtonText}>Logout</Text>
            </TouchableOpacity>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        padding: SIZES.lg,
    },
    header: {
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radiusLg,
        padding: SIZES.xl,
        marginBottom: SIZES.lg,
        ...SHADOWS.medium,
    },
    avatarLarge: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SIZES.md,
    },
    avatarLargeText: {
        color: COLORS.surface,
        fontSize: 40,
        fontWeight: 'bold',
    },
    name: {
        fontSize: SIZES.fontXxl,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SIZES.xs,
    },
    username: {
        fontSize: SIZES.fontMd,
        color: COLORS.textSecondary,
        marginBottom: SIZES.xs,
    },
    email: {
        fontSize: SIZES.fontSm,
        color: COLORS.textLight,
    },
    statsContainer: {
        flexDirection: 'row',
        gap: SIZES.md,
        marginBottom: SIZES.md,
    },
    statCard: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radiusMd,
        padding: SIZES.lg,
        alignItems: 'center',
        ...SHADOWS.small,
    },
    statEmoji: {
        fontSize: 32,
        marginBottom: SIZES.sm,
    },
    statValue: {
        fontSize: SIZES.fontXl,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SIZES.xs,
    },
    statLabel: {
        fontSize: SIZES.fontSm,
        color: COLORS.textSecondary,
        textAlign: 'center',
    },
    infoSection: {
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radiusMd,
        padding: SIZES.lg,
        marginBottom: SIZES.lg,
        ...SHADOWS.small,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: SIZES.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.divider,
    },
    infoLabel: {
        fontSize: SIZES.fontMd,
        color: COLORS.textSecondary,
    },
    infoValue: {
        fontSize: SIZES.fontMd,
        fontWeight: '600',
        color: COLORS.text,
    },
    logoutButton: {
        backgroundColor: COLORS.error,
        borderRadius: SIZES.radiusMd,
        padding: SIZES.md,
        alignItems: 'center',
        ...SHADOWS.small,
    },
    logoutButtonText: {
        color: COLORS.surface,
        fontSize: SIZES.fontLg,
        fontWeight: 'bold',
    },
});

export default ProfileScreen;
