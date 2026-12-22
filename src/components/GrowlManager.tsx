import React, { useCallback, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppStore, GrowlMessage } from '../store/useAppStore';
import { useReducedMotion } from '../hooks/useReducedMotion';

const GROWL_DURATION = 3500; // 3.5 seconds

const GrowlItem = ({ growl, onRemove }: { growl: GrowlMessage; onRemove: (id: string) => void }) => {
  const reducedMotion = useReducedMotion();
  const slideAnim = useRef(new Animated.Value(-50)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const dismiss = useCallback(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -20,
        duration: reducedMotion ? 0 : 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: reducedMotion ? 0 : 200,
        useNativeDriver: true,
      }),
    ]).start(() => onRemove(growl.id));
  }, [growl.id, onRemove, opacityAnim, reducedMotion, slideAnim]);

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 80,
        friction: 12,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: reducedMotion ? 0 : 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto-dismiss timeout
    const timer = setTimeout(dismiss, GROWL_DURATION);

    return () => clearTimeout(timer);
  }, [dismiss, opacityAnim, reducedMotion, slideAnim]);

  const getGrowlStyles = () => {
    switch (growl.type) {
      case 'success':
        return {
          icon: 'check-circle-outline',
          color: '#34d399',
          borderColor: 'rgba(52, 211, 153, 0.4)',
          bg: 'rgba(6, 30, 20, 0.95)',
        };
      case 'error':
        return {
          icon: 'alert-circle-outline',
          color: '#f87171',
          borderColor: 'rgba(248, 113, 113, 0.4)',
          bg: 'rgba(40, 10, 10, 0.95)',
        };
      case 'info':
      default:
        return {
          icon: 'information-outline',
          color: '#cdbdff',
          borderColor: 'rgba(205, 189, 255, 0.4)',
          bg: 'rgba(20, 15, 35, 0.95)',
        };
    }
  };

  const styleConfig = getGrowlStyles();

  return (
    <Animated.View
      style={[
        styles.growlWrapper,
        {
          opacity: opacityAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      <Pressable onPress={dismiss} style={[styles.growlContainer, { backgroundColor: styleConfig.bg, borderColor: styleConfig.borderColor }]}>
        <MaterialCommunityIcons name={styleConfig.icon} size={20} color={styleConfig.color} />
        <Text style={styles.growlText}>{growl.message}</Text>
        <MaterialCommunityIcons name="close" size={16} color="rgba(255,255,255,0.5)" style={styles.closeIcon} />
      </Pressable>
    </Animated.View>
  );
};

export const GrowlManager = () => {
  const growls = useAppStore((state) => state.growls);
  const removeGrowl = useAppStore((state) => state.removeGrowl);
  const insets = useSafeAreaInsets();

  if (growls.length === 0) return null;

  return (
    <View style={[styles.container, { top: insets.top + 10 }]} pointerEvents="box-none">
      {growls.map((growl) => (
        <GrowlItem key={growl.id} growl={growl} onRemove={removeGrowl} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 9999,
    elevation: 9999,
  },
  growlWrapper: {
    marginBottom: 8,
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  growlContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  growlText: {
    fontFamily: 'Sora',
    fontSize: 14,
    color: '#ffffff',
    marginLeft: 10,
    flex: 1,
    fontWeight: '500',
  },
  closeIcon: {
    marginLeft: 10,
  },
});
