import React, { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { track } from '$analytics';
import {
  NEAR_RADIUS_MAX,
  NEAR_RADIUS_MIN,
  useExploreStore,
} from '$zustand/explore';
import {
  SettingsDescription,
  SettingsRow,
  SettingsSection,
} from '../components/SettingsPrimitives';

const STEP = 10;
const RANGE = NEAR_RADIUS_MAX - NEAR_RADIUS_MIN;

export function LocationSettings() {
  const { nearRadius, setNearRadius } = useExploreStore();
  return (
    <>
      <SettingsDescription>
        How far Near Me in Explore looks for events around you.
      </SettingsDescription>
      <RadiusControl
        onChange={km => {
          track('Setting Changed', { page: 'location', radius: km });
          setNearRadius(km);
        }}
        value={nearRadius}
      />
      <SettingsSection title="LOCATION">
        <SettingsRow
          onPress={() => void Linking.openSettings().catch(() => undefined)}
          subtitle="Allow or stop location in your phone’s settings"
          title="Location Access"
        />
      </SettingsSection>
      <Text style={styles.hint}>
        RaveX reads your location only when you tap Near Me or check in to an
        event.
      </Text>
    </>
  );
}

function RadiusControl({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) {
  const [width, setWidth] = useState(1);
  // The value under the finger; it is saved when the finger lifts.
  const [dragged, setDragged] = useState<number | null>(null);
  const shown = dragged ?? value;
  const at = (x: number) =>
    NEAR_RADIUS_MIN +
    Math.round((Math.max(0, Math.min(1, x / width)) * RANGE) / STEP) * STEP;
  const progress = `${((shown - NEAR_RADIUS_MIN) / RANGE) * 100}%` as const;
  return (
    <View style={styles.slider}>
      <Text style={styles.value}>{shown} km</Text>
      <View style={styles.labels}>
        <Text style={styles.hint}>{NEAR_RADIUS_MIN} km</Text>
        <Text style={styles.hint}>{NEAR_RADIUS_MAX} km</Text>
      </View>
      <View
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        accessibilityLabel="Near Me distance"
        accessibilityRole="adjustable"
        accessibilityValue={{ text: `${shown} km` }}
        accessible
        // The thumb hangs over both ends of the track; let it be grabbed there.
        hitSlop={{ left: 18, right: 18 }}
        onAccessibilityAction={({ nativeEvent }) =>
          onChange(
            Math.max(
              NEAR_RADIUS_MIN,
              Math.min(
                NEAR_RADIUS_MAX,
                value + (nativeEvent.actionName === 'increment' ? STEP : -STEP),
              ),
            ),
          )
        }
        onLayout={event => setWidth(event.nativeEvent.layout.width)}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={event => setDragged(at(event.nativeEvent.locationX))}
        onResponderMove={event => setDragged(at(event.nativeEvent.locationX))}
        onResponderRelease={event => {
          onChange(at(event.nativeEvent.locationX));
          setDragged(null);
        }}
        onResponderTerminate={() => setDragged(null)}
        // Keep the drag when the finger drifts up or down the page.
        onResponderTerminationRequest={() => false}
        onStartShouldSetResponder={() => true}
        style={styles.touch}
      >
        {/* Touches must land on the parent: positions are read from its edge. */}
        <View pointerEvents="none" style={styles.track}>
          <View style={[styles.progress, { width: progress }]} />
          <View style={[styles.thumb, { left: progress }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Keeps the thumb clear of Android's swipe-back area at the screen edges.
  slider: { paddingBottom: 18, paddingHorizontal: 18 },
  value: {
    color: '#fff',
    fontSize: 25,
    fontWeight: '700',
    marginVertical: 14,
    textAlign: 'center',
  },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  hint: { color: '#8191aa', fontSize: 11, lineHeight: 16 },
  touch: { height: 40, justifyContent: 'center' },
  track: {
    backgroundColor: '#25334b',
    borderRadius: 5,
    height: 7,
    justifyContent: 'center',
  },
  progress: { backgroundColor: '#9638ff', borderRadius: 5, height: 7 },
  thumb: {
    backgroundColor: '#c483ff',
    borderColor: '#fff',
    borderRadius: 10,
    borderWidth: 2,
    height: 20,
    marginLeft: -10,
    position: 'absolute',
    width: 20,
  },
});
