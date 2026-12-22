import React, { forwardRef } from 'react';
import { StyleProp, View, type ViewProps, type ViewStyle } from 'react-native';

export interface UStackProps extends ViewProps { row?: boolean; center?: boolean; justify?: ViewStyle['justifyContent']; align?: ViewStyle['alignItems']; gap?: number; style?: StyleProp<ViewStyle>; }

export const UStack = forwardRef<View, UStackProps>(({ row, center, justify, align, gap, style, ...props }, ref) => <View ref={ref} {...props} style={[row && { flexDirection: 'row' }, center && { alignItems: 'center', justifyContent: 'center' }, justify && { justifyContent: justify }, align && { alignItems: align }, gap !== undefined && { gap }, style]} />);
UStack.displayName = 'UStack';
export default UStack;
