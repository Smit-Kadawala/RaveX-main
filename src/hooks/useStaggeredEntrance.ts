import { useEffect, useRef } from 'react';
import { Animated, InteractionManager } from 'react-native';
import { useReducedMotion } from './useReducedMotion';

/**
 * One entrance value per item, staggered in on mount. When the count grows
 * (a feed loading its next page) only the new items animate: the ones already
 * on screen keep their finished values instead of blinking out and back in.
 */
export const useStaggeredEntrance = (
  itemCount: number,
  baseDelay: number = 60,
) => {
  const animatedValues = useRef<Animated.Value[]>([]);
  const animatedCount = useRef(0);
  const reducedMotion = useReducedMotion();

  if (animatedValues.current.length < itemCount) {
    animatedValues.current = [
      ...animatedValues.current,
      ...Array.from(
        { length: itemCount - animatedValues.current.length },
        () => new Animated.Value(reducedMotion ? 1 : 0),
      ),
    ];
  } else if (animatedValues.current.length > itemCount) {
    animatedValues.current = animatedValues.current.slice(0, itemCount);
    animatedCount.current = Math.min(animatedCount.current, itemCount);
  }

  useEffect(() => {
    const fresh = animatedValues.current.slice(animatedCount.current);
    animatedCount.current = animatedValues.current.length;
    if (fresh.length === 0) return;

    if (reducedMotion) {
      fresh.forEach(val => val.setValue(1));
      return;
    }

    const stagger = Animated.stagger(
      baseDelay,
      fresh.map(val =>
        Animated.timing(val, {
          toValue: 1,
          duration: 320,
          useNativeDriver: true,
        }),
      ),
    );

    const task = InteractionManager.runAfterInteractions(() => {
      stagger.start();
    });

    return () => {
      task.cancel();
      stagger.stop();
      // Whatever was interrupted must not stay invisible.
      fresh.forEach(val => val.setValue(1));
    };
  }, [itemCount, baseDelay, reducedMotion]);

  return animatedValues.current;
};
