export const palette = {
  background: '#050505',
  surface: '#131313',
  surfaceContainerLowest: '#0E0E10',
  surfaceContainerLow: '#1C1B1B',
  surfaceContainer: '#201F1F',
  surfaceContainerHigh: '#2A2A2A',
  surfaceContainerHighest: '#353534',
  onSurface: '#E5E2E1',
  onSurfaceVariant: '#CAC3D8',
  outline: '#948EA1',
  outlineVariant: '#494456',
  primary: '#CDBDFF',
  primaryContainer: '#7B4DFF',
  onPrimaryContainer: '#FCF6FF',
  secondary: '#FFAFD3',
  secondaryContainer: '#FF40B1',
  tertiary: '#3CD7FF',
  error: '#FFB4AB',
  transparent: 'transparent',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 64,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 24,
  full: 999,
};

export const typography = {
  label: 12,
  body: 16,
  bodyLarge: 18,
  headline: 24,
  title: 32,
  hero: 40,
  heroLarge: 52,
};

export const shadows = {
  primaryGlow: {
    shadowColor: palette.primaryContainer,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 8,
  },
  panel: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.45,
    shadowRadius: 28,
    elevation: 10,
  },
};
