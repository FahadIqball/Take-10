export const lightColors = {
  primary: '#1877F2', // Facebook Blue
  background: '#F0F2F5', // Facebook background gray
  surface: '#FFFFFF',
  textTitle: '#050505',
  textSecondary: '#65676B',
  white: '#FFFFFF',
  black: '#000000',
  apple: '#000000',
  facebook: '#1877F2',
  google: '#4285F4',
  inputBackground: '#F0F2F5',
  inputText: '#050505',
  inputPlaceholder: '#8A8D91',
  link: '#1877F2',
  guestLink: '#FFFFFF',
  orange: '#F7B928',
  lightPurple: '#A490F4',
  darkPurple: '#7B61FF',
  gray: '#8A8D91',
  error: '#FA383E',
  success: '#45BD62',
  divider: '#E4E6EB',
};

export const darkColors = {
  primary: '#2D88FF', // Facebook Dark Primary Blue
  background: '#18191A', // Facebook Dark background
  surface: '#242526', // Facebook Dark surface
  textTitle: '#E4E6EB',
  textSecondary: '#B0B3B8',
  white: '#FFFFFF',
  black: '#000000',
  apple: '#FFFFFF',
  facebook: '#1877F2',
  google: '#4285F4',
  inputBackground: '#3A3B3C',
  inputText: '#E4E6EB',
  inputPlaceholder: '#B0B3B8',
  link: '#2D88FF',
  guestLink: '#FFFFFF',
  orange: '#F7B928',
  lightPurple: '#A490F4',
  darkPurple: '#7B61FF',
  gray: '#B0B3B8',
  error: '#FA383E',
  success: '#45BD62',
  divider: '#3E4042',
};

// Original Colors for backward compatibility during migration
export const Colors = lightColors;

export type ThemeColors = typeof lightColors;
