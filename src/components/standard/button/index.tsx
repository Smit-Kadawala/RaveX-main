import React from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import { NeonButton } from '$components/NeonButton';

export function Button({ title, children, style, ...props }: React.ComponentProps<typeof NeonButton> & { title?: string; style?: StyleProp<ViewStyle> }) {
  return <NeonButton {...props} style={style as ViewStyle}>{children ?? title}</NeonButton>;
}
export default Button;
