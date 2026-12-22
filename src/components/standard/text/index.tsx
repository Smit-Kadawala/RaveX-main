import React from 'react';
import { Text as NativeText, type TextProps, type TextStyle } from 'react-native';
import { palette, typography } from '$theme/tokens';

type TextVariant = 'label' | 'body' | 'bodyLarge' | 'headline' | 'title' | 'hero';
const fontSize: Record<TextVariant, number> = typography;

export function Text({ variant = 'body', color = palette.onSurface, style, ...props }: TextProps & { variant?: TextVariant; color?: string; style?: TextStyle | TextStyle[] }) {
  return <NativeText {...props} style={[{ color, fontSize: fontSize[variant] }, style]} />;
}
export default Text;
