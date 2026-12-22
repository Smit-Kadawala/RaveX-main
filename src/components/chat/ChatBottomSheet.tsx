import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeyboardInset } from '../../hooks/useKeyboardInset';

type Props = {
  visible: boolean;
  onDismiss: () => void;
  children: React.ReactNode;
  sheetStyle?: ViewStyle;
};

export const ChatBottomSheet = ({
  visible,
  onDismiss,
  children,
  sheetStyle,
}: Props) => {
  const insets = useSafeAreaInsets();
  // Lift the whole sheet above the keyboard, so any input inside it (the
  // comment composer) stays visible on iOS and on every Android setup.
  const keyboard = useKeyboardInset();
  const keyboardOpen = keyboard.inset > 0;
  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={onDismiss}
    >
      <View
        onLayout={keyboard.onLayout}
        style={[styles.backdrop, { paddingBottom: keyboard.inset }]}
      >
        <Pressable
          accessibilityLabel="Dismiss sheet"
          accessibilityRole="button"
          onPress={onDismiss}
          style={styles.dismissArea}
        />
        <View
          style={[
            styles.sheet,
            sheetStyle,
            {
              paddingBottom: keyboardOpen
                ? 12
                : Math.max(insets.bottom, 16) + 12,
            },
          ]}
        >
          <View style={styles.handle} />
          {children}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: 'rgba(0,0,0,0.68)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  dismissArea: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  sheet: {
    backgroundColor: '#17171D',
    borderColor: '#494456',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  handle: {
    alignSelf: 'center',
    backgroundColor: '#71717D',
    borderRadius: 99,
    height: 4,
    marginBottom: 18,
    width: 42,
  },
});
