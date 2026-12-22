import { MD3DarkTheme as DefaultPaperTheme } from 'react-native-paper';
import { DarkTheme as DefaultNavigationTheme } from '@react-navigation/native';

// Colors from RaveX Culture Operating System Design System
const colors = {
  primary: '#cdbdff',
  onPrimary: '#360096',
  primaryContainer: '#7b4dff',
  onPrimaryContainer: '#fcf6ff',
  secondary: '#ffafd3',
  onSecondary: '#620040',
  secondaryContainer: '#ff40b1',
  onSecondaryContainer: '#560038',
  tertiary: '#3cd7ff',
  onTertiary: '#003642',
  tertiaryContainer: '#007c96',
  onTertiaryContainer: '#edfaff',
  error: '#ffb4ab',
  onError: '#690005',
  errorContainer: '#93000a',
  onErrorContainer: '#ffdad6',
  background: '#131313',
  onBackground: '#e5e2e1',
  surface: '#131313',
  onSurface: '#e5e2e1',
  surfaceVariant: '#353534',
  onSurfaceVariant: '#cac3d8',
  outline: '#948ea1',
  outlineVariant: '#494456',
  inverseSurface: '#e5e2e1',
  inverseOnSurface: '#313030',
  inversePrimary: '#6733ea',
  surfaceTint: '#cdbdff',
};

export const RaveXTheme = {
  ...DefaultPaperTheme,
  colors: {
    ...DefaultPaperTheme.colors,
    ...colors,
  },
};

export const NavigationTheme = {
  ...DefaultNavigationTheme,
  colors: {
    ...DefaultNavigationTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surfaceVariant,
    text: colors.onBackground,
    border: colors.outlineVariant,
    notification: colors.secondary,
  },
};
