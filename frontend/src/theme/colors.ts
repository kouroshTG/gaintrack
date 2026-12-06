export interface AppColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  input: string;
  text: string;
  textSecondary: string;
  muted: string;
  border: string;
  borderStrong: string;
  primary: string;
  primaryStrong: string;
  primarySoft: string;
  onPrimary: string;
  track: string;
  success: string;
  danger: string;
  error: string;
  warning: string;
  active: string;
  inactive: string;
}

const light: AppColors = {
  background: '#F4F1E9',
  surface: '#FFFFFF',
  surfaceAlt: '#F7F4EC',
  input: '#F2EEE4',
  text: '#1B1A15',
  textSecondary: '#57534A',
  muted: '#6E6A5E',
  border: '#E7E1D4',
  borderStrong: '#D9D2C2',
  primary: '#0E7A5F',
  primaryStrong: '#0A5F49',
  primarySoft: '#E2F0EA',
  onPrimary: '#FFFFFF',
  track: '#EAE4D7',
  success: '#15803D',
  danger: '#B42318',
  error: '#B42318',
  warning: '#B45309',
  active: '#0E7A5F',
  inactive: '#9C968A',
};

const dark: AppColors = {
  background: '#101210',
  surface: '#191C18',
  surfaceAlt: '#20241F',
  input: '#23271F',
  text: '#F3F1E8',
  textSecondary: '#C4C0B2',
  muted: '#9D988A',
  border: '#2B2F27',
  borderStrong: '#3A3F34',
  primary: '#34D399',
  primaryStrong: '#6EE7B7',
  primarySoft: '#1B2A23',
  onPrimary: '#0B0F0C',
  track: '#2A2E26',
  success: '#34D399',
  danger: '#F87171',
  error: '#F87171',
  warning: '#FBBF24',
  active: '#34D399',
  inactive: '#8C877A',
};

export function getColors(isDark: boolean): AppColors {
  return isDark ? dark : light;
}

export const macroColors = {
  protein: '#0E9F7E',
  carbs: '#D99A1B',
  fat: '#D9663D',
} as const;
