export const COLORS = {
    // Primary colors
    primary: '#FF6B35',
    primaryDark: '#E85A2A',
    primaryLight: '#FF8C61',

    // Secondary colors
    secondary: '#4ECDC4',
    secondaryDark: '#3DB8B0',
    secondaryLight: '#6FD9D2',

    // Neutral colors
    background: '#F8F9FA',
    surface: '#FFFFFF',
    card: '#FFFFFF',

    // Text colors
    text: '#1F2937',
    textSecondary: '#6B7280',
    textLight: '#9CA3AF',

    // Status colors
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',

    // Streak colors
    streakFire: '#FF6B35',
    streakGold: '#F59E0B',
    streakInactive: '#9CA3AF',

    // Border and divider
    border: '#E5E7EB',
    divider: '#F3F4F6',

    // Shadows
    shadow: '#000000',
};

export const SIZES = {
    // Spacing
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,

    // Font sizes
    fontXs: 12,
    fontSm: 14,
    fontMd: 16,
    fontLg: 18,
    fontXl: 24,
    fontXxl: 32,
    fontHuge: 48,

    // Border radius
    radiusSm: 8,
    radiusMd: 12,
    radiusLg: 16,
    radiusXl: 24,
    radiusFull: 9999,

    // Icon sizes
    iconSm: 20,
    iconMd: 24,
    iconLg: 32,
    iconXl: 48,
};

export const FONTS = {
    regular: 'System',
    medium: 'System',
    bold: 'System',
    semiBold: 'System',
};

export const SHADOWS = {
    small: {
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    medium: {
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 4,
    },
    large: {
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
};
