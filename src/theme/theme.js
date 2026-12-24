/**
 * FluentSteps Design Theme (Prompt 1)
 *
 * Calm, friendly, pastel palette designed for an accessibility-focused
 * speech practice application with comfortable contrast and generous spacing.
 */

export const colors = {
  // Backgrounds
  background: '#F6F8FB',
  backgroundAlt: '#EFF4FA',
  backgroundWarm: '#FDF8F4',

  // Cards & surfaces
  card: '#FFFFFF',
  cardSoft: '#F9FBFE',
  inputBackground: '#F4F7FB',
  border: '#DCE5F0',
  borderFocus: '#6C9FD4',
  divider: '#E8EEF5',

  // Brand primary & secondary (calm sky-teal + gentle lavender)
  primary: '#4A82B5',
  primaryLight: '#DCEBF8',
  primarySoft: '#EDF5FC',
  primaryDark: '#35628C',

  secondary: '#7B74B5',
  secondaryLight: '#E8E6F8',
  secondarySoft: '#F4F3FC',

  // Pastel practice category accents
  pacedReading: '#E4F0FB',
  pacedReadingAccent: '#4A82B5',
  easyOnset: '#E5F5EE',
  easyOnsetAccent: '#3D8C6A',
  slowSpeech: '#F2ECFB',
  slowSpeechAccent: '#7862B3',
  phoneCall: '#FEF0E4',
  phoneCallAccent: '#C4773B',
  progress: '#E8F3F5',
  progressAccent: '#3B7D8C',

  // Text
  text: '#22303F',
  textSecondary: '#465A6E',
  mutedText: '#687B8F',
  textInverse: '#FFFFFF',
  placeholder: '#8EA0B2',

  // Semantic feedback
  success: '#2E8560',
  successLight: '#E5F5EE',
  warning: '#C97A2B',
  warningLight: '#FEF2E3',
  danger: '#C44B4B',
  dangerLight: '#FDECEC',

  // Overlay
  overlay: 'rgba(34, 48, 63, 0.4)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
};

export const borderRadius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  round: 999,
};

export const fontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 26,
  hero: 32,
};

export const fontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

export const lineHeights = {
  tight: 20,
  normal: 24,
  relaxed: 28,
  reading: 34,
};

export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  soft: {
    shadowColor: '#2B4257',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  card: {
    shadowColor: '#2B4257',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  button: {
    shadowColor: '#35628C',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 3,
  },
};

const theme = {
  colors,
  spacing,
  borderRadius,
  fontSizes,
  fontWeights,
  lineHeights,
  shadows,
};

export default theme;
