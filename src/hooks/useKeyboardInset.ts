import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  Keyboard,
  LayoutAnimation,
  Platform,
  type KeyboardEvent,
  type LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * How much bottom padding a full-height screen needs so its bottom content
 * (a chat composer, a comment box) sits just above the keyboard.
 *
 * Why not KeyboardAvoidingView: on Android the window may or may not shrink
 * for the keyboard. Phones on Android 15+ run this app edge-to-edge (we target
 * SDK 36), where `adjustResize` no longer resizes anything; older phones still
 * resize. KeyboardAvoidingView cannot tell the two apart, so the input ends up
 * either hidden behind the keyboard or pushed up twice. This hook measures how
 * much the screen actually shrank and pads only the remainder.
 *
 * Pass `safeAreaPadded` when the screen already ends in a bottom safe-area
 * spacer (like the chat composer); the inset then leaves that space out so
 * the content sits flush on the keyboard.
 *
 * Usage: put `onLayout` on the screen's root (flex: 1) view and apply
 * `paddingBottom: inset` to it. `KeyboardAvoider` does both.
 */
export const useKeyboardInset = ({ safeAreaPadded = false } = {}) => {
  const insets = useSafeAreaInsets();
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [shrink, setShrink] = useState(0);
  // The tallest the screen has been, i.e. its height without a keyboard. A
  // resize can be laid out before keyboardDidShow arrives, so the keyboard's
  // visibility cannot tell us which layout is the unshrunk one.
  const baseHeight = useRef(0);

  useEffect(() => {
    const sub = Dimensions.addEventListener('change', () => {
      baseHeight.current = 0;
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    const ios = Platform.OS === 'ios';
    const animate = (event: KeyboardEvent) => {
      if (!ios || !event.duration) return;
      LayoutAnimation.configureNext({
        duration: event.duration,
        update: {
          duration: event.duration,
          type: LayoutAnimation.Types.keyboard,
        },
      });
    };
    const show = Keyboard.addListener(
      ios ? 'keyboardWillShow' : 'keyboardDidShow',
      event => {
        animate(event);
        setKeyboardHeight(event.endCoordinates.height);
      },
    );
    const hide = Keyboard.addListener(
      ios ? 'keyboardWillHide' : 'keyboardDidHide',
      event => {
        animate(event);
        setKeyboardHeight(0);
      },
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { height } = event.nativeEvent.layout;
    baseHeight.current = Math.max(baseHeight.current, height);
    setShrink(Math.max(0, baseHeight.current - height));
  }, []);

  let inset = 0;
  if (keyboardHeight > 0) {
    // iOS reports the full keyboard, home-indicator area included. Android
    // reports it without the navigation bar, which an edge-to-edge screen
    // still draws behind unless it pads the safe area itself.
    inset =
      Platform.OS === 'ios'
        ? keyboardHeight - (safeAreaPadded ? insets.bottom : 0)
        : keyboardHeight - shrink + (safeAreaPadded ? 0 : insets.bottom);
  }

  return { inset: Math.max(0, Math.round(inset)), onLayout };
};
