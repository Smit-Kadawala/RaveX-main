import { useEffect, useRef } from 'react';
import { Animated, NativeScrollEvent } from 'react-native';
import { useReducedMotion } from './useReducedMotion';

export const useScrollHeader = (hideAfterOffset = 76) => {
  const scrollY = useRef(new Animated.Value(0)).current;
  const headerTranslateY = useRef(new Animated.Value(0)).current;
  const headerOpacity = useRef(new Animated.Value(1)).current;
  const previousOffset = useRef(0);
  const directionDistance = useRef(0);
  const lastDirection = useRef<'up' | 'down' | null>(null);
  const isHeaderVisible = useRef(true);
  const reducedMotion = useReducedMotion();

  const setHeaderVisible = (visible: boolean) => {
    if (isHeaderVisible.current === visible) return;
    isHeaderVisible.current = visible;

    Animated.parallel([
      Animated.timing(headerTranslateY, {
        toValue: visible ? 0 : -72,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(headerOpacity, {
        toValue: visible ? 1 : 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const onScroll = Animated.event<NativeScrollEvent>(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: true,
      listener: event => {
        const currentOffset = Math.max(0, event.nativeEvent.contentOffset.y);
        const delta = currentOffset - previousOffset.current;
        previousOffset.current = currentOffset;

        if (reducedMotion) return;

        if (currentOffset <= 8) {
          directionDistance.current = 0;
          lastDirection.current = null;
          setHeaderVisible(true);
          return;
        }

        if (Math.abs(delta) < 1) return;

        const direction = delta > 0 ? 'down' : 'up';
        if (lastDirection.current !== direction) {
          lastDirection.current = direction;
          directionDistance.current = 0;
        }
        directionDistance.current += Math.abs(delta);

        if (directionDistance.current >= 8) {
          setHeaderVisible(
            direction === 'up' || currentOffset <= hideAfterOffset,
          );
          directionDistance.current = 0;
        }
      },
    },
  );

  useEffect(() => {
    if (!reducedMotion) return;
    isHeaderVisible.current = true;
    headerTranslateY.setValue(0);
    headerOpacity.setValue(1);
  }, [headerOpacity, headerTranslateY, reducedMotion]);

  useEffect(
    () => () => {
      headerTranslateY.stopAnimation();
      headerOpacity.stopAnimation();
    },
    [headerOpacity, headerTranslateY],
  );

  const animatedStyle = {
    transform: [{ translateY: headerTranslateY }],
    opacity: headerOpacity,
  };

  return {
    onScroll,
    animatedStyle,
  };
};
