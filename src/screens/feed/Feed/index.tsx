import React, {
  useState,
  useRef,
  useMemo,
  useCallback,
  useEffect,
} from 'react';
import {
  FlatList,
  Image,
  ListRenderItem,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
  Animated,
  Platform,
  Easing,
  useWindowDimensions,
  type ViewToken,
} from 'react-native';

import { Text } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import Video from 'react-native-video';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import {
  useIsFocused,
  useNavigation,
  useScrollToTop,
} from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type {
  BottomTabParamList,
  MainStackParamList,
} from '../../../navigation/types';

import { track } from '$analytics';
import { ApiError } from '$api';
import {
  useFeed,
  useDeletePost,
  useTogglePostLike,
  useTogglePostSave,
} from '$api/social/hooks';
import { Post } from '$api/social';
import { AppHeader } from '../../../components/AppHeader';
import { NeonButton } from '../../../components/NeonButton';
import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { StateScreen } from '../../../components/StateScreen';
import {
  SidewaysScroller,
  SwipeContainer,
} from '../../../components/SwipeContainer';
import { useStaggeredEntrance } from '../../../hooks/useStaggeredEntrance';
import { useScrollHeader } from '../../../hooks/useScrollHeader';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import { RaveXAlert } from '$components/RaveXAlert';
import { CommentsSheet } from '$components/feed/CommentsSheet';
import { PostOptionsSheet } from '$components/feed/PostOptionsSheet';
import { ME, useProfile } from '$api/profile/hooks';
import { useAppStore } from '$zustand/app';
import { useSessionStore } from '$zustand/session';

const timeAgo = (iso: string) => {
  const seconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 1000),
  );
  if (seconds < 60) return 'JUST NOW';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}M AGO`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}H AGO`;
  const days = Math.floor(hours / 24);
  return `${days}D AGO`;
};

const feedViewabilityConfig = { itemVisiblePercentThreshold: 50 };
const feedHeaderHeight = 62;
const feedHeaderTopInset = feedHeaderHeight + 14;
const PostCaption = ({ body }: { body: string }) => {
  const [expanded, setExpanded] = useState(false);
  const [canExpand, setCanExpand] = useState(false);

  return (
    <View style={styles.captionContainer}>
      <Text numberOfLines={expanded ? undefined : 3} style={styles.caption}>
        {body}
      </Text>
      <Text
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        onTextLayout={event => {
          setCanExpand(event.nativeEvent.lines.length > 3);
        }}
        pointerEvents="none"
        style={[styles.caption, styles.captionMeasure]}
      >
        {body}
      </Text>
      {canExpand ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={expanded ? 'See less' : 'See more'}
          onPress={() => setExpanded(value => !value)}
          style={styles.captionExpandButton}
        >
          <Text style={styles.captionExpandText}>
            {expanded ? 'See less' : 'See more'}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
};

const PostCard = React.memo(function PostCard({
  item,
  entranceAnim,
  isVisible,
}: {
  item: Post;
  entranceAnim: Animated.Value;
  isVisible: boolean;
}) {
  const toggleLike = useTogglePostLike();
  const toggleSave = useTogglePostSave();
  const deletePost = useDeletePost();
  const currentUserId = useSessionStore(state => state.session?.userId);
  const { data: currentProfile } = useProfile(ME);
  const [liked, setLiked] = useState(Boolean(item.liked));
  const [saved, setSaved] = useState(Boolean(item.saved));
  const [likeCount, setLikeCount] = useState(item.like_count ?? 0);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [mediaWidth, setMediaWidth] = useState(0);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [commentsVisible, setCommentsVisible] = useState(false);
  const [optionsVisible, setOptionsVisible] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const showGrowl = useAppStore(state => state.showGrowl);
  const likeScale = useRef(new Animated.Value(1)).current;
  const likeGlow = useRef(new Animated.Value(0)).current;
  const lastMediaTap = useRef(0);
  const mediaHeartScale = useRef(new Animated.Value(0.4)).current;
  const mediaHeartOpacity = useRef(new Animated.Value(0)).current;
  const reducedMotion = useReducedMotion();

  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const mediaItems = item.media ?? [];
  const isPlaying = isVisible && !isUserPaused;
  const author = item.author;
  const isOwnPost =
    author?.id === currentUserId ||
    Boolean(
      author?.handle &&
      currentProfile?.handle &&
      author.handle.toLowerCase() === currentProfile.handle.toLowerCase(),
    );
  const openPostOptions = () => setOptionsVisible(true);

  const confirmDelete = () =>
    RaveXAlert.alert('Delete post?', 'This post will be removed from RaveX.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete Post',
        style: 'destructive',
        onPress: () =>
          deletePost.mutate(item.id, {
            onSuccess: () => showGrowl('Post deleted.', 'success'),
            onError: error =>
              showGrowl(
                error instanceof Error
                  ? error.message
                  : 'Could not delete post.',
                'error',
              ),
          }),
      },
    ]);

  useEffect(() => {
    if (!isVisible) setIsUserPaused(false);
  }, [isVisible]);

  const handleShare = () => {
    if (isSharing) return;
    setIsSharing(true);
    track('Post Share Started', { post_id: item.id, destination: 'chat' });
    navigation.navigate('NewMessage', {
      sharePost: {
        postId: item.id,
        authorName: author?.display_name || 'a RaveX user',
        authorHandle: author?.handle,
        caption: item.body?.trim() || undefined,
      },
    });
    setIsSharing(false);
  };

  const handleLike = () => {
    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikeCount(count => count + (wasLiked ? -1 : 1));
    toggleLike.mutate({ id: item.id, liked: wasLiked });

    if (!wasLiked && !reducedMotion) {
      Animated.sequence([
        Animated.parallel([
          Animated.timing(likeScale, {
            toValue: 1.4,
            duration: 125,
            useNativeDriver: true,
          }),
          Animated.timing(likeGlow, {
            toValue: 1,
            duration: 125,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(likeScale, {
            toValue: 1,
            duration: 125,
            useNativeDriver: true,
          }),
          Animated.timing(likeGlow, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }
  };

  const handleMediaTap = () => {
    const now = Date.now();
    const isDoubleTap = now - lastMediaTap.current < 300;
    lastMediaTap.current = isDoubleTap ? 0 : now;

    if (!isDoubleTap) return;

    if (!liked) handleLike();
    if (reducedMotion) return;

    mediaHeartScale.setValue(0.4);
    mediaHeartOpacity.setValue(1);
    Animated.sequence([
      Animated.spring(mediaHeartScale, {
        toValue: 1.15,
        friction: 4,
        useNativeDriver: true,
      }),
      Animated.spring(mediaHeartScale, {
        toValue: 1,
        friction: 5,
        useNativeDriver: true,
      }),
      Animated.delay(250),
      Animated.timing(mediaHeartOpacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleSave = () => {
    const wasSaved = saved;
    setSaved(!wasSaved);
    toggleSave.mutate(
      { id: item.id, saved: wasSaved },
      {
        onError: error => {
          setSaved(wasSaved);
          showGrowl(
            error instanceof Error ? error.message : 'Could not save post.',
            'error',
          );
        },
      },
    );
  };

  const translateY = entranceAnim
    ? entranceAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [32, 0],
        extrapolate: 'clamp',
      })
    : 0;

  const actionsRow = (
    <View style={styles.actionsRow}>
      <View style={styles.actionsLeft}>
        <Pressable onPress={handleLike} style={styles.actionBtn}>
          <Animated.View style={[{ transform: [{ scale: likeScale }] }]}>
            <Icon
              name={liked ? 'heart' : 'heart-outline'}
              color={liked ? '#ffafd3' : '#f5f5f7'}
              size={20}
            />
            <Animated.View
              style={[StyleSheet.absoluteFill, { opacity: likeGlow }]}
            >
              <Icon name="heart" color="#ffafd3" size={20} />
            </Animated.View>
          </Animated.View>
          <Text style={[styles.actionText, liked && styles.actionTextLiked]}>
            {formatCount(likeCount)}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open comments, ${item.comment_count ?? 0} comments`}
          onPress={() => setCommentsVisible(true)}
          style={styles.actionBtn}
        >
          <Icon name="comment-outline" color="#f5f5f7" size={20} />
          <Text style={styles.actionText}>
            {formatCount(item.comment_count ?? 0)}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Share post"
          accessibilityState={{ disabled: isSharing }}
          disabled={isSharing}
          onPress={() => {
            void handleShare();
          }}
          style={styles.actionBtn}
        >
          <Icon
            name="send-outline"
            color="#f5f5f7"
            size={20}
            style={{ transform: [{ rotate: '-45deg' }, { translateY: -2 }] }}
          />
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={saved ? 'Remove saved post' : 'Save post'}
        disabled={toggleSave.isPending}
        onPress={handleSave}
        style={styles.actionBtn}
      >
        <Icon
          name={saved ? 'bookmark' : 'bookmark-outline'}
          color={saved ? '#ffafd3' : '#f5f5f7'}
          size={20}
        />
      </Pressable>
    </View>
  );

  return (
    <Animated.View
      style={{ opacity: entranceAnim ?? 1, transform: [{ translateY }] }}
    >
      <View style={styles.cardWrapper}>
        <LinearGradient
          colors={[
            'rgba(205,189,255,0.35)',
            'transparent',
            'transparent',
            'rgba(60,215,255,0.25)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.cardInner}>
          <View style={styles.authorHeader}>
            <Pressable
              accessibilityLabel={
                author
                  ? `Open ${author.display_name || author.handle}'s profile`
                  : undefined
              }
              disabled={!author}
              onPress={() =>
                author &&
                navigation.navigate('UserProfile', {
                  handle: author.handle,
                  userId: author.id,
                })
              }
              style={styles.authorRow}
            >
              {author?.avatar ? (
                <Image source={{ uri: author.avatar }} style={styles.avatar} />
              ) : (
                <LinearGradient
                  colors={['#3cd7ff', '#cdbdff']}
                  style={styles.avatar}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              )}
              <View style={styles.authorMeta}>
                <Text style={styles.authorName} numberOfLines={1}>
                  {author?.display_name || author?.handle || 'Unknown'}
                </Text>
                <Text style={styles.authorSub}>
                  {author?.handle ? `@${author.handle} // ` : ''}
                  {timeAgo(item.created_at)}
                </Text>
              </View>
            </Pressable>
            <Pressable
              accessibilityLabel="Post options"
              accessibilityRole="button"
              onPress={openPostOptions}
              style={styles.postOptionsButton}
            >
              <Icon color="#f5f5f7" name="dots-vertical" size={22} />
            </Pressable>
          </View>

          {mediaItems.length > 0 && (
            <SidewaysScroller
              style={styles.media}
              onLayout={event => setMediaWidth(event.nativeEvent.layout.width)}
            >
              {mediaWidth > 0 && (
                <FlatList
                  data={mediaItems}
                  horizontal
                  keyExtractor={(entry, index) => `${entry.url}-${index}`}
                  pagingEnabled
                  decelerationRate="fast"
                  nestedScrollEnabled
                  getItemLayout={(_, index) => ({
                    length: mediaWidth,
                    offset: mediaWidth * index,
                    index,
                  })}
                  initialNumToRender={1}
                  maxToRenderPerBatch={2}
                  windowSize={3}
                  showsHorizontalScrollIndicator={false}
                  style={StyleSheet.absoluteFill}
                  onMomentumScrollEnd={event => {
                    const nextIndex = Math.round(
                      event.nativeEvent.contentOffset.x / mediaWidth,
                    );
                    setActiveMediaIndex(nextIndex);
                    setIsUserPaused(false);
                    lastMediaTap.current = 0;
                  }}
                  renderItem={({ item: currentMedia, index }) => (
                    <View style={[styles.carouselPage, { width: mediaWidth }]}>
                      {currentMedia.kind === 'video' ? (
                        <Video
                          source={{ uri: currentMedia.url }}
                          style={styles.mediaElement}
                          resizeMode="cover"
                          paused={!isPlaying || index !== activeMediaIndex}
                          ignoreSilentSwitch="ignore"
                          repeat
                          muted={isMuted}
                        />
                      ) : (
                        <Image
                          source={{ uri: currentMedia.url }}
                          style={styles.mediaElement}
                        />
                      )}
                      <Pressable
                        accessibilityLabel={
                          currentMedia.kind === 'video'
                            ? isPlaying && index === activeMediaIndex
                              ? 'Pause video'
                              : 'Play video'
                            : 'Like post by double tapping image'
                        }
                        style={styles.mediaTapTarget}
                        onPress={() => {
                          handleMediaTap();
                          if (currentMedia.kind === 'video') {
                            setIsUserPaused(
                              isPlaying && index === activeMediaIndex,
                            );
                          }
                        }}
                      >
                        {currentMedia.kind === 'video' &&
                        !(isPlaying && index === activeMediaIndex) ? (
                          <View style={styles.playCircle}>
                            <Icon name="play" color="#fff" size={24} />
                          </View>
                        ) : null}
                      </Pressable>
                      {currentMedia.kind === 'video' &&
                      index === activeMediaIndex ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={
                            isMuted ? 'Unmute video' : 'Mute video'
                          }
                          onPress={() => setIsMuted(muted => !muted)}
                          style={styles.muteButton}
                        >
                          <Icon
                            color="#fff"
                            name={isMuted ? 'volume-off' : 'volume-high'}
                            size={20}
                          />
                        </Pressable>
                      ) : null}
                    </View>
                  )}
                />
              )}
              <View style={styles.scanlines} pointerEvents="none" />
              <View style={styles.gradientOverlay} pointerEvents="none" />
              {mediaItems.length > 1 ? (
                <View style={styles.mediaCounter} pointerEvents="none">
                  <Text style={styles.mediaCounterText}>
                    {activeMediaIndex + 1} / {mediaItems.length}
                  </Text>
                </View>
              ) : null}
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.mediaHeart,
                  {
                    opacity: mediaHeartOpacity,
                    transform: [{ scale: mediaHeartScale }],
                  },
                ]}
              >
                <Icon name="heart" color="#ffafd3" size={88} />
              </Animated.View>
            </SidewaysScroller>
          )}

          {mediaItems.length > 0 ? actionsRow : null}
          {item.body ? <PostCaption body={item.body} /> : null}
          {mediaItems.length === 0 ? actionsRow : null}
        </View>
      </View>
      {commentsVisible ? (
        <CommentsSheet
          postId={item.id}
          visible
          initialCount={item.comment_count ?? 0}
          onDismiss={() => setCommentsVisible(false)}
        />
      ) : null}
      <PostOptionsSheet
        visible={optionsVisible}
        mode={isOwnPost ? 'delete' : 'report'}
        onDismiss={() => setOptionsVisible(false)}
        onDelete={confirmDelete}
        onReport={() =>
          navigation.navigate('SafetyReport', {
            relatedType: 'post',
            relatedId: item.id,
            source: 'post',
          })
        }
      />
    </Animated.View>
  );
});

const formatCount = (n: number) => {
  return n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : String(n);
};

export const FeedScreen = () => {
  const isFocused = useIsFocused();
  const navigation =
    useNavigation<BottomTabNavigationProp<BottomTabParamList>>();
  const listRef = useRef<FlatList<Post>>(null);
  useScrollToTop(listRef);
  const [activeVideoPostId, setActiveVideoPostId] = useState<string | null>(
    null,
  );
  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      const nextVideo = [...viewableItems]
        .filter(token => token.isViewable)
        .find(token =>
          (token.item as Post).media?.some(media => media.kind === 'video'),
        );
      setActiveVideoPostId(nextVideo ? (nextVideo.item as Post).id : null);
    },
  ).current;
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useFeed();
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch().finally(() => setRefreshing(false));
  }, [refetch]);

  useEffect(
    () =>
      navigation.addListener('tabPress', () => {
        if (isFocused) void refetch();
      }),
    [isFocused, navigation, refetch],
  );

  const posts = useMemo(
    () => data?.pages.flatMap(page => page.items) ?? [],
    [data],
  );

  const staggeredAnims = useStaggeredEntrance(
    posts.length > 20 ? 20 : posts.length,
    60,
  );
  const { onScroll, animatedStyle } = useScrollHeader(feedHeaderTopInset);

  const renderPost: ListRenderItem<Post> = ({ item, index }) => {
    // PostCard is memoized; only the cards whose video state flips re-render.
    // We only have 20 entrance animations, so reuse the last one for subsequent items
    const animIndex = Math.min(index, staggeredAnims.length - 1);
    return (
      <PostCard
        item={item}
        entranceAnim={staggeredAnims[animIndex]}
        isVisible={isFocused && activeVideoPostId === item.id}
      />
    );
  };

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) {
    return (
      <SwipeContainer>
        <ScreenWrapper style={styles.container}>
          <AppHeader
            title="RaveX"
            showAvatar={false}
            showSearch={false}
            animatedStyle={animatedStyle}
          />
          <FeedSkeleton />
        </ScreenWrapper>
      </SwipeContainer>
    );
  }

  if (isError) {
    return (
      <SwipeContainer>
        <ScreenWrapper style={styles.container}>
          <AppHeader
            title="RaveX"
            showAvatar={false}
            showSearch={false}
            animatedStyle={animatedStyle}
          />
          <StateScreen
            iconName="wifi-off"
            title="Signal Lost."
            copy={
              error instanceof ApiError
                ? error.message
                : 'Could not reach the network. Try again.'
            }
            action="Retry"
            onAction={() => refetch()}
          />
        </ScreenWrapper>
      </SwipeContainer>
    );
  }

  if (posts.length === 0) {
    return (
      <SwipeContainer>
        <ScreenWrapper style={styles.container}>
          <AppHeader
            showAvatar={false}
            showSearch={false}
            animatedStyle={animatedStyle}
          />
          <View style={styles.empty}>
            <View style={styles.emptyIconShell}>
              <Icon name="tune-vertical-variant" color="#cdbdff" size={70} />
            </View>
            <Text variant="headlineLarge" style={styles.emptyTitle}>
              Your grid is silent.
            </Text>
            <Text variant="bodyLarge" style={styles.emptyCopy}>
              Follow artists and tribes to start receiving signals from the
              underground.
            </Text>
            <NeonButton onPress={() => refetch()}>Refresh</NeonButton>
          </View>
        </ScreenWrapper>
      </SwipeContainer>
    );
  }

  return (
    <SwipeContainer>
      <ScreenWrapper style={styles.container}>
        <AppHeader
          title="RaveX"
          showAvatar={false}
          showSearch={false}
          animatedStyle={animatedStyle}
          overlay
        />
        <Animated.FlatList
          ref={listRef}
          data={posts}
          keyExtractor={item => item.id}
          onScroll={onScroll}
          scrollEventThrottle={16}
          contentContainerStyle={styles.list}
          renderItem={renderPost}
          viewabilityConfig={feedViewabilityConfig}
          onViewableItemsChanged={onViewableItemsChanged}
          showsVerticalScrollIndicator={false}
          initialNumToRender={5}
          maxToRenderPerBatch={10}
          windowSize={10}
          onEndReachedThreshold={0.5}
          onEndReached={handleEndReached}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#cdbdff"
              colors={['#cdbdff']}
              progressBackgroundColor="#1C1B1B"
            />
          }
        />
      </ScreenWrapper>
    </SwipeContainer>
  );
};

function FeedSkeleton() {
  const reducedMotion = useReducedMotion();
  const { width } = useWindowDimensions();
  const shimmer = useRef(new Animated.Value(-width)).current;

  React.useEffect(() => {
    if (reducedMotion) {
      shimmer.stopAnimation();
      shimmer.setValue(0);
      return;
    }

    shimmer.setValue(-width);
    const animation = Animated.loop(
      Animated.timing(shimmer, {
        toValue: width,
        duration: 1250,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    animation.start();
    return () => animation.stop();
  }, [reducedMotion, shimmer, width]);

  return (
    <View
      accessibilityLabel="Loading feed posts"
      accessibilityRole="progressbar"
      style={styles.skeletonList}
    >
      {[0, 1].map(card => (
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          key={card}
          style={styles.skeletonCard}
        >
          <View style={styles.skeletonAuthorRow}>
            <View style={styles.skeletonAvatar} />
            <View style={styles.skeletonAuthorCopy}>
              <View style={styles.skeletonName} />
              <View style={styles.skeletonHandle} />
            </View>
          </View>
          <View style={styles.skeletonMedia} />
          <View style={styles.skeletonActions}>
            <View style={styles.skeletonAction} />
            <View style={styles.skeletonAction} />
            <View style={styles.skeletonAction} />
          </View>
          <View style={styles.skeletonCaption} />
          <View style={styles.skeletonCaptionShort} />
          {!reducedMotion ? (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.skeletonShimmer,
                { transform: [{ translateX: shimmer }] },
              ]}
            >
              <LinearGradient
                colors={[
                  'rgba(205,189,255,0)',
                  'rgba(205,189,255,0.08)',
                  'rgba(205,189,255,0)',
                ]}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050505',
  },
  list: {
    padding: 14,
    paddingTop: feedHeaderTopInset,
    paddingBottom: 110,
  },
  skeletonList: {
    flex: 1,
    overflow: 'hidden',
    padding: 14,
  },
  skeletonCard: {
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderColor: 'rgba(255,255,255,0.09)',
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 22,
    overflow: 'hidden',
    padding: 12,
    position: 'relative',
  },
  skeletonShimmer: {
    bottom: 0,
    left: -110,
    position: 'absolute',
    top: 0,
    width: 110,
  },
  skeletonAuthorRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  skeletonAvatar: {
    backgroundColor: 'rgba(205,189,255,0.22)',
    borderRadius: 18,
    height: 36,
    width: 36,
  },
  skeletonAuthorCopy: {
    flex: 1,
    gap: 6,
  },
  skeletonName: {
    backgroundColor: 'rgba(205,189,255,0.2)',
    borderRadius: 4,
    height: 10,
    width: '42%',
  },
  skeletonHandle: {
    backgroundColor: 'rgba(205,189,255,0.12)',
    borderRadius: 4,
    height: 7,
    width: '28%',
  },
  skeletonMedia: {
    aspectRatio: 4 / 5,
    backgroundColor: 'rgba(205,189,255,0.1)',
    borderRadius: 12,
    width: '100%',
  },
  skeletonActions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 14,
  },
  skeletonAction: {
    backgroundColor: 'rgba(205,189,255,0.16)',
    borderRadius: 4,
    height: 10,
    width: 38,
  },
  skeletonCaption: {
    backgroundColor: 'rgba(205,189,255,0.14)',
    borderRadius: 4,
    height: 9,
    marginTop: 12,
    width: '82%',
  },
  skeletonCaptionShort: {
    backgroundColor: 'rgba(205,189,255,0.1)',
    borderRadius: 4,
    height: 9,
    marginTop: 7,
    width: '54%',
  },
  cardWrapper: {
    marginBottom: 22,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    overflow: 'hidden',
  },
  cardInner: {
    padding: 12,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  authorHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 12,
  },
  postOptionsButton: {
    alignItems: 'center',
    height: 36,
    justifyContent: 'center',
    marginLeft: 8,
    width: 36,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  authorMeta: {
    flex: 1,
  },
  authorName: {
    color: '#f5f5f7',
    fontFamily: Platform.OS === 'ios' ? 'Avenir Next' : 'sans-serif',
    fontSize: 13,
    fontWeight: '600',
  },
  authorSub: {
    color: '#cdbdff',
    opacity: 0.8,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 10,
    letterSpacing: 0.2,
    marginTop: 2,
  },
  media: {
    position: 'relative',
    width: '100%',
    aspectRatio: 4 / 5,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#111',
    borderColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
  },
  mediaElement: {
    width: '100%',
    height: '100%',
  },
  mediaTapTarget: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  carouselPage: {
    height: '100%',
    position: 'relative',
  },
  mediaCounter: {
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(5,5,5,0.6)',
    borderRadius: 12,
    margin: 10,
    paddingHorizontal: 9,
    paddingVertical: 4,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 15,
  },
  mediaCounterText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  muteButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(5,5,5,0.68)',
    borderColor: 'rgba(255,255,255,0.28)',
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    bottom: 10,
    height: 36,
    justifyContent: 'center',
    position: 'absolute',
    right: 10,
    width: 36,
    zIndex: 15,
  },
  mediaHeart: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 20,
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(5,5,5,0.2)',
  },
  scanlines: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.035)',
    opacity: 0.5,
  },
  playCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(5,5,5,0.5)',
    borderColor: 'rgba(60,215,255,0.5)',
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: 'rgba(60,215,255,0.7)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  actionsLeft: {
    flexDirection: 'row',
    gap: 16,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
  },
  actionText: {
    color: '#f5f5f7',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    fontWeight: '500',
  },
  actionTextLiked: { color: '#ffafd3' },
  caption: {
    marginTop: 3,
    fontSize: 13,
    color: '#a8a6b3',
    lineHeight: 19.5,
  },
  captionContainer: { position: 'relative' },
  captionMeasure: {
    left: 0,
    opacity: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  captionExpandButton: { alignSelf: 'flex-start', paddingVertical: 3 },
  captionExpandText: { color: '#cdbdff', fontSize: 12, fontWeight: '700' },
  empty: {
    flex: 1,
    justifyContent: 'center',
    padding: 32,
  },
  emptyIconShell: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: 'rgba(205,189,255,0.08)',
    borderRadius: 999,
    height: 124,
    justifyContent: 'center',
    marginBottom: 36,
    width: 124,
  },
  emptyTitle: {
    fontWeight: '900',
    textAlign: 'center',
    color: '#f5f5f7',
  },
  emptyCopy: {
    lineHeight: 30,
    marginBottom: 28,
    marginTop: 14,
    opacity: 0.7,
    textAlign: 'center',
    color: '#a8a6b3',
  },
});
