// Color tokens for GTM ALPHA
export const theme = {
  colors: {
    background: '#050816',
    surface: '#0B1020',
    surfaceLight: '#111827',
    border: 'rgba(255, 255, 255, 0.06)',
    borderLight: 'rgba(255, 255, 255, 0.12)',
    primary: '#06B6D4',
    primarySoft: '#164E63',
    primaryDark: '#0E7490',
    accentBlue: '#3B82F6',
    accentCyan: '#06B6D4',
    accentPurple: '#8B5CF6',
    success: '#10B981',
    successSoft: '#064E3B',
    warning: '#F59E0B',
    warningSoft: '#78350F',
    danger: '#EF4444',
    dangerSoft: '#7F1D1D',
    text: {
      primary: '#FFFFFF',
      secondary: '#9CA3AF',
      muted: '#6B7280',
    },
  },
  animation: {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
  },
  borderRadius: {
    small: '6px',
    medium: '8px',
    card: '12px',
    large: '16px',
  },
} as const;

export type Theme = typeof theme;
