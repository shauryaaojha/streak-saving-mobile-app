import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    RefreshControl,
    Alert,
    ActivityIndicator,
    Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { savingsAPI } from '../services/api';
import { getUserData } from '../utils/storage';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import {
    formatCurrency,
    formatDate,
    getStreakEmoji,
    getStreakColor,
    getEncouragementMessage,
} from '../utils/helpers';

const HomeScreen = ({ navigation }) => {
    const [userData, setUserData] = useState(null);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [showSaveModal, setShowSaveModal] = useState(false);
    const [amount, setAmount] = useState('');
    const [saving, setSaving] = useState(false);

    const loadData = async () => {
        try {
            const user = await getUserData();
            setUserData(user);

            const statsResponse = await savingsAPI.getStats();
            if (statsResponse.data.success) {
                setStats(statsResponse.data.data);
            }
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const onRefresh = () => {
        setRefreshing(true);
        loadData();
    };

    const handleSave = async () => {
        const amountNum = parseFloat(amount);

        if (!amount || isNaN(amountNum) || amountNum <= 0) {
            Alert.alert('Error', 'Please enter a valid amount');
            return;
        }

        setSaving(true);

        try {
            const response = await savingsAPI.addSaving({ amount: amountNum });

            if (response.data.success) {
                Alert.alert('Success! 🎉', response.data.message);
                setShowSaveModal(false);
                setAmount('');
                loadData();
            }
        } catch (error) {
            console.error('Error saving:', error);
            const message = error.response?.data?.message || 'Failed to save. Please try again.';
            Alert.alert('Error', message);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    const currentStreak = stats?.currentStreak || 0;
    const streakColor = getStreakColor(currentStreak);

    return (
        <View style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.greeting}>Hello, {userData?.name}! 👋</Text>
                    <Text style={styles.encouragement}>
                        {getEncouragementMessage(currentStreak)}
                    </Text>
                </View>

                {/* Streak Card */}
                <View style={[styles.streakCard, { borderColor: streakColor }]}>
                    <Text style={styles.streakLabel}>Current Streak</Text>
                    <View style={styles.streakRow}>
                        <Text style={styles.streakEmoji}>{getStreakEmoji(currentStreak)}</Text>
                        <Text style={[styles.streakNumber, { color: streakColor }]}>
                            {currentStreak}
                        </Text>
                    </View>
                    <Text style={styles.streakDays}>
                        {currentStreak === 1 ? 'day' : 'days'}
                    </Text>
                    <Text style={styles.lastSaved}>
                        Last saved: {formatDate(stats?.lastSaved)}
                    </Text>
                </View>

                {/* Stats Grid */}
                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>Total Saved</Text>
                        <Text style={styles.statValue}>
                            {formatCurrency(stats?.totalSaved || 0)}
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>Longest Streak</Text>
                        <Text style={styles.statValue}>{stats?.longestStreak || 0} days</Text>
                    </View>
                </View>

                <View style={styles.statsGrid}>
                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>This Month</Text>
                        <Text style={styles.statValue}>
                            {formatCurrency(stats?.thisMonth?.total || 0)}
                        </Text>
                        <Text style={styles.statSubtext}>
                            {stats?.thisMonth?.count || 0} saves
                        </Text>
                    </View>

                    <View style={styles.statCard}>
                        <Text style={styles.statLabel}>Average/Day</Text>
                        <Text style={styles.statValue}>
                            {formatCurrency(
                                stats?.thisMonth?.count > 0
                                    ? stats.thisMonth.total / stats.thisMonth.count
                                    : 0
                            )}
                        </Text>
                    </View>
                </View>

                {/* Save Button */}
                <TouchableOpacity
                    style={styles.saveButton}
                    onPress={() => setShowSaveModal(true)}
                >
                    <Text style={styles.saveButtonText}>💰 Save Money Today</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Save Modal */}
            <Modal
                visible={showSaveModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowSaveModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>How much did you save?</Text>

                        <TextInput
                            style={styles.amountInput}
                            placeholder="Enter amount"
                            value={amount}
                            onChangeText={setAmount}
                            keyboardType="decimal-pad"
                            autoFocus
                            editable={!saving}
                        />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => {
                                    setShowSaveModal(false);
                                    setAmount('');
                                }}
                                disabled={saving}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.modalButton, styles.confirmButton]}
                                onPress={handleSave}
                                disabled={saving}
                            >
                                {saving ? (
                                    <ActivityIndicator color={COLORS.surface} />
                                ) : (
                                    <Text style={styles.confirmButtonText}>Save</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        padding: SIZES.lg,
    },
    header: {
        marginBottom: SIZES.lg,
    },
    greeting: {
        fontSize: SIZES.fontXl,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SIZES.xs,
    },
    encouragement: {
        fontSize: SIZES.fontMd,
        color: COLORS.textSecondary,
    },
    streakCard: {
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radiusLg,
        padding: SIZES.xl,
        alignItems: 'center',
        marginBottom: SIZES.lg,
        borderWidth: 3,
        ...SHADOWS.large,
    },
    streakLabel: {
        fontSize: SIZES.fontMd,
        color: COLORS.textSecondary,
        marginBottom: SIZES.sm,
    },
    streakRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SIZES.xs,
    },
    streakEmoji: {
        fontSize: 48,
        marginRight: SIZES.md,
    },
    streakNumber: {
        fontSize: SIZES.fontHuge,
        fontWeight: 'bold',
    },
    streakDays: {
        fontSize: SIZES.fontLg,
        color: COLORS.textSecondary,
        marginBottom: SIZES.md,
    },
    lastSaved: {
        fontSize: SIZES.fontSm,
        color: COLORS.textLight,
    },
    statsGrid: {
        flexDirection: 'row',
        gap: SIZES.md,
        marginBottom: SIZES.md,
    },
    statCard: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radiusMd,
        padding: SIZES.md,
        ...SHADOWS.small,
    },
    statLabel: {
        fontSize: SIZES.fontSm,
        color: COLORS.textSecondary,
        marginBottom: SIZES.xs,
    },
    statValue: {
        fontSize: SIZES.fontXl,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    statSubtext: {
        fontSize: SIZES.fontXs,
        color: COLORS.textLight,
        marginTop: SIZES.xs,
    },
    saveButton: {
        backgroundColor: COLORS.primary,
        borderRadius: SIZES.radiusLg,
        padding: SIZES.lg,
        alignItems: 'center',
        marginTop: SIZES.lg,
        ...SHADOWS.medium,
    },
    saveButtonText: {
        color: COLORS.surface,
        fontSize: SIZES.fontXl,
        fontWeight: 'bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: SIZES.lg,
    },
    modalContent: {
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radiusLg,
        padding: SIZES.xl,
        width: '100%',
        maxWidth: 400,
    },
    modalTitle: {
        fontSize: SIZES.fontXl,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SIZES.lg,
        textAlign: 'center',
    },
    amountInput: {
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusMd,
        padding: SIZES.md,
        fontSize: SIZES.fontXxl,
        fontWeight: 'bold',
        color: COLORS.text,
        textAlign: 'center',
        marginBottom: SIZES.lg,
        borderWidth: 2,
        borderColor: COLORS.primary,
    },
    modalButtons: {
        flexDirection: 'row',
        gap: SIZES.md,
    },
    modalButton: {
        flex: 1,
        borderRadius: SIZES.radiusMd,
        padding: SIZES.md,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: COLORS.background,
    },
    confirmButton: {
        backgroundColor: COLORS.primary,
    },
    cancelButtonText: {
        color: COLORS.text,
        fontSize: SIZES.fontLg,
        fontWeight: '600',
    },
    confirmButtonText: {
        color: COLORS.surface,
        fontSize: SIZES.fontLg,
        fontWeight: 'bold',
    },
});

export default HomeScreen;
