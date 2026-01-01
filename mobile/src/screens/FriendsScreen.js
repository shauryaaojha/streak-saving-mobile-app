import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    RefreshControl,
    ActivityIndicator,
    TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { friendsAPI } from '../services/api';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { formatDate, getStreakEmoji, getStreakColor } from '../utils/helpers';

const FriendsScreen = ({ navigation }) => {
    const [friends, setFriends] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loadFriends = async () => {
        try {
            const response = await friendsAPI.getFriends();
            if (response.data.success) {
                setFriends(response.data.data.friends);
            }
        } catch (error) {
            console.error('Error loading friends:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadFriends();
        }, [])
    );

    const onRefresh = () => {
        setRefreshing(true);
        loadFriends();
    };

    const renderFriend = ({ item }) => {
        const streakColor = getStreakColor(item.streak);

        return (
            <View style={styles.friendCard}>
                <View style={styles.friendInfo}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{item.name[0].toUpperCase()}</Text>
                    </View>
                    <View style={styles.friendDetails}>
                        <Text style={styles.friendName}>{item.name}</Text>
                        <Text style={styles.friendUsername}>@{item.username}</Text>
                        <Text style={styles.lastSaved}>Last saved: {formatDate(item.lastSaved)}</Text>
                    </View>
                </View>

                <View style={styles.streakBadge}>
                    <Text style={styles.streakEmoji}>{getStreakEmoji(item.streak)}</Text>
                    <Text style={[styles.streakText, { color: streakColor }]}>
                        {item.streak}
                    </Text>
                    <View style={[styles.statusDot, { backgroundColor: item.isActive ? COLORS.success : COLORS.error }]} />
                </View>
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Friends</Text>
                <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => navigation.navigate('AddFriend')}
                >
                    <Text style={styles.addButtonText}>+ Add Friend</Text>
                </TouchableOpacity>
            </View>

            {friends.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyEmoji}>👥</Text>
                    <Text style={styles.emptyText}>No friends yet</Text>
                    <Text style={styles.emptySubtext}>
                        Add friends to see their streaks and stay motivated!
                    </Text>
                    <TouchableOpacity
                        style={styles.emptyButton}
                        onPress={() => navigation.navigate('AddFriend')}
                    >
                        <Text style={styles.emptyButtonText}>Find Friends</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={friends}
                    renderItem={renderFriend}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                />
            )}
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SIZES.lg,
        backgroundColor: COLORS.surface,
        ...SHADOWS.small,
    },
    title: {
        fontSize: SIZES.fontXl,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    addButton: {
        backgroundColor: COLORS.primary,
        borderRadius: SIZES.radiusMd,
        paddingHorizontal: SIZES.md,
        paddingVertical: SIZES.sm,
    },
    addButtonText: {
        color: COLORS.surface,
        fontSize: SIZES.fontSm,
        fontWeight: 'bold',
    },
    listContent: {
        padding: SIZES.lg,
    },
    friendCard: {
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radiusMd,
        padding: SIZES.md,
        marginBottom: SIZES.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        ...SHADOWS.small,
    },
    friendInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SIZES.md,
    },
    avatarText: {
        color: COLORS.surface,
        fontSize: SIZES.fontXl,
        fontWeight: 'bold',
    },
    friendDetails: {
        flex: 1,
    },
    friendName: {
        fontSize: SIZES.fontMd,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    friendUsername: {
        fontSize: SIZES.fontSm,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    lastSaved: {
        fontSize: SIZES.fontXs,
        color: COLORS.textLight,
        marginTop: 4,
    },
    streakBadge: {
        alignItems: 'center',
        position: 'relative',
    },
    streakEmoji: {
        fontSize: 24,
    },
    streakText: {
        fontSize: SIZES.fontLg,
        fontWeight: 'bold',
        marginTop: 4,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        position: 'absolute',
        top: 0,
        right: -4,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: SIZES.xl,
    },
    emptyEmoji: {
        fontSize: 64,
        marginBottom: SIZES.md,
    },
    emptyText: {
        fontSize: SIZES.fontXl,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SIZES.xs,
    },
    emptySubtext: {
        fontSize: SIZES.fontMd,
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginBottom: SIZES.lg,
    },
    emptyButton: {
        backgroundColor: COLORS.primary,
        borderRadius: SIZES.radiusMd,
        paddingHorizontal: SIZES.lg,
        paddingVertical: SIZES.md,
    },
    emptyButtonText: {
        color: COLORS.surface,
        fontSize: SIZES.fontMd,
        fontWeight: 'bold',
    },
});

export default FriendsScreen;
