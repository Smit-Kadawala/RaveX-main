import React, { type ReactNode } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';
import { queryClient } from '$api';
import { RaveXTheme } from '$theme/theme';
import { AuthProvider } from '../../state/AuthContext';
import { ReducedMotionProvider } from '../../state/ReducedMotionContext';

export function AppProviders({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={queryClient}><SafeAreaProvider><PaperProvider theme={RaveXTheme}><ReducedMotionProvider><AuthProvider>{children}</AuthProvider></ReducedMotionProvider></PaperProvider></SafeAreaProvider></QueryClientProvider>;
}
