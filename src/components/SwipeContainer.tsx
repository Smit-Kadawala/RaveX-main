import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  PanResponder,
  Platform,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native';
import { storage } from '../shared/storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { isTab, tabAfterCutSwipe, tabAfterSwipe } from '../navigation/tabSwipe';
import type { BottomTabParamList } from '../navigation/types';

const HINT_KEY = '@RaveX:HasSeenSwipeHint';

/** Set while a finger is down on something that scrolls sideways itself. */
const SidewaysTouch = createContext<{ current: boolean } | null>(null);

/**
 * Put around carousels and chip rows inside a SwipeContainer, so swiping them
 * scrolls them without also changing the tab.
 */
export const SidewaysScroller = (props: ViewProps) => {
  const touching = useContext(SidewaysTouch);
  return (
    <View
      {...props}
      onStartShouldSetResponderCapture={() => {
        if (touching) touching.current = true;
        return false;
      }}
    />
  );
};

interface SwipeContainerProps {
  children: React.ReactNode;
}

export const SwipeContainer: React.FC<SwipeContainerProps> = ({ children }) => {
  const navigation =
    useNavigation<BottomTabNavigationProp<BottomTabParamList>>();
  const route = useRoute();

  const tab = route.name;
  const sideways = useRef(false);
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        // Runs for every new touch, before SidewaysScroller claims it.
        onStartShouldSetPanResponderCapture: (
          _event,
          { numberActiveTouches },
        ) => {
          if (numberActiveTouches <= 1) sideways.current = false;
          return false;
        },
        onMoveShouldSetPanResponder: (_event, { dx, dy }) =>
          !sideways.current && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy),
        onPanResponderRelease: (_event, gesture) => {
          const next = isTab(tab) ? tabAfterSwipe(tab, gesture) : undefined;
          if (next) navigation.navigate(next);
        },
        onPanResponderTerminate: (_event, gesture) => {
          if (Platform.OS !== 'android') return;
          const next = isTab(tab) ? tabAfterCutSwipe(tab, gesture) : undefined;
          if (next) navigation.navigate(next);
        },
      }),
    [navigation, tab],
  );

  const [showHint, setShowHint] = useState(false);
  const hintOpacity = useRef(new Animated.Value(0)).current;
  const hintTranslateX = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    // Only show the hint on the tab the app opens on
    if (route.name !== 'DiscoverTab') return;

    const checkHint = () => {
      try {
        const hasSeen = storage.getString(HINT_KEY);
        if (!hasSeen) {
          setShowHint(true);

          // Animate the hint: fade in, slide left gently multiple times, fade out
          Animated.sequence([
            Animated.timing(hintOpacity, {
              toValue: 1,
              duration: 500,
              useNativeDriver: true,
            }),
            Animated.loop(
              Animated.sequence([
                Animated.timing(hintTranslateX, {
                  toValue: -20,
                  duration: 800,
                  useNativeDriver: true,
                }),
                Animated.timing(hintTranslateX, {
                  toValue: 20,
                  duration: 0,
                  useNativeDriver: true,
                }),
              ]),
              { iterations: 3 },
            ),
            Animated.timing(hintOpacity, {
              toValue: 0,
              duration: 500,
              useNativeDriver: true,
            }),
          ]).start(() => {
            setShowHint(false);
            storage.set(HINT_KEY, 'true');
          });
        }
      } catch (e) {
        console.error('Failed to read swipe hint from storage', e);
      }
    };
    checkHint();
  }, [route.name, hintOpacity, hintTranslateX]);

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <SidewaysTouch.Provider value={sideways}>
        {children}
      </SidewaysTouch.Provider>
      {showHint && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.hintContainer,
            {
              opacity: hintOpacity,
              transform: [{ translateX: hintTranslateX }],
            },
          ]}
        >
          <Icon
            name="gesture-swipe-left"
            size={48}
            color="rgba(255, 255, 255, 0.85)"
          />
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  hintContainer: {
    position: 'absolute',
    top: '40%',
    right: '10%',
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 20,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
});
