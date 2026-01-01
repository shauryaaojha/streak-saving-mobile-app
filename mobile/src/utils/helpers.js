/**
 * Format currency amount
 */
export const formatCurrency = (amount) => {
    return `₹${parseFloat(amount).toFixed(2)}`;
};

/**
 * Format date to readable string
 */
export const formatDate = (date) => {
    if (!date) return 'Never';

    const d = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    // Reset hours for comparison
    const dateOnly = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const yesterdayOnly = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());

    if (dateOnly.getTime() === todayOnly.getTime()) {
        return 'Today';
    } else if (dateOnly.getTime() === yesterdayOnly.getTime()) {
        return 'Yesterday';
    } else {
        return d.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    }
};

/**
 * Format relative time (e.g., "2 days ago")
 */
export const formatRelativeTime = (date) => {
    if (!date) return 'Never';

    const d = new Date(date);
    const now = new Date();
    const diffMs = now - d;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
};

/**
 * Get streak emoji based on count
 */
export const getStreakEmoji = (streak) => {
    if (streak === 0) return '💤';
    if (streak < 7) return '🔥';
    if (streak < 30) return '🔥🔥';
    if (streak < 100) return '🔥🔥🔥';
    return '🔥🔥🔥🔥';
};

/**
 * Get streak color based on count
 */
export const getStreakColor = (streak) => {
    if (streak === 0) return '#9CA3AF';
    if (streak < 7) return '#F59E0B';
    if (streak < 30) return '#EF4444';
    if (streak < 100) return '#DC2626';
    return '#991B1B';
};

/**
 * Validate email format
 */
export const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate username format
 */
export const isValidUsername = (username) => {
    const usernameRegex = /^[a-z0-9_]{3,30}$/;
    return usernameRegex.test(username);
};

/**
 * Get encouragement message based on streak
 */
export const getEncouragementMessage = (streak) => {
    if (streak === 0) return "Start your streak today!";
    if (streak === 1) return "Great start! Keep it going!";
    if (streak < 7) return "You're building momentum! 💪";
    if (streak === 7) return "One week streak! Amazing! 🎉";
    if (streak < 30) return "You're on fire! Keep saving! 🔥";
    if (streak === 30) return "30 days! You're unstoppable! 🏆";
    if (streak < 100) return "Incredible dedication! 🌟";
    if (streak === 100) return "100 DAYS! You're a legend! 👑";
    return "You're a saving master! 🎯";
};
