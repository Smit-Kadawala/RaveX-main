import React, { useEffect, useRef } from 'react';
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  View,
  Animated,
  Text,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { currentUser } from '../data/ravex';
import type { MainStackParamList } from '../navigation/types';
import { useReducedMotion } from '../hooks/useReducedMotion';

type AppHeaderProps = {
  title?: string;
  showMenu?: boolean;
  showSearch?: boolean;
  showAvatar?: boolean;
  animatedStyle?: any;
  overlay?: boolean;
};

export function AppHeader({
  title = 'RaveX',
  showAvatar = true,
  showMenu = true,
  showSearch = true,
  animatedStyle,
  overlay = false,
}: AppHeaderProps) {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const pulse = useRef(new Animated.Value(0)).current;
  const reducedMotion = useReducedMotion();
  const [titlePrefix = 'Rave', titleSuffix = 'X'] = title.endsWith('X')
    ? [title.slice(0, -1), 'X']
    : [title, ''];

  useEffect(() => {
    if (reducedMotion) {
      pulse.setValue(0);
      return;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse, reducedMotion]);

  return (
    <>
      <Animated.View
        style={[styles.header, overlay && styles.overlayHeader, animatedStyle]}
      >
        <Text style={styles.logoText}>
          {titlePrefix}
          <Text style={styles.logoX}>{titleSuffix}</Text>
        </Text>
        {showMenu || showAvatar ? (
          <View style={styles.hRight}>
            {showMenu ? (
              <>
                {showSearch ? (
                  <Pressable style={styles.ibt}>
                    <Icon
                      name="magnify"
                      size={17}
                      color="rgba(255,255,255,0.6)"
                    />
                  </Pressable>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Notifications"
                  onPress={() => navigation.navigate('Notifications')}
                  style={styles.ibt}
                >
                  <Icon
                    name="bell-outline"
                    size={17}
                    color="rgba(255,255,255,0.6)"
                  />
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      styles.ndotPulse,
                      {
                        opacity: pulse.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.48, 0],
                        }),
                        transform: [
                          {
                            scale: pulse.interpolate({
                              inputRange: [0, 1],
                              outputRange: [1, 2.6],
                            }),
                          },
                        ],
                      },
                    ]}
                  />
                  <Animated.View
                    style={[
                      styles.ndot,
                      {
                        transform: [
                          {
                            scale: pulse.interpolate({
                              inputRange: [0, 0.5, 1],
                              outputRange: [1, 1.22, 1],
                            }),
                          },
                        ],
                      },
                    ]}
                  />
                </Pressable>
              </>
            ) : null}
            {showAvatar ? (
              <Pressable onPress={() => setMenuOpen(true)}>
                <Image source={currentUser.avatar} style={styles.avatar} />
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </Animated.View>

      <Modal
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
        transparent
        visible={menuOpen}
      >
        <Pressable style={styles.backdrop} onPress={() => setMenuOpen(false)}>
          <Pressable style={styles.drawer}>
            <View style={styles.drawerHeader}>
              <Image source={currentUser.avatar} style={styles.drawerAvatar} />
              <View>
                <Text style={styles.drawerTitle}>RaveX</Text>
                <Text style={styles.drawerSubtitle}>{currentUser.handle}</Text>
              </View>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    backgroundColor: '#08060f',
    borderBottomColor: 'rgba(255,255,255,0.06)',
    borderBottomWidth: 0.5,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 12,
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  overlayHeader: {
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
  },
  logoText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  logoX: {
    color: '#b84dff',
  },
  hRight: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  ibt: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 18,
    borderWidth: 0.5,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  ndot: {
    backgroundColor: '#b84dff',
    borderColor: '#08060f',
    borderRadius: 3.5,
    borderWidth: 2,
    height: 7,
    position: 'absolute',
    right: 6,
    top: 6,
    width: 7,
  },
  ndotPulse: {
    backgroundColor: '#ff3c91',
    borderRadius: 4,
    height: 8,
    position: 'absolute',
    right: 5.5,
    top: 5.5,
    width: 8,
  },
  avatar: {
    backgroundColor: 'rgba(184,77,255,0.25)',
    borderColor: 'rgba(184,77,255,0.45)',
    borderRadius: 18,
    borderWidth: 1.5,
    height: 36,
    width: 36,
  },
  backdrop: {
    backgroundColor: 'rgba(0,0,0,0.58)',
    flex: 1,
  },
  drawer: {
    backgroundColor: '#0d0d18',
    borderColor: '#1c1c2e',
    borderRightWidth: 1,
    bottom: 0,
    left: 0,
    paddingHorizontal: 18,
    paddingTop: 58,
    position: 'absolute',
    top: 0,
    width: 292,
  },
  drawerHeader: {
    alignItems: 'center',
    borderBottomColor: 'rgba(167,139,250,0.16)',
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 22,
  },
  drawerAvatar: {
    borderColor: '#a78bfa',
    borderRadius: 24,
    borderWidth: 1,
    height: 48,
    width: 48,
  },
  drawerTitle: {
    color: '#f5f3ff',
    fontSize: 22,
    fontWeight: '900',
  },
  drawerSubtitle: {
    color: '#8b86a8',
    fontSize: 13,
    fontWeight: '700',
  },
  drawerItem: {
    alignItems: 'center',
    borderColor: 'rgba(167,139,250,0.18)',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    marginTop: 22,
    padding: 14,
  },
  drawerIcon: {
    alignItems: 'center',
    backgroundColor: '#18182e',
    borderRadius: 12,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  drawerItemTitle: {
    color: '#f5f3ff',
    fontSize: 17,
    fontWeight: '900',
  },
  drawerItemCopy: {
    color: '#8b86a8',
    fontSize: 12,
    marginTop: 2,
  },
});
