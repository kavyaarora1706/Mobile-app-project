// constants/theme.js
// DeliverEase Design System — single source of truth for all visual tokens.

// ─── Colors ───────────────────────────────────────────────────────────────────
export const Colors = {
  // Backgrounds
  background: '#F8F9F6',       // Warm off-white
  surface: '#FFFFFF',           // Card / sheet surface
  surfaceAlt: '#F0F4F0',        // Subtle alternate surface

  // Text
  textPrimary: '#202823',       // Dark charcoal
  textSecondary: '#5A6360',     // Muted secondary
  textMuted: '#9BA8A3',         // Placeholder / disabled
  textInverse: '#FFFFFF',       // Text on dark/green backgrounds

  // Brand — Emerald green
  primary: '#16845B',           // Primary emerald
  primaryLight: '#E8F5EE',      // Soft emerald tint (badge bg, highlights)
  primaryDark: '#0F6044',       // Pressed / deeper emerald
  primaryMid: '#1EA672',        // Mid-tone for gradients / hover

  // Semantic
  success: '#16845B',
  warning: '#D97706',
  warningLight: '#FEF3C7',
  error: '#DC2626',
  errorLight: '#FEE2E2',
  info: '#2563EB',
  infoLight: '#DBEAFE',

  // UI chrome
  border: '#E4EBE6',            // Subtle card borders
  borderFocus: '#16845B',       // Input focus ring
  shadow: '#0D1B14',            // Shadow colour (dark green-tinted)
  divider: '#ECF0ED',           // Section dividers
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(32,40,35,0.4)',// Modal backdrop
};

// ─── Typography ───────────────────────────────────────────────────────────────
export const Typography = {
  // Font sizes
  fontSizeXS: 11,
  fontSizeSM: 13,
  fontSizeMD: 15,
  fontSizeLG: 17,
  fontSizeXL: 20,
  fontSizeXXL: 24,
  fontSizeDisplay: 30,
  fontSizeHero: 36,

  // Font weights
  fontWeightRegular: '400',
  fontWeightMedium: '500',
  fontWeightSemiBold: '600',
  fontWeightBold: '700',
  fontWeightExtraBold: '800',

  // Line heights
  lineHeightTight: 20,
  lineHeightNormal: 24,
  lineHeightRelaxed: 28,
};

// ─── Spacing ──────────────────────────────────────────────────────────────────
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

// ─── Border Radius ────────────────────────────────────────────────────────────
export const Radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  full: 999,
};

// ─── Shadows ──────────────────────────────────────────────────────────────────
// Use these in StyleSheet objects — spread with { ...Shadows.card }
export const Shadows = {
  none: {},
  xs: {
    shadowColor: '#0D1B14',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  sm: {
    shadowColor: '#0D1B14',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  md: {
    shadowColor: '#0D1B14',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: '#0D1B14',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
};
