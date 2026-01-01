/**
 * Calculate streak based on last saved date and current date
 * @param {Date} lastSaved - Last date user saved money
 * @param {Date} currentDate - Current date (today)
 * @param {Number} currentStreak - Current streak count
 * @returns {Number} - Updated streak count
 */
const calculateStreak = (lastSaved, currentDate, currentStreak) => {
    // If never saved before, start streak at 1
    if (!lastSaved) {
        return 1;
    }

    // Normalize dates to midnight for accurate comparison
    const lastSavedDate = new Date(lastSaved);
    lastSavedDate.setHours(0, 0, 0, 0);

    const today = new Date(currentDate);
    today.setHours(0, 0, 0, 0);

    // Calculate difference in days
    const diffTime = today - lastSavedDate;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    // Same day - already saved today (shouldn't happen due to validation)
    if (diffDays === 0) {
        return currentStreak;
    }

    // Consecutive day - increment streak
    if (diffDays === 1) {
        return currentStreak + 1;
    }

    // Missed days - reset streak to 1
    return 1;
};

/**
 * Check if user has already saved today
 * @param {Date} lastSaved - Last date user saved money
 * @param {Date} currentDate - Current date (today)
 * @returns {Boolean} - True if already saved today
 */
const hasSavedToday = (lastSaved, currentDate) => {
    if (!lastSaved) {
        return false;
    }

    const lastSavedDate = new Date(lastSaved);
    lastSavedDate.setHours(0, 0, 0, 0);

    const today = new Date(currentDate);
    today.setHours(0, 0, 0, 0);

    return lastSavedDate.getTime() === today.getTime();
};

/**
 * Get start of day for a given date
 * @param {Date} date - Input date
 * @returns {Date} - Date at midnight
 */
const getStartOfDay = (date) => {
    const newDate = new Date(date);
    newDate.setHours(0, 0, 0, 0);
    return newDate;
};

module.exports = {
    calculateStreak,
    hasSavedToday,
    getStartOfDay
};
