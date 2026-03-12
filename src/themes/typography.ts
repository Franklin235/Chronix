import { Platform } from 'react-native';

export const fontFamily = {
  regular: Platform.select({
    android: 'Roboto',
    default: 'System',
  }),
  medium: Platform.select({
    android: 'Roboto-Medium',
    default: 'System',
  }),
  bold: Platform.select({
    android: 'Roboto-Bold',
    default: 'System',
  }),
} as const;

export const fontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  xxxl: 30,
  display: 36,
} as const;

export const lineHeight = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
} as const;

export const typography = {
  fontFamily,
  fontSize,
  lineHeight,
  fontWeight,
} as const;

export type Typography = typeof typography;