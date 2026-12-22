import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useKeyboardInset } from '../hooks/useKeyboardInset';

type Props = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** The content already ends in a bottom safe-area spacer. */
  safeAreaPadded?: boolean;
};

/**
 * Drop-in replacement for KeyboardAvoidingView that behaves the same on iOS,
 * on Android phones that resize for the keyboard, and on edge-to-edge Android
 * phones that do not. See useKeyboardInset.
 */
export const KeyboardAvoider = ({ children, style, safeAreaPadded }: Props) => {
  const { inset, onLayout } = useKeyboardInset({ safeAreaPadded });
  return (
    <View onLayout={onLayout} style={[style, { paddingBottom: inset }]}>
      {children}
    </View>
  );
};
