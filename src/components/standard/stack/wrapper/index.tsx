import React from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import { ScreenWrapper } from '$components/ScreenWrapper';

export function Wrapper({ children, style, withSafeArea = true }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; withSafeArea?: boolean }) {
  return <ScreenWrapper style={style as ViewStyle} withSafeArea={withSafeArea}>{children}</ScreenWrapper>;
}
export default Wrapper;
