import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  Pressable,
  Share,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';

import { Text } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Video from 'react-native-video';
import { RaveXAlert } from '$components/RaveXAlert';
import { ME, useProfile, useProfileGrid } from '$api/profile/hooks';
import type { MainStackParamList } from '../../../navigation/types';
import {
  useDeletePost,
  usePost,
  useTogglePostLike,
  useTogglePostSave,
} from '$api/social/hooks';
import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { CommentsSheet } from '../../../components/feed/CommentsSheet';
import { PostOptionsSheet } from '../../../components/feed/PostOptionsSheet';
import { useSessionStore } from '$zustand/session';

type ProfilePostsRoute = RouteProp<MainStackParamList, 'ProfilePosts'>;

const relativeDate = (value: string) => {
  const date = new Date(value);
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - date.getTime()) / 60_000),
  );
  if (minutes < 60) return `${minutes}m`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h`;
  if (minutes < 10080) return `${Math.floor(minutes / 1440)}d`;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

export const ProfilePostsScreen = () => {
  const { params } = useRoute<ProfilePostsRoute>();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const grid = useProfileGrid(params.userId, params.tab);
  const items = useMemo(() => {
    const allItems = grid.data?.pages.flatMap(page => page.items) ?? [];
    const initialIndex = allItems.findIndex(
      item => item.id === params.initialPostId,
    );
    return initialIndex < 0 ? allItems : allItems.slice(initialIndex);
  }, [grid.data?.pages, params.initialPostId]);

  return (
    <ScreenWrapper style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Back to profile"
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={styles.headerButton}
        >
          <Icon color="#f5f5f7" name="arrow-left" size={25} />
        </Pressable>
        <Text style={styles.headerTitle}>Posts</Text>
        <View style={styles.headerButton} />
      </View>
      {grid.isPending && !items.length ? (
        <View style={styles.state}>
          <ActivityIndicator color="#cdbdff" />
        </View>
      ) : grid.isError && !items.length ? (
        <View style={styles.state}>
          <Icon color="#8c8c98" name="wifi-off" size={32} />
          <Text style={styles.stateText}>Couldn’t load posts</Text>
          <Pressable onPress={() => void grid.refetch()}>
            <Text style={styles.retry}>Try again</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <ProfilePost postId={item.id} />}
          showsVerticalScrollIndicator={false}
          onEndReached={() => {
            if (grid.hasNextPage && !grid.isFetchingNextPage)
              void grid.fetchNextPage();
          }}
          onEndReachedThreshold={0.6}
          ListEmptyComponent={
            <View style={styles.state}>
              <Text style={styles.stateText}>No posts to show</Text>
            </View>
          }
          ListFooterComponent={
            grid.isFetchingNextPage ? (
              <ActivityIndicator color="#cdbdff" style={styles.footer} />
            ) : null
          }
        />
      )}
    </ScreenWrapper>
  );
};

const ProfilePost = ({ postId }: { postId: string }) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { width } = useWindowDimensions();
  const { data: post, isPending, isError, refetch } = usePost(postId);
  const deletePost = useDeletePost();
  const toggleLike = useTogglePostLike();
  const toggleSave = useTogglePostSave();
  const currentUserId = useSessionStore(state => state.session?.userId);
  const { data: currentProfile } = useProfile(ME);
  const [liked, setLiked] = useState(Boolean(post?.liked));
  const [likeCount, setLikeCount] = useState(post?.like_count ?? 0);
  const [saved, setSaved] = useState(Boolean(post?.saved));
  const [mediaIndex, setMediaIndex] = useState(0);
  const [commentsVisible, setCommentsVisible] = useState(false);
  const [optionsVisible, setOptionsVisible] = useState(false);
  const media = post?.media ?? [];
  const authorName =
    post?.author?.display_name || post?.author?.handle || 'RaveX user';
  const isOwnPost =
    post?.author?.id === currentUserId ||
    Boolean(
      post?.author?.handle &&
      currentProfile?.handle &&
      post.author.handle.toLowerCase() === currentProfile.handle.toLowerCase(),
    );

  useEffect(() => {
    setLiked(Boolean(post?.liked));
    setLikeCount(post?.like_count ?? 0);
    setSaved(Boolean(post?.saved));
    setMediaIndex(0);
  }, [post?.id, post?.liked, post?.like_count, post?.saved]);

  if (isPending) return <PostSkeleton />;
  if (isError || !post) {
    return (
      <View style={styles.postError}>
        <Text style={styles.stateText}>Couldn’t load this post</Text>
        <Pressable onPress={() => void refetch()}>
          <Text style={styles.retry}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  const handleLike = () => {
    if (toggleLike.isPending) return;
    const previous = liked;
    const count = likeCount;
    setLiked(!previous);
    setLikeCount(Math.max(0, count + (previous ? -1 : 1)));
    toggleLike.mutate(
      { id: post.id, liked: previous },
      {
        onError: error => {
          setLiked(previous);
          setLikeCount(count);
          RaveXAlert.alert('Couldn’t update like', error.message);
        },
      },
    );
  };

  const handleSave = () => {
    if (toggleSave.isPending) return;
    const previous = saved;
    setSaved(!previous);
    toggleSave.mutate(
      { id: post.id, saved: previous },
      {
        onError: error => {
          setSaved(previous);
          RaveXAlert.alert('Couldn’t update saved posts', error.message);
        },
      },
    );
  };

  const sharePost = async () => {
    try {
      await Share.share(
        {
          title: 'RaveX post',
          message: [post.body?.trim(), `${authorName} on RaveX`]
            .filter(Boolean)
            .join('\n\n'),
        },
        Platform.OS === 'ios' ? { tintColor: '#cdbdff' } : undefined,
      );
    } catch (error) {
      RaveXAlert.alert(
        'Couldn’t share post',
        error instanceof Error ? error.message : 'Please try again.',
      );
    }
  };

  const confirmDelete = () =>
    RaveXAlert.alert('Delete post?', 'This post will be removed from RaveX.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete Post',
        style: 'destructive',
        onPress: () =>
          deletePost.mutate(post.id, {
            onSuccess: () => navigation.goBack(),
            onError: error =>
              RaveXAlert.alert('Couldn’t delete post', error.message),
          }),
      },
    ]);

  return (
    <View style={styles.post}>
      <View style={styles.authorRow}>
        {post.author?.avatar ? (
          <Image source={{ uri: post.author.avatar }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback]}>
            <Icon color="#cdbdff" name="account" size={21} />
          </View>
        )}
        <View style={styles.authorCopy}>
          <Text numberOfLines={1} style={styles.authorName}>
            {authorName}
          </Text>
          <Text numberOfLines={1} style={styles.authorSubtitle}>
            {post.author?.handle ? `@${post.author.handle} · ` : ''}
            {relativeDate(post.created_at)}
          </Text>
        </View>
        <Pressable
          accessibilityLabel="Post options"
          accessibilityRole="button"
          onPress={() => setOptionsVisible(true)}
          style={styles.moreButton}
        >
          <Icon color="#f5f5f7" name="dots-horizontal" size={24} />
        </Pressable>
      </View>

      {media.length ? (
        <View>
          <FlatList
            data={media}
            horizontal
            pagingEnabled
            decelerationRate="fast"
            nestedScrollEnabled
            getItemLayout={(_, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
            initialNumToRender={1}
            maxToRenderPerBatch={2}
            windowSize={3}
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item, index) => `${item.url}-${index}`}
            onMomentumScrollEnd={event =>
              setMediaIndex(
                Math.round(event.nativeEvent.contentOffset.x / width),
              )
            }
            renderItem={({ item }) => (
              <View style={[styles.mediaFrame, { width }]}>
                {item.kind === 'video' ? (
                  <Video
                    controls
                    paused
                    resizeMode="cover"
                    source={{ uri: item.url }}
                    style={styles.media}
                  />
                ) : (
                  <Image
                    resizeMode="cover"
                    source={{ uri: item.url }}
                    style={styles.media}
                  />
                )}
              </View>
            )}
          />
          {media.length > 1 ? (
            <View style={styles.mediaCount}>
              <Text style={styles.mediaCountText}>
                {mediaIndex + 1}/{media.length}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.actionsRow}>
        <Pressable
          accessibilityLabel={`${liked ? 'Unlike' : 'Like'} post`}
          onPress={handleLike}
          style={styles.action}
        >
          <Icon
            color={liked ? '#ff5d9e' : '#f5f5f7'}
            name={liked ? 'heart' : 'heart-outline'}
            size={29}
          />
          <Text style={styles.actionCount}>{likeCount}</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="View comments"
          onPress={() => setCommentsVisible(true)}
          style={styles.action}
        >
          <Icon color="#f5f5f7" name="comment-outline" size={28} />
          <Text style={styles.actionCount}>{post.comment_count ?? 0}</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Share post"
          onPress={() => void sharePost()}
          style={styles.action}
        >
          <Icon color="#f5f5f7" name="send-outline" size={27} />
        </Pressable>
        <View style={styles.actionSpacer} />
        <Pressable
          accessibilityLabel={saved ? 'Remove saved post' : 'Save post'}
          onPress={handleSave}
          style={styles.action}
        >
          <Icon
            color="#f5f5f7"
            name={saved ? 'bookmark' : 'bookmark-outline'}
            size={27}
          />
        </Pressable>
      </View>
      <View style={styles.captionBlock}>
        <Text style={styles.likeSummary}>
          {likeCount.toLocaleString()} {likeCount === 1 ? 'like' : 'likes'}
        </Text>
        {post.body ? (
          <Text style={styles.caption}>
            <Text style={styles.captionAuthor}>{authorName} </Text>
            {post.body}
          </Text>
        ) : null}
        <Text style={styles.postDate}>
          {new Date(post.created_at).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
          })}
        </Text>
      </View>
      <CommentsSheet
        initialCount={post.comment_count ?? 0}
        onDismiss={() => setCommentsVisible(false)}
        postId={post.id}
        visible={commentsVisible}
      />
      <PostOptionsSheet
        visible={optionsVisible}
        mode={isOwnPost ? 'delete' : 'report'}
        onDismiss={() => setOptionsVisible(false)}
        onDelete={confirmDelete}
        onReport={() =>
          navigation.navigate('SafetyReport', {
            relatedType: 'post',
            relatedId: post.id,
            source: 'post',
          })
        }
      />
    </View>
  );
};

const PostSkeleton = () => (
  <View style={styles.skeleton}>
    <View style={styles.skeletonAuthor}>
      <View style={styles.skeletonAvatar} />
      <View style={styles.skeletonLine} />
    </View>
    <View style={styles.skeletonMedia} />
  </View>
);

const styles = StyleSheet.create({
  screen: { backgroundColor: '#08090d', flex: 1 },
  header: {
    alignItems: 'center',
    backgroundColor: '#08090d',
    flexDirection: 'row',
    minHeight: 56,
    paddingHorizontal: 14,
  },
  headerButton: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  headerTitle: {
    color: '#fcf6ff',
    flex: 1,
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'center',
  },
  post: { borderBottomColor: 'rgba(255,255,255,0.08)', borderBottomWidth: 1 },
  authorRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    minHeight: 70,
    paddingHorizontal: 16,
  },
  avatar: { borderRadius: 23, height: 46, width: 46 },
  avatarFallback: {
    alignItems: 'center',
    backgroundColor: '#24232b',
    justifyContent: 'center',
  },
  authorCopy: { flex: 1, minWidth: 0 },
  authorName: { color: '#f5f5f7', fontSize: 15, fontWeight: '700' },
  authorSubtitle: { color: '#a5a5b5', fontSize: 13, marginTop: 3 },
  moreButton: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 38,
  },
  mediaFrame: { aspectRatio: 0.8, backgroundColor: '#111116' },
  media: { height: '100%', width: '100%' },
  mediaCount: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 6,
    position: 'absolute',
    right: 14,
    top: 14,
  },
  mediaCountText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  actionsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 56,
    paddingHorizontal: 14,
  },
  action: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
    marginRight: 17,
  },
  actionCount: { color: '#f5f5f7', fontSize: 14, fontWeight: '600' },
  actionSpacer: { flex: 1 },
  captionBlock: { paddingBottom: 14, paddingHorizontal: 16 },
  likeSummary: {
    color: '#f5f5f7',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 7,
  },
  caption: { color: '#f5f5f7', fontSize: 14, lineHeight: 20 },
  captionAuthor: { fontWeight: '700' },
  postDate: { color: '#858590', fontSize: 12, marginTop: 9 },
  state: {
    alignItems: 'center',
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    padding: 24,
  },
  stateText: { color: '#aaa3b2', fontSize: 14, textAlign: 'center' },
  retry: { color: '#cdbdff', fontWeight: '700', padding: 8 },
  footer: { padding: 20 },
  postError: { alignItems: 'center', gap: 6, padding: 28 },
  skeleton: { paddingBottom: 10 },
  skeletonAuthor: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    height: 70,
    paddingHorizontal: 16,
  },
  skeletonAvatar: {
    backgroundColor: '#24232b',
    borderRadius: 23,
    height: 46,
    width: 46,
  },
  skeletonLine: {
    backgroundColor: '#24232b',
    borderRadius: 6,
    height: 14,
    width: '45%',
  },
  skeletonMedia: { aspectRatio: 0.8, backgroundColor: '#17171d' },
});
