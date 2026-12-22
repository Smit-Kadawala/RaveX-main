import React, { useEffect, useState } from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import type { BottomTabParamList } from './types';

import { FeedScreen } from '../screens/feed/Feed';
import { DiscoverHubScreen } from '../screens/discover/DiscoverHub';
import { InboxScreen } from '../screens/messaging/Inbox';
import { ProfileScreen } from '../screens/profile/Profile';

const Tab = createBottomTabNavigator<BottomTabParamList>();

const tabDetails: Record<
  keyof BottomTabParamList,
  { icon: string; label: string }
> = {
  FeedTab: { icon: 'home', label: 'Home' },
  DiscoverTab: { icon: 'compass-outline', label: 'Explore' },
  TribesTab: { icon: 'account-group-outline', label: 'Signals' },
  ProfileTab: { icon: 'badge-account-outline', label: 'Passes' },
};

/**
 * On Android a window that resizes for the keyboard lifts this absolutely
 * positioned dock on top of the keyboard, over whatever field is focused.
 * (A custom tabBar ignores tabBarHideOnKeyboard, so do it here.)
 */
const useHiddenForKeyboard = () => {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const show = Keyboard.addListener('keyboardDidShow', () => setHidden(true));
    const hide = Keyboard.addListener('keyboardDidHide', () =>
      setHidden(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return hidden;
};

const FloatingTabBar = ({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) => {
  const insets = useSafeAreaInsets();
  const hiddenForKeyboard = useHiddenForKeyboard();
  if (hiddenForKeyboard) return null;
  return (
    <View
      pointerEvents="box-none"
      style={[styles.barArea, { paddingBottom: Math.max(insets.bottom, 10) }]}
    >
      <LinearGradient
        colors={['rgba(53, 53, 52, 0.98)', 'rgba(19, 19, 19, 0.99)']}
        end={{ x: 0.5, y: 1 }}
        start={{ x: 0.5, y: 0 }}
        style={styles.dock}
      >
        <View pointerEvents="none" style={styles.liquidTexture}>
          <Svg
            height="100%"
            preserveAspectRatio="none"
            viewBox="0 0 390 80"
            width="100%"
          >
            <Defs>
              <RadialGradient cx="12%" cy="-20%" id="topGlow" r="72%">
                <Stop offset="0" stopColor="#CDBDFF" stopOpacity="0.32" />
                <Stop offset="0.46" stopColor="#7B4DFF" stopOpacity="0.12" />
                <Stop offset="1" stopColor="#7B4DFF" stopOpacity="0" />
              </RadialGradient>
              <RadialGradient cx="82%" cy="122%" id="bottomGlow" r="78%">
                <Stop offset="0" stopColor="#FF40B1" stopOpacity="0.14" />
                <Stop offset="0.54" stopColor="#3CD7FF" stopOpacity="0.07" />
                <Stop offset="1" stopColor="#3CD7FF" stopOpacity="0" />
              </RadialGradient>
              <RadialGradient cx="52%" cy="56%" id="centerShade" r="56%">
                <Stop offset="0" stopColor="#07060D" stopOpacity="0.34" />
                <Stop offset="1" stopColor="#07060D" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Rect fill="url(#topGlow)" height="80" width="390" />
            <Rect fill="url(#bottomGlow)" height="80" width="390" />
            <Rect fill="url(#centerShade)" height="80" width="390" />
          </Svg>
          <View style={styles.topHighlight} />
        </View>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const details = tabDetails[route.name as keyof BottomTabParamList];
          const { options } = descriptors[route.key];

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <React.Fragment key={route.key}>
              <Pressable
                accessibilityHint={options.tabBarAccessibilityLabel}
                accessibilityLabel={
                  options.tabBarAccessibilityLabel ?? details.label
                }
                accessibilityRole="button"
                accessibilityState={focused ? { selected: true } : {}}
                onLongPress={() =>
                  navigation.emit({ type: 'tabLongPress', target: route.key })
                }
                onPress={onPress}
                style={({ pressed }) => [
                  styles.tab,
                  pressed && styles.pressedTab,
                ]}
              >
                {focused ? (
                  <View pointerEvents="none" style={styles.activeIndicator} />
                ) : null}
                <Icon
                  color={focused ? '#fcf6ff' : 'rgba(202,195,216,0.62)'}
                  name={details.icon}
                  size={24}
                />
                <Text
                  numberOfLines={1}
                  style={[styles.label, focused && styles.activeLabel]}
                >
                  {details.label}
                </Text>
              </Pressable>
            </React.Fragment>
          );
        })}
      </LinearGradient>
    </View>
  );
};

export const BottomTabs = () => (
  <Tab.Navigator
    // The app opens on Explore, and Android's Back returns there before closing.
    initialRouteName="DiscoverTab"
    backBehavior="initialRoute"
    screenOptions={{
      headerShown: false,
    }}
    tabBar={props => <FloatingTabBar {...props} />}
  >
    <Tab.Screen
      name="FeedTab"
      component={FeedScreen}
      options={{ title: 'Home' }}
    />
    <Tab.Screen
      name="DiscoverTab"
      component={DiscoverHubScreen}
      options={{ title: 'Explore' }}
    />
    <Tab.Screen
      name="TribesTab"
      component={InboxScreen}
      options={{ title: 'Signals' }}
    />
    <Tab.Screen
      name="ProfileTab"
      component={ProfileScreen}
      options={{ title: 'Passes' }}
    />
  </Tab.Navigator>
);

const styles = StyleSheet.create({
  barArea: {
    bottom: 0,
    left: 0,
    paddingHorizontal: 12,
    position: 'absolute',
    right: 0,
  },
  dock: {
    alignItems: 'center',
    borderColor: 'rgba(205,189,255,0.36)',
    borderRadius: 30,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    minHeight: 70,
    overflow: 'hidden',
    padding: 5,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.52,
    shadowRadius: 24,
    elevation: 16,
  },
  liquidTexture: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  topHighlight: {
    backgroundColor: 'rgba(255,255,255,0.13)',
    height: StyleSheet.hairlineWidth,
    left: 30,
    position: 'absolute',
    right: 30,
    top: 0,
  },
  tab: {
    alignItems: 'center',
    borderRadius: 24,
    flex: 1,
    gap: 4,
    justifyContent: 'center',
    minHeight: 58,
    overflow: 'hidden',
  },
  activeIndicator: {
    alignSelf: 'center',
    backgroundColor: '#ff40b1',
    borderRadius: 1,
    bottom: 4,
    height: 2,
    position: 'absolute',
    shadowColor: '#ff40b1',
    shadowOpacity: 0.78,
    shadowRadius: 5,
    width: 18,
  },
  label: {
    color: 'rgba(202,195,216,0.62)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  activeLabel: {
    color: '#fcf6ff',
  },
  pressedTab: {
    opacity: 0.76,
  },
});
