import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { friendsAPI } from '../services/api';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

const AddFriendScreen = ({ navigation }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [friendRequests, setFriendRequests] = useState([]);
    const [searching, setSearching] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadFriendRequests();
    }, []);

    useEffect(() => {
        const delaySearch = setTimeout(() => {
            if (searchQuery.length >= 2) {
                searchUsers();
            } else {
                setSearchResults([]);
            }
        }, 500);

        return () => clearTimeout(delaySearch);
    }, [searchQuery]);

    const loadFriendRequests = async () => {
        try {
            const response = await friendsAPI.getRequests();
            if (response.data.success) {
                setFriendRequests(response.data.data.requests);
            }
        } catch (error) {
            console.error('Error loading friend requests:', error);
        } finally {
            setLoading(false);
        }
    };

    const searchUsers = async () => {
        setSearching(true);
        try {
            const response = await friendsAPI.searchUsers(searchQuery);
            if (response.data.success) {
                setSearchResults(response.data.data.users);
            }
        } catch (error) {
            console.error('Error searching users:', error);
        } finally {
            setSearching(false);
        }
    };

    const handleSendRequest = async (username) => {
        try {
            const response = await friendsAPI.sendRequest({ username });
            if (response.data.success) {
                Alert.alert('Success', response.data.message);
                setSearchQuery('');
                setSearchResults([]);
            }
        } catch (error) {
            console.error('Error sending friend request:', error);
            const message = error.response?.data?.message || 'Failed to send request';
            Alert.alert('Error', message);
        }
    };

    const handleAcceptRequest = async (requestId) => {
        try {
            const response = await friendsAPI.acceptRequest(requestId);
            if (response.data.success) {
                Alert.alert('Success', response.data.message);
                loadFriendRequests();
            }
        } catch (error) {
            console.error('Error accepting request:', error);
            Alert.alert('Error', 'Failed to accept request');
        }
    };

    const handleRejectRequest = async (requestId) => {
        try {
            await friendsAPI.rejectRequest(requestId);
            loadFriendRequests();
        } catch (error) {
            console.error('Error rejecting request:', error);
        }
    };

    const renderSearchResult = ({ item }) => (
        <View style={styles.resultCard}>
            <View style={styles.userInfo}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{item.name[0].toUpperCase()}</Text>
                </View>
                <View>
                    <Text style={styles.userName}>{item.name}</Text>
                    <Text style={styles.userUsername}>@{item.username}</Text>
                    <Text style={styles.userStreak}>🔥 {item.streak} day streak</Text>
                </View>
            </View>
            <TouchableOpacity
                style={styles.addButton}
                onPress={() => handleSendRequest(item.username)}
            >
                <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
        </View>
    );

    const renderFriendRequest = ({ item }) => (
        <View style={styles.requestCard}>
            <View style={styles.userInfo}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{item.name[0].toUpperCase()}</Text>
                </View>
                <View>
                    <Text style={styles.userName}>{item.name}</Text>
                    <Text style={styles.userUsername}>@{item.username}</Text>
                </View>
            </View>
            <View style={styles.requestButtons}>
                <TouchableOpacity
                    style={styles.acceptButton}
                    onPress={() => handleAcceptRequest(item.id)}
                >
                    <Text style={styles.acceptButtonText}>Accept</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.rejectButton}
                    onPress={() => handleRejectRequest(item.id)}
                >
                    <Text style={styles.rejectButtonText}>Reject</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.searchSection}>
                <Text style={styles.sectionTitle}>Search Users</Text>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search by username..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    autoCapitalize="none"
                    autoCorrect={false}
                />

                {searching && (
                    <ActivityIndicator style={styles.searchLoader} color={COLORS.primary} />
                )}

                {searchResults.length > 0 && (
                    <FlatList
                        data={searchResults}
                        renderItem={renderSearchResult}
                        keyExtractor={(item) => item.id}
                        style={styles.resultsList}
                    />
                )}

                {searchQuery.length >= 2 && !searching && searchResults.length === 0 && (
                    <Text style={styles.noResults}>No users found</Text>
                )}
            </View>

            {friendRequests.length > 0 && (
                <View style={styles.requestsSection}>
                    <Text style={styles.sectionTitle}>Friend Requests</Text>
                    <FlatList
                        data={friendRequests}
                        renderItem={renderFriendRequest}
                        keyExtractor={(item) => item.id}
                    />
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    searchSection: {
        padding: SIZES.lg,
        backgroundColor: COLORS.surface,
        ...SHADOWS.small,
    },
    sectionTitle: {
        fontSize: SIZES.fontLg,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SIZES.md,
    },
    searchInput: {
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusMd,
        padding: SIZES.md,
        fontSize: SIZES.fontMd,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    searchLoader: {
        marginTop: SIZES.md,
    },
    resultsList: {
        marginTop: SIZES.md,
        maxHeight: 300,
    },
    resultCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        borderRadius: SIZES.radiusMd,
        padding: SIZES.md,
        marginBottom: SIZES.sm,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.secondary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SIZES.md,
    },
    avatarText: {
        color: COLORS.surface,
        fontSize: SIZES.fontMd,
        fontWeight: 'bold',
    },
    userName: {
        fontSize: SIZES.fontMd,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    userUsername: {
        fontSize: SIZES.fontSm,
        color: COLORS.textSecondary,
    },
    userStreak: {
        fontSize: SIZES.fontXs,
        color: COLORS.textLight,
        marginTop: 2,
    },
    addButton: {
        backgroundColor: COLORS.primary,
        borderRadius: SIZES.radiusSm,
        paddingHorizontal: SIZES.md,
        paddingVertical: SIZES.sm,
    },
    addButtonText: {
        color: COLORS.surface,
        fontSize: SIZES.fontSm,
        fontWeight: 'bold',
    },
    noResults: {
        textAlign: 'center',
        color: COLORS.textLight,
        marginTop: SIZES.md,
    },
    requestsSection: {
        padding: SIZES.lg,
    },
    requestCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        borderRadius: SIZES.radiusMd,
        padding: SIZES.md,
        marginBottom: SIZES.md,
        ...SHADOWS.small,
    },
    requestButtons: {
        flexDirection: 'row',
        gap: SIZES.sm,
    },
    acceptButton: {
        backgroundColor: COLORS.success,
        borderRadius: SIZES.radiusSm,
        paddingHorizontal: SIZES.md,
        paddingVertical: SIZES.sm,
    },
    acceptButtonText: {
        color: COLORS.surface,
        fontSize: SIZES.fontSm,
        fontWeight: 'bold',
    },
    rejectButton: {
        backgroundColor: COLORS.error,
        borderRadius: SIZES.radiusSm,
        paddingHorizontal: SIZES.md,
        paddingVertical: SIZES.sm,
    },
    rejectButtonText: {
        color: COLORS.surface,
        fontSize: SIZES.fontSm,
        fontWeight: 'bold',
    },
});

export default AddFriendScreen;
