import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Easing,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useReducedMotion } from '../../../hooks/useReducedMotion';

// Simulated Chat Data
const CHAT_DATA = [
  {
    id: '1',
    user: 'Viper_Grid',
    text: 'This drop is actually insane 🔊🔊🔊',
    color: '#ffafd3',
  },
  {
    id: '2',
    user: 'Neon_Pulse',
    text: 'Anyone know the ID of this track?',
    color: '#3cd7ff',
  },
  {
    id: '3',
    user: 'Cyber_K',
    text: 'Berlin vibes in the chat tonight!',
    color: '#cdbdff',
  },
  {
    id: '4',
    user: 'RaveMaster',
    text: 'WEEEEE NEED MORE BASS! 🔥🔥🔥',
    color: '#ffafd3',
  },
  {
    id: '5',
    user: 'Ghost_System',
    text: 'The visuals are trippy as hell',
    color: '#948ea1',
  },
];

const FloatingReaction = ({
  id,
  icon,
  color,
  onComplete,
}: {
  id: string;
  icon: string;
  color: string;
  onComplete: (id: string) => void;
}) => {
  const reducedMotion = useReducedMotion();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reducedMotion) {
      onComplete(id);
      return;
    }
    Animated.timing(anim, {
      toValue: 1,
      duration: 2000,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start(() => onComplete(id));
  }, [reducedMotion, anim, id, onComplete]);

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -300],
  });
  const translateX = anim.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, -30, 0, 30, 0],
  });
  const opacity = anim.interpolate({
    inputRange: [0, 0.8, 1],
    outputRange: [1, 1, 0],
  });
  const scale = anim.interpolate({
    inputRange: [0, 0.2, 1],
    outputRange: [0.5, 1.2, 1],
  });

  return (
    <Animated.View
      style={[
        styles.floatingReaction,
        { opacity, transform: [{ translateY }, { translateX }, { scale }] },
      ]}
      pointerEvents="none"
    >
      <MaterialCommunityIcons name={icon} size={40} color={color} />
    </Animated.View>
  );
};

export const LiveStreamScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const reducedMotion = useReducedMotion();

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const dotOpacityAnim = useRef(new Animated.Value(0.2)).current;

  const [reactions, setReactions] = useState<
    { id: string; icon: string; color: string }[]
  >([]);

  useEffect(() => {
    if (reducedMotion) return;

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.5,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(dotOpacityAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(dotOpacityAnim, {
          toValue: 0.2,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [pulseAnim, dotOpacityAnim, reducedMotion]);

  const triggerReaction = (icon: string, color: string) => {
    const id = Date.now().toString() + Math.random().toString();
    setReactions(prev => [...prev, { id, icon, color }]);
  };

  const removeReaction = (id: string) => {
    setReactions(prev => prev.filter(r => r.id !== id));
  };

  return (
    <View style={styles.container}>
      {/* Top Video Area (Half screen) */}
      <View style={styles.videoArea}>
        <Image
          source={{
            uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCQpjWeUmID9HrEdZVasOj2XHlBZzL2LOMLGRbSRN7lcngp65_nmkpApf4yXvGE1P_Hne3AxOVrsp8RM8k6GwgPNIVoti0AZqZdi_hHm6LYRuWXuym-3lWuJpw35gs1-mPb_rETbzF2JKJ1igF9YKha-nLYsfAJyHaDwfBdburHl3NP89y27Qpb8VbUKRde94g4N_-JmVfG3GMqpglK_6nZqofaUjQa3GpNvgKU6TjmiKZ5tyFQS3ll0teUOx880EGAsS3vyDdUKdCu',
          }}
          style={styles.videoBackground}
        />
        <View style={styles.videoOverlay} />

        {/* Top Overlay Bar */}
        <View style={[styles.topOverlayBar, { top: insets.top || 16 }]}>
          <View style={styles.topLeft}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.iconButton}
            >
              <MaterialCommunityIcons
                name="chevron-left"
                size={28}
                color="#fff"
              />
            </TouchableOpacity>

            <View style={styles.liveIndicator}>
              {!reducedMotion && (
                <Animated.View
                  style={[
                    styles.liveDotPulse,
                    { transform: [{ scale: pulseAnim }] },
                  ]}
                />
              )}
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>

            <View style={styles.viewerCount}>
              <Animated.View
                style={[
                  styles.viewerDot,
                  { opacity: reducedMotion ? 1 : dotOpacityAnim },
                ]}
              />
              <MaterialCommunityIcons
                name="eye-outline"
                size={14}
                color="#cac3d8"
              />
              <Text style={styles.viewerText}>12.4K</Text>
            </View>
          </View>

          <View style={styles.topRight}>
            <TouchableOpacity style={styles.iconButton}>
              <MaterialCommunityIcons
                name="share-variant"
                size={24}
                color="#fff"
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.followButton}>
              <Text style={styles.followButtonText}>FOLLOW</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Bottom Interaction Area */}
      <KeyboardAvoidingView
        style={styles.interactionArea}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Streamer Info */}
        <View style={styles.streamerInfoBar}>
          <View style={styles.streamerLeft}>
            <View style={styles.avatarNeonBorder}>
              <Image
                source={{
                  uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDVUpUMluJeQPSrxqzDfrOkbzKWieRUUfD9rJK94aQHAQQ9dhZnDifKycRTX1DUTHh9e6fsSLSMLBYxQy2CfjiSfq52zXnIEstqvTWhHHabbji0fvAUj0ZoEAM6Co-BHJ9uspWDHIX5yylq2ufFlQij9ccShEPG2yTnOYnB_M3w4SpL2rMQH94eK1GRTk0oWW2LBY0yt6HOt9dwPryRebh2TKZF18q4nqQnKwD3mg1m9CRSX9fKTZE4c-r8COZzVN--ikXEiE6MOgam',
                }}
                style={styles.streamerAvatar}
              />
            </View>
            <View>
              <Text style={styles.streamerName}>@techno_priest</Text>
              <Text style={styles.streamTitle}>SUBTERRANEAN VOIDS SET</Text>
            </View>
          </View>

          <View style={styles.viewerStack}>
            <Image
              style={[styles.stackAvatar, { zIndex: 3 }]}
              source={{
                uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAYTDnCdmOBhviP1WyaZ1fw6XyHPDjGXByxtV1k-1DoFgp_Cpq4WzceZeU9cjLoyalY11z1AZq8QWqGiNlgyGLTSefeypfdT2ZDMUg92CLfDTOmVUzL447F0wbhxJndfJR_JfdSZqpouYRq2mzOVIfbCbqR7QV9sQEY0B3br3a8nvtZH0-D4Z5gE30Ebrq_yhdpta1qyh1HXJHwUPK3ZsDbIQ4oSo72cuzVark8w8CLrK9Ps1sHEFsgDJk9ZoeD9wI5qwwEQHDpw1Nh',
              }}
            />
            <Image
              style={[styles.stackAvatar, { zIndex: 2, marginLeft: -12 }]}
              source={{
                uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAn6XQz6gVulhHADfDzKmRoUUXctpr3ZrIe0kfGwwWtD8jml1kQtXzPWZDaWI5R9-XVm79nE7sN6vnu18xyuEtObjSGWK9Df-LHLm-Fvq-xl6UqCY6VqbLRCbP-dGFck_FuKNmCjSyyrVMwiZnwJQdYn8mNW2G7fQ9X0_bVzustcU9waerSmGMK5RHAuWXKfOIwCdX3KEjE6l4xeMkKEH799o3Vv6IbyoT7sl9LY4GvdKEZ9cnDQPCz48AWfZaPfXgteHbciWwR4irW',
              }}
            />
            <View style={[styles.stackMore, { zIndex: 1, marginLeft: -12 }]}>
              <Text style={styles.stackMoreText}>+8k</Text>
            </View>
          </View>
        </View>

        {/* Chat Feed */}
        <ScrollView
          style={styles.chatFeedContainer}
          contentContainerStyle={styles.chatFeedContent}
        >
          {CHAT_DATA.map((msg, index) => (
            <View
              key={msg.id}
              style={[styles.chatMessage, { opacity: 1 - index * 0.1 }]}
            >
              <Text style={[styles.chatUser, { color: msg.color }]}>
                {msg.user}:{' '}
              </Text>
              <Text style={styles.chatText}>{msg.text}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Floating Reactions overlay */}
        {reactions.map(r => (
          <FloatingReaction
            key={r.id}
            id={r.id}
            icon={r.icon}
            color={r.color}
            onComplete={removeReaction}
          />
        ))}

        {/* Action Bar */}
        <View
          style={[styles.actionBar, { paddingBottom: insets.bottom || 16 }]}
        >
          <View style={styles.reactionButtons}>
            <TouchableOpacity
              style={styles.reactionBtn}
              onPress={() => triggerReaction('lightning-bolt', '#3cd7ff')}
            >
              <MaterialCommunityIcons
                name="lightning-bolt"
                size={28}
                color="#3cd7ff"
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.reactionBtn}
              onPress={() => triggerReaction('fire', '#ff40b1')}
            >
              <MaterialCommunityIcons name="fire" size={28} color="#ff40b1" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.reactionBtn}
              onPress={() => triggerReaction('heart', '#ffb4ab')}
            >
              <MaterialCommunityIcons name="heart" size={28} color="#ffb4ab" />
            </TouchableOpacity>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.chatInput}
                placeholder="Say something..."
                placeholderTextColor="rgba(202, 195, 216, 0.4)"
              />
              <TouchableOpacity style={styles.emojiBtn}>
                <MaterialCommunityIcons
                  name="emoticon-outline"
                  size={20}
                  color="#cdbdff"
                />
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.giftBtn}>
              <MaterialCommunityIcons
                name="gift-outline"
                size={24}
                color="#ffafd3"
              />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
  },
  videoArea: {
    height: '50%',
    width: '100%',
    position: 'relative',
    backgroundColor: '#000',
  },
  videoBackground: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  videoOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  topOverlayBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(32, 31, 31, 0.4)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ff40b1',
    marginRight: 6,
  },
  liveDotPulse: {
    position: 'absolute',
    left: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ff40b1',
    opacity: 0.5,
  },
  liveText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  viewerCount: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
  },
  viewerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ff40b1',
    marginRight: 6,
  },
  viewerText: {
    color: '#cac3d8',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  followButton: {
    backgroundColor: '#7b4dff',
    paddingHorizontal: 20,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  followButtonText: {
    color: '#fcf6ff',
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  interactionArea: {
    flex: 1,
    backgroundColor: '#050505',
    flexDirection: 'column',
    position: 'relative',
  },
  streamerInfoBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  streamerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarNeonBorder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#cdbdff',
    marginRight: 12,
  },
  streamerAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: 24,
  },
  streamerName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  streamTitle: {
    color: '#cdbdff',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
    marginTop: 2,
  },
  viewerStack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stackAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#050505',
  },
  stackMore: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#050505',
    backgroundColor: '#201f1f',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stackMoreText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  chatFeedContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  chatFeedContent: {
    paddingVertical: 16,
    gap: 12,
  },
  chatMessage: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
  },
  chatUser: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  chatText: {
    color: '#cac3d8',
    fontSize: 14,
  },
  actionBar: {
    paddingHorizontal: 16,
    paddingTop: 8,
    backgroundColor: 'rgba(14, 14, 16, 0.8)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    zIndex: 10,
  },
  reactionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 12,
  },
  reactionBtn: {
    flex: 1,
    height: 48,
    backgroundColor: 'rgba(32, 31, 31, 0.4)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  inputWrapper: {
    flex: 1,
    position: 'relative',
    justifyContent: 'center',
  },
  chatInput: {
    backgroundColor: '#2a2a2a',
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    color: '#fff',
    fontSize: 14,
  },
  emojiBtn: {
    position: 'absolute',
    right: 16,
  },
  giftBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(32, 31, 31, 0.4)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  floatingReaction: {
    position: 'absolute',
    bottom: 120,
    right: 32,
    zIndex: 20,
  },
});
