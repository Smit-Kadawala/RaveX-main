import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Image,
  SectionList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';

import { Text, useTheme } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { RaveXAlert } from '$components/RaveXAlert';
import { ConversationListSkeleton } from '$components/chat';
import {
  notificationKeys,
  useMarkNotificationRead,
  useNotificationActivity,
} from '$api/social/hooks';
import { socialApi } from '$api/social';
import type { NotificationActivity } from '$api/social';
import { useToggleFollow } from '$api/profile/hooks';
import type { MainStackParamList } from '../../../navigation/types';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import { usePullToRefresh } from '../../../hooks/usePullToRefresh';

const notificationIcon = (kind: string) => {
  const value = kind.toLowerCase();
  if (value.includes('like')) return 'heart';
  if (value.includes('comment') || value.includes('reply'))
    return 'comment-outline';
  if (value.includes('follow')) return 'account-plus-outline';
  if (value.includes('mention')) return 'at';
  return 'bell-outline';
};

const timeAgo = (value: string) => {
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) return '';
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60_000));
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return days < 7 ? `${days}d ago` : new Date(timestamp).toLocaleDateString();
};

export const NotificationsScreen = () => {
  const theme = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const client = useQueryClient();
  const emptyPulse = useRef(new Animated.Value(0)).current;
  const reducedMotion = useReducedMotion();
  const notificationsQuery = useNotificationActivity();
  const pull = usePullToRefresh(() => notificationsQuery.refetch());
  const markRead = useMarkNotificationRead();
  const toggleFollow = useToggleFollow();
  const sections = useMemo(() => {
    const grouped = new Map<
      string,
      { key: string; title: string; data: NotificationActivity[] }
    >();
    for (const page of notificationsQuery.data?.pages ?? []) {
      for (const section of page.sections) {
        const existing = grouped.get(section.key);
        if (existing) existing.data.push(...section.items);
        else {
          grouped.set(section.key, {
            key: section.key,
            title: section.title,
            data: [...section.items],
          });
        }
      }
    }
    return [...grouped.values()];
  }, [notificationsQuery.data]);
  const hasItems = sections.some(section => section.data.length > 0);

  const openActivity = (item: NotificationActivity, actor = item.actors[0]) => {
    if (!item.is_read && !markRead.isPending) markRead.mutate(item.id);

    const isFollow = item.type.toLowerCase().includes('follow');
    if (isFollow && actor) {
      navigation.navigate('UserProfile', {
        handle: actor.handle || actor.id,
        userId: actor.id,
      });
      return;
    }

    const postId = item.comment?.post_id || item.post?.id;
    if (postId) {
      navigation.navigate('PostDetails', { postId });
      return;
    }

    if (actor) {
      navigation.navigate('UserProfile', {
        handle: actor.handle || actor.id,
        userId: actor.id,
      });
    }
  };

  useEffect(() => {
    if (reducedMotion) {
      emptyPulse.setValue(0);
      return;
    }
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(emptyPulse, {
          toValue: 1,
          duration: 1100,
          useNativeDriver: true,
        }),
        Animated.timing(emptyPulse, {
          toValue: 0,
          duration: 1100,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [emptyPulse, reducedMotion]);

  useEffect(() => {
    const source = socialApi.notificationEvents();
    const refreshNotifications = () => {
      void client.invalidateQueries({ queryKey: notificationKeys.list });
    };

    // Refresh after a reconnect too, since events may have arrived while offline.
    source.addEventListener('open', refreshNotifications);
    source.addEventListener('message', refreshNotifications);
    return () => {
      source.removeAllEventListeners();
      source.close();
    };
  }, [client]);

  const renderNotification = ({ item }: { item: NotificationActivity }) => {
    const read = item.is_read;
    const actor = item.actors[0];
    const isFollow = item.type.toLowerCase().includes('follow');
    const showFollowBack = isFollow && !item.is_following_actor && actor;
    const startsWithHandle = Boolean(
      actor?.handle && item.text.startsWith(actor.handle),
    );
    return (
      <View
        style={[
          styles.notificationCard,
          read ? styles.readCard : styles.unreadCard,
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${item.text}${read ? '' : ', unread'}`}
          onPress={() => openActivity(item, actor)}
          style={({ pressed }) => [
            styles.cardMain,
            { opacity: pressed ? 0.75 : 1 },
          ]}
        >
          <View style={styles.avatarWrap}>
            {actor?.avatar ? (
              <Image source={{ uri: actor.avatar }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Icon name="account" size={20} color="#cdbdff" />
              </View>
            )}
            <View style={styles.activityBadge}>
              <Icon
                name={isFollow ? 'account-plus' : notificationIcon(item.type)}
                size={12}
                color="#fff"
              />
            </View>
          </View>
          <View style={styles.textContainer}>
            <Text numberOfLines={2} style={styles.notifText}>
              {startsWithHandle ? (
                <>
                  <Text style={styles.actorName}>{actor.handle}</Text>
                  {item.text.slice(actor.handle.length)}
                </>
              ) : (
                item.text
              )}
            </Text>
            <Text style={styles.timeText}>{timeAgo(item.created_at)}</Text>
          </View>
          {item.post?.thumbnail_url ? (
            <Image
              source={{ uri: item.post.thumbnail_url }}
              style={styles.postThumbnail}
              resizeMode="cover"
            />
          ) : null}
        </Pressable>
        {showFollowBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Follow back @${actor.handle}`}
            disabled={toggleFollow.isPending}
            onPress={() =>
              toggleFollow.mutate(
                { userId: actor.id, following: item.is_following_actor },
                {
                  onError: error =>
                    RaveXAlert.alert('Couldn’t follow back', error.message),
                  onSuccess: () => {
                    if (!read) markRead.mutate(item.id);
                  },
                },
              )
            }
            style={styles.followBackButton}
          >
            <Text style={styles.followBackText}>Follow Back</Text>
          </Pressable>
        ) : null}
      </View>
    );
  };

  return (
    <ScreenWrapper style={styles.container}>
      <View style={styles.screen}>
        <View style={styles.headerActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={8}
            onPress={() => navigation.goBack()}
            style={styles.headerButton}
          >
            <Icon name="arrow-left" size={18} color="#fff" />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notification settings"
            hitSlop={8}
            onPress={() => navigation.navigate('Settings')}
            style={styles.headerButton}
          >
            <Icon name="cog-outline" size={18} color="#fff" />
          </Pressable>
        </View>
        <Text style={styles.headerTitle}>Activity</Text>
        {notificationsQuery.isPending ? (
          <ConversationListSkeleton />
        ) : notificationsQuery.isError && !hasItems ? (
          <View style={styles.state}>
            <Icon name="wifi-off" size={32} color={theme.colors.outline} />
            <Text variant="titleMedium" style={styles.stateText}>
              Couldn’t load notifications
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void notificationsQuery.refetch()}
            >
              <Text style={styles.retry}>Try again</Text>
            </Pressable>
          </View>
        ) : (
          <SectionList
            sections={sections}
            keyExtractor={item => item.id}
            renderItem={renderNotification}
            renderSectionHeader={({ section }) => (
              <Text variant="titleSmall" style={styles.sectionTitle}>
                {section.title}
              </Text>
            )}
            contentContainerStyle={[
              styles.scrollContent,
              !hasItems && styles.emptyContent,
            ]}
            stickySectionHeadersEnabled={false}
            ListEmptyComponent={
              <View style={styles.state}>
                <View style={styles.emptyArt}>
                  <Animated.View
                    pointerEvents="none"
                    style={[
                      styles.emptyPulse,
                      {
                        opacity: emptyPulse.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.3, 0],
                        }),
                        transform: [
                          {
                            scale: emptyPulse.interpolate({
                              inputRange: [0, 1],
                              outputRange: [0.72, 1.4],
                            }),
                          },
                        ],
                      },
                    ]}
                  />
                  <View style={styles.emptyIconCircle}>
                    <Icon name="heart" size={28} color="#fff" />
                    <View style={styles.emptyDot} />
                  </View>
                  <View style={styles.emptyBubble}>
                    <Icon name="message-text" size={12} color="#fff" />
                  </View>
                </View>
                <Text variant="titleMedium" style={styles.emptyTitle}>
                  You’re all caught up
                </Text>
                <Text variant="bodyMedium" style={styles.stateText}>
                  When your crew likes, replies, or follows, you’ll see it here.
                </Text>
              </View>
            }
            refreshControl={
              <RefreshControl
                refreshing={pull.refreshing}
                onRefresh={pull.onRefresh}
                tintColor={theme.colors.secondary}
              />
            }
            onEndReached={() => {
              if (
                notificationsQuery.hasNextPage &&
                !notificationsQuery.isFetchingNextPage
              ) {
                void notificationsQuery.fetchNextPage();
              }
            }}
            onEndReachedThreshold={0.4}
            ListFooterComponent={
              notificationsQuery.isFetchingNextPage ? (
                <ConversationListSkeleton compact count={2} />
              ) : null
            }
          />
        )}
      </View>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09080e' },
  screen: { flex: 1, backgroundColor: '#09080e' },
  headerActions: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  headerButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderColor: 'rgba(255,255,255,0.15)',
    borderRadius: 18,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
    marginBottom: 2,
    marginHorizontal: 16,
    marginTop: 10,
  },
  scrollContent: { paddingHorizontal: 14, paddingBottom: 18 },
  sectionTitle: {
    color: '#c6b4cf',
    fontSize: 14,
    fontWeight: '800',
    paddingBottom: 6,
    paddingTop: 10,
  },
  emptyContent: { flexGrow: 1 },
  notificationCard: {
    alignItems: 'center',
    borderRadius: 15,
    flexDirection: 'row',
    marginBottom: 4,
    minHeight: 68,
    paddingHorizontal: 7,
    paddingVertical: 6,
  },
  readCard: {
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderColor: 'rgba(255,255,255,0.13)',
    borderWidth: 1,
  },
  unreadCard: {
    backgroundColor: 'rgba(255,255,255,0.045)',
    borderColor: 'rgba(205,189,255,0.26)',
    borderWidth: 1,
  },
  cardMain: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    minWidth: 0,
  },
  avatarWrap: { height: 44, marginRight: 8, width: 44 },
  avatar: {
    backgroundColor: '#302b37',
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: 22,
    borderWidth: 1,
    height: 44,
    width: 44,
  },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  activityBadge: {
    alignItems: 'center',
    backgroundColor: '#7b4dff',
    borderColor: '#09080e',
    borderRadius: 9,
    borderWidth: 2,
    bottom: -1,
    height: 18,
    justifyContent: 'center',
    position: 'absolute',
    right: -2,
    width: 18,
  },
  textContainer: { flex: 1, minWidth: 0 },
  notifText: { color: '#f7f4fa', fontSize: 13, lineHeight: 17 },
  actorName: { color: '#fff', fontWeight: '900' },
  timeText: { color: '#aaa3b2', fontSize: 11, marginTop: 3 },
  postThumbnail: {
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: 8,
    borderWidth: 1,
    height: 44,
    marginLeft: 6,
    width: 44,
  },
  followBackButton: {
    alignItems: 'center',
    borderColor: '#7b4dff',
    borderRadius: 16,
    borderWidth: 1.5,
    justifyContent: 'center',
    marginLeft: 8,
    minHeight: 30,
    paddingHorizontal: 8,
  },
  followBackText: { color: '#cdbdff', fontSize: 10, fontWeight: '800' },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  stateText: { color: '#948ea1', textAlign: 'center' },
  emptyArt: {
    alignItems: 'center',
    height: 98,
    justifyContent: 'center',
    marginBottom: 8,
    width: 112,
  },
  emptyPulse: {
    backgroundColor: 'rgba(123,77,255,0.32)',
    borderRadius: 42,
    height: 84,
    position: 'absolute',
    width: 84,
  },
  emptyIconCircle: {
    alignItems: 'center',
    backgroundColor: '#7b4dff',
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: 34,
    borderWidth: 1,
    elevation: 10,
    height: 68,
    justifyContent: 'center',
    shadowColor: '#7b4dff',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    width: 68,
  },
  emptyDot: {
    backgroundColor: '#fff',
    borderColor: '#7b4dff',
    borderRadius: 5,
    borderWidth: 2,
    height: 10,
    position: 'absolute',
    right: 9,
    top: 8,
    width: 10,
  },
  emptyBubble: {
    alignItems: 'center',
    backgroundColor: '#a43bff',
    borderColor: '#09080e',
    borderRadius: 12,
    borderWidth: 3,
    bottom: 3,
    height: 28,
    justifyContent: 'center',
    position: 'absolute',
    right: 9,
    width: 28,
  },
  emptyTitle: {
    color: '#f8f5fa',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: -4,
    textAlign: 'center',
  },
  retry: { color: '#cdbdff', fontWeight: '700', padding: 8 },
});
