import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageSourcePropType,
  PanResponder,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { useReducedMotion } from '../hooks/useReducedMotion';

export type AccessBadgeData = {
  avatarSource?: ImageSourcePropType;
  avatarUri?: string;
  clearance: string;
  displayName: string;
  handle: string;
  role: string;
  sector: string;
  serial: string;
  tags?: string[];
};

type AccessBadgeProps = {
  data: AccessBadgeData;
  style?: ViewStyle;
};

function initialsFor(name: string) {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function barcodeWidths(serial: string) {
  return Array.from({ length: 54 }, (_, index) => {
    const code = serial.charCodeAt(index % serial.length) || 47;
    return (code + index * 7) % 5 === 0 ? 3 : (code + index) % 3 === 0 ? 2 : 1;
  });
}

export const AccessBadge = ({ data, style }: AccessBadgeProps) => {
  const reducedMotion = useReducedMotion();
  const tiltX = useRef(new Animated.Value(0)).current;
  const tiltY = useRef(new Animated.Value(0)).current;
  const sheen = useRef(new Animated.Value(0)).current;
  const cardBounds = useRef({ height: 384, width: 340 });
  const barcode = useMemo(() => barcodeWidths(data.serial), [data.serial]);

  useEffect(() => {
    if (reducedMotion) {
      sheen.setValue(0.45);
      return;
    }

    const animation = Animated.loop(
      Animated.timing(sheen, {
        toValue: 1,
        duration: 5200,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [reducedMotion, sheen]);

  const resetTilt = useCallback(() => {
    Animated.parallel([
      Animated.spring(tiltX, { toValue: 0, tension: 90, friction: 9, useNativeDriver: true }),
      Animated.spring(tiltY, { toValue: 0, tension: 90, friction: 9, useNativeDriver: true }),
    ]).start();
  }, [tiltX, tiltY]);

  const panResponder = useMemo(
    () => PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => !reducedMotion && (Math.abs(gesture.dx) > 3 || Math.abs(gesture.dy) > 3),
      onPanResponderMove: event => {
        const { locationX, locationY } = event.nativeEvent;
        const { width, height } = cardBounds.current;
        tiltX.setValue(Math.max(-1, Math.min(1, (locationY / height - 0.5) * -2)));
        tiltY.setValue(Math.max(-1, Math.min(1, (locationX / width - 0.5) * 2)));
      },
      onPanResponderRelease: resetTilt,
      onPanResponderTerminate: resetTilt,
    }),
    [reducedMotion, resetTilt, tiltX, tiltY],
  );

  const rotateX = tiltX.interpolate({ inputRange: [-1, 1], outputRange: ['-5deg', '5deg'] });
  const rotateY = tiltY.interpolate({ inputRange: [-1, 1], outputRange: ['-7deg', '7deg'] });
  const sheenShift = sheen.interpolate({ inputRange: [0, 1], outputRange: [-180, 230] });
  const photoSource = data.avatarUri ? { uri: data.avatarUri } : data.avatarSource;

  return (
    <Animated.View
      style={[styles.tiltShell, style, { transform: [{ perspective: 900 }, { rotateX }, { rotateY }] }]}
      onLayout={event => {
        cardBounds.current = event.nativeEvent.layout;
      }}
      {...panResponder.panHandlers}
    >
      <View style={styles.card}>
        <Animated.View pointerEvents="none" style={[styles.sheen, { transform: [{ translateX: sheenShift }] }]}>
          <Svg height="100%" width="100%">
            <Defs>
              <LinearGradient id="accessBadgeHolo" x1="0" x2="1" y1="0" y2="1">
                <Stop offset="0" stopColor="#3cd7ff" stopOpacity="0" />
                <Stop offset="0.28" stopColor="#3cd7ff" stopOpacity="0.24" />
                <Stop offset="0.5" stopColor="#cdbdff" stopOpacity="0.42" />
                <Stop offset="0.72" stopColor="#ffafd3" stopOpacity="0.28" />
                <Stop offset="1" stopColor="#ffcc44" stopOpacity="0" />
              </LinearGradient>
            </Defs>
            <Rect fill="url(#accessBadgeHolo)" height="100%" width="100%" />
          </Svg>
        </Animated.View>

        <View style={styles.cardHeader}>
          <View style={styles.markRow}>
            <View style={styles.liveDot} />
            <Text style={styles.systemLabel}>RAVEX // ACCESS BADGE</Text>
          </View>
          <View style={styles.chip}>
            <View style={styles.chipLine} />
            <View style={styles.chipLine} />
            <View style={styles.chipLine} />
          </View>
        </View>

        <View style={styles.identityRow}>
          <View style={styles.photoFrame}>
            {photoSource ? (
              <Image source={photoSource} style={styles.photo} />
            ) : (
              <Text style={styles.initials}>{initialsFor(data.displayName)}</Text>
            )}
            <View style={styles.photoScan} />
          </View>
          <View style={styles.identityCopy}>
            <Text style={styles.name} numberOfLines={2}>{data.displayName}</Text>
            <Text style={styles.handle}>@{data.handle.replace(/^@/, '')}</Text>
            <View style={styles.clearanceLine}>
              <Icon name="shield-check-outline" size={13} color="#39ff82" />
              <Text style={styles.clearance}>{data.clearance}</Text>
            </View>
          </View>
        </View>

        <View style={styles.divider} />
        <View style={styles.metaGrid}>
          <Meta label="SECTOR" value={data.sector} />
          <Meta label="ROLE" value={data.role} />
          <Meta label="STATUS" value="ACTIVE / VERIFIED" green />
          <Meta label="ISSUED" value="CULTURE.OS" />
        </View>

        {data.tags?.length ? (
          <View style={styles.tagRow}>
            {data.tags.slice(0, 3).map(tag => <Text key={tag} style={styles.tag}>{tag.toUpperCase()}</Text>)}
          </View>
        ) : null}

        <View style={styles.badgeFooter}>
          <View>
            <Text style={styles.serialLabel}>SERIAL // {data.serial}</Text>
            <Text style={styles.badgeInstruction}>PRESENT AT THE DOOR</Text>
          </View>
          <View style={styles.barcode}>
            {barcode.map((width, index) => <View key={`${width}-${index}`} style={[styles.bar, { width }]} />)}
          </View>
        </View>

        <View pointerEvents="none" style={styles.clearanceStamp}>
          <Text style={styles.stampText}>CLEARED</Text>
          <Text style={styles.stampSub}>SCENE ACCESS</Text>
        </View>
      </View>
    </Animated.View>
  );
};

function Meta({ label, value, green = false }: { label: string; value: string; green?: boolean }) {
  return (
    <View style={styles.metaItem}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={[styles.metaValue, green && styles.metaGreen]} numberOfLines={1}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tiltShell: {
    alignSelf: 'stretch',
  },
  card: {
    backgroundColor: 'rgba(205,189,255,0.09)',
    borderColor: 'rgba(205,189,255,0.56)',
    borderRadius: 20,
    borderWidth: 1,
    minHeight: 384,
    overflow: 'hidden',
    padding: 18,
    position: 'relative',
    shadowColor: '#cdbdff',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 9,
  },
  sheen: {
    height: '160%',
    left: -150,
    position: 'absolute',
    top: -100,
    transform: [{ rotate: '24deg' }],
    width: 92,
  },
  cardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  markRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
  },
  liveDot: {
    backgroundColor: '#39ff82',
    borderRadius: 4,
    height: 7,
    shadowColor: '#39ff82',
    shadowOpacity: 0.8,
    shadowRadius: 8,
    width: 7,
  },
  systemLabel: {
    color: '#f4f2fb',
    fontFamily: 'JetBrains Mono',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.9,
  },
  chip: {
    borderColor: 'rgba(255,204,68,0.74)',
    borderRadius: 5,
    borderWidth: 1,
    height: 24,
    justifyContent: 'center',
    paddingHorizontal: 5,
    width: 34,
  },
  chipLine: {
    borderTopColor: 'rgba(255,204,68,0.75)',
    borderTopWidth: 1,
    marginVertical: 2,
  },
  identityRow: {
    flexDirection: 'row',
    gap: 15,
    marginTop: 18,
  },
  photoFrame: {
    backgroundColor: 'rgba(60,215,255,0.1)',
    borderColor: 'rgba(60,215,255,0.68)',
    borderRadius: 11,
    borderWidth: 1,
    height: 108,
    overflow: 'hidden',
    width: 92,
  },
  photo: {
    height: '100%',
    width: '100%',
  },
  initials: {
    color: '#cdbdff',
    fontFamily: 'Sora',
    fontSize: 29,
    fontWeight: '800',
    lineHeight: 108,
    textAlign: 'center',
  },
  photoScan: {
    backgroundColor: 'rgba(60,215,255,0.3)',
    height: 1,
    left: 0,
    position: 'absolute',
    top: '57%',
    width: '100%',
  },
  identityCopy: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    color: '#f4f2fb',
    fontFamily: 'Sora',
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: -0.8,
    lineHeight: 29,
  },
  handle: {
    color: '#9d97b3',
    fontFamily: 'Space Grotesk',
    fontSize: 13,
    marginTop: 4,
  },
  clearanceLine: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
    marginTop: 12,
  },
  clearance: {
    color: '#39ff82',
    fontFamily: 'JetBrains Mono',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  divider: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    height: 1,
    marginTop: 17,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 13,
    rowGap: 13,
  },
  metaItem: {
    paddingRight: 8,
    width: '50%',
  },
  metaLabel: {
    color: '#9d97b3',
    fontFamily: 'JetBrains Mono',
    fontSize: 8,
    letterSpacing: 1,
  },
  metaValue: {
    color: '#f4f2fb',
    fontFamily: 'JetBrains Mono',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.15,
    marginTop: 4,
  },
  metaGreen: {
    color: '#39ff82',
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 15,
  },
  tag: {
    backgroundColor: 'rgba(60,215,255,0.1)',
    borderColor: 'rgba(60,215,255,0.33)',
    borderRadius: 3,
    borderWidth: 1,
    color: '#b9efff',
    fontFamily: 'JetBrains Mono',
    fontSize: 8,
    letterSpacing: 0.6,
    overflow: 'hidden',
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  badgeFooter: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 'auto',
    paddingTop: 16,
  },
  serialLabel: {
    color: '#f4f2fb',
    fontFamily: 'JetBrains Mono',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  badgeInstruction: {
    color: '#9d97b3',
    fontFamily: 'JetBrains Mono',
    fontSize: 8,
    letterSpacing: 0.7,
    marginTop: 4,
  },
  barcode: {
    alignItems: 'stretch',
    flexDirection: 'row',
    gap: 1,
    height: 34,
    justifyContent: 'flex-end',
    maxWidth: 130,
    overflow: 'hidden',
  },
  bar: {
    backgroundColor: '#f4f2fb',
    height: '100%',
    opacity: 0.88,
  },
  clearanceStamp: {
    borderColor: 'rgba(255,204,68,0.63)',
    borderRadius: 4,
    borderWidth: 1,
    opacity: 0.65,
    paddingHorizontal: 8,
    paddingVertical: 4,
    position: 'absolute',
    right: -13,
    top: 147,
    transform: [{ rotate: '-26deg' }],
  },
  stampText: {
    color: '#ffcc44',
    fontFamily: 'JetBrains Mono',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  stampSub: {
    color: '#ffcc44',
    fontFamily: 'JetBrains Mono',
    fontSize: 6,
    letterSpacing: 0.7,
    marginTop: 1,
  },
});
