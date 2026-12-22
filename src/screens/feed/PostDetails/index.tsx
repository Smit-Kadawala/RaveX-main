import React, { useEffect, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  Share,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Video from 'react-native-video';
import {
  useDeletePost,
  usePost,
  useTogglePostLike,
  useTogglePostSave,
} from '$api/social/hooks';
import { RaveXAlert } from '$components/RaveXAlert';
import { useToggleFollow } from '$api/profile/hooks';
import type { Media } from '$api/social';
import type { MainStackParamList } from '../../../navigation/types';
import { ScreenWrapper } from '../../../components/ScreenWrapper';
import { CommentsSheet } from '../../../components/feed/CommentsSheet';
import { KeyboardAvoider } from '../../../components/KeyboardAvoider';
import { useSessionStore } from '$zustand/session';

type PostRoute = RouteProp<MainStackParamList, 'PostDetails'>;

const timeAgo = (value: string) => {
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - new Date(value).getTime()) / 60_000),
  );
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

export const PostDetailsScreen = () => {
  const route = useRoute<PostRoute>();
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const {
    data: post,
    isPending,
    isError,
    refetch,
  } = usePost(route.params.postId);
  const deletePost = useDeletePost();
  const toggleLike = useTogglePostLike();
  const toggleSave = useTogglePostSave();
  const toggleFollow = useToggleFollow();
  const currentUserId = useSessionStore(state => state.session?.userId);
  const { width: windowWidth } = useWindowDimensions();
  const [liked, setLiked] = useState(Boolean(post?.liked));
  const [likeCount, setLikeCount] = useState(post?.like_count ?? 0);
  const [saved, setSaved] = useState(Boolean(post?.saved));
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [mediaFrameWidth, setMediaFrameWidth] = useState(0);
  const [following, setFollowing] = useState(false);
  // The API can return `media: null` for posts without attachments.
  const media = post?.media ?? [];
  const textOnly = media.length === 0;
  const postBodyText = post?.body?.trim() ?? '';
  const titleMatch = textOnly
    ? postBodyText.match(/^\*([^*\n]+)\*\s*(?:\r?\n|$)/)
    : null;
  const textPostTitle = titleMatch?.[1]?.trim();
  const textPostBody = titleMatch
    ? postBodyText.slice(titleMatch[0].length).trim()
    : postBodyText;
  const authorName =
    post?.author?.display_name || post?.author?.handle || 'RaveX user';

  const goBack = () => {
    if (navigation.canGoBack()) navigation.goBack();
    else if (route.params.returnToConversationId)
      navigation.popTo('Chat', {
        conversationId: route.params.returnToConversationId,
      });
    else navigation.popTo('Tabs');
  };

  useEffect(() => {
    setLiked(Boolean(post?.liked));
    setLikeCount(post?.like_count ?? 0);
    setSaved(Boolean(post?.saved));
    setActiveMediaIndex(0);
  }, [post?.id, post?.liked, post?.like_count, post?.saved]);

  useEffect(() => setFollowing(false), [post?.id]);

  const handleFollow = () => {
    if (!post?.author || toggleFollow.isPending) return;
    const wasFollowing = following;
    setFollowing(!wasFollowing);
    toggleFollow.mutate(
      { userId: post.author.id, following: wasFollowing },
      {
        onError: error => {
          setFollowing(wasFollowing);
          RaveXAlert.alert('Couldn’t update follow', error.message);
        },
      },
    );
  };

  const handleLike = () => {
    if (!post || toggleLike.isPending) return;
    const wasLiked = liked;
    const previousCount = likeCount;
    setLiked(!wasLiked);
    setLikeCount(Math.max(0, previousCount + (wasLiked ? -1 : 1)));
    toggleLike.mutate(
      { id: post.id, liked: wasLiked },
      {
        onError: error => {
          setLiked(wasLiked);
          setLikeCount(previousCount);
          RaveXAlert.alert('Couldn’t update like', error.message);
        },
      },
    );
  };

  const handleSave = () => {
    if (!post || toggleSave.isPending) return;
    const wasSaved = saved;
    setSaved(!wasSaved);
    toggleSave.mutate(
      { id: post.id, saved: wasSaved },
      {
        onError: error => {
          setSaved(wasSaved);
          RaveXAlert.alert('Couldn’t update saved posts', error.message);
        },
      },
    );
  };

  const handleShare = async () => {
    if (!post) return;
    const attribution = post.author?.display_name
      ? `${post.author.display_name} on RaveX`
      : 'RaveX';
    try {
      await Share.share(
        {
          title: 'RaveX post',
          message: [post.body?.trim(), attribution]
            .filter(Boolean)
            .join('\n\n'),
        },
        Platform.OS === 'ios' ? { tintColor: '#e94f9b' } : undefined,
      );
    } catch (error) {
      RaveXAlert.alert(
        'Couldn’t share post',
        error instanceof Error ? error.message : 'Please try again.',
      );
    }
  };

  const confirmDelete = () => {
    if (!post) return;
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
  };

  const openPostOptions = () => {
    if (post?.author?.id !== currentUserId) {
      RaveXAlert.alert('Post options', undefined, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Share post', onPress: () => void handleShare() },
      ]);
      return;
    }
    RaveXAlert.alert('Post options', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete Post',
        style: 'destructive',
        onPress: confirmDelete,
      },
    ]);
  };

  const renderMediaItem = (item: Media, index: number) => (
    <View
      key={`${item.url}-${index}`}
      style={
        media.length === 1
          ? styles.singleMediaSlide
          : { width: mediaFrameWidth || windowWidth - 32 }
      }
    >
      {item.kind === 'video' ? (
        <Video
          controls
          resizeMode="cover"
          source={{ uri: item.url }}
          style={styles.mediaElement}
        />
      ) : (
        <Image
          resizeMode="cover"
          source={{ uri: item.url }}
          style={styles.mediaElement}
        />
      )}
    </View>
  );

  return (
    <ScreenWrapper style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Back"
          accessibilityRole="button"
          onPress={goBack}
          style={styles.headerButton}
        >
          <Icon color="#f5f5f7" name="arrow-left" size={23} />
        </Pressable>
        <Text style={styles.headerTitle}>Post</Text>
        {post?.author?.id === currentUserId ? (
          <Pressable
            accessibilityLabel="Post options"
            accessibilityRole="button"
            disabled={deletePost.isPending}
            onPress={openPostOptions}
            style={styles.headerButton}
          >
            <Icon
              color={deletePost.isPending ? '#73788b' : '#f5f5f7'}
              name="dots-vertical"
              size={23}
            />
          </Pressable>
        ) : post ? (
          <Pressable
            accessibilityLabel="Post options"
            accessibilityRole="button"
            onPress={openPostOptions}
            style={styles.headerButton}
          >
            <Icon color="#f5f5f7" name="dots-vertical" size={23} />
          </Pressable>
        ) : (
          <View style={styles.headerButton} />
        )}
      </View>
      {isPending ? (
        <PostDetailsSkeleton />
      ) : isError || !post ? (
        <View style={styles.state}>
          <Icon color="#73788b" name="wifi-off" size={34} />
          <Text style={styles.stateTitle}>Couldn’t load post</Text>
          <Pressable accessibilityRole="button" onPress={() => void refetch()}>
            <Text style={styles.retry}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <KeyboardAvoider safeAreaPadded style={styles.postBody}>
          <ScrollView
            style={styles.postScroll}
            contentContainerStyle={[
              styles.content,
              textOnly && styles.textOnlyContent,
            ]}
          >
            <View
              style={[styles.authorRow, textOnly && styles.textOnlyAuthorRow]}
            >
              {post.author?.avatar ? (
                <Image
                  source={{ uri: post.author.avatar }}
                  style={styles.avatar}
                />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <Icon color="#cdbdff" name="account" size={20} />
                </View>
              )}
              <View style={styles.authorCopy}>
                <Text style={styles.authorName}>{authorName}</Text>
                <Text style={styles.handle}>
                  {post.author?.handle ? `@${post.author.handle} · ` : ''}
                  {timeAgo(post.created_at)}
                </Text>
              </View>
              {post.author?.id !== currentUserId ? (
                <View style={styles.authorActions}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={following ? 'Following' : 'Follow'}
                    accessibilityState={{
                      selected: following,
                      disabled: toggleFollow.isPending,
                    }}
                    disabled={toggleFollow.isPending}
                    onPress={handleFollow}
                    style={[
                      styles.followButton,
                      following && styles.followingButton,
                    ]}
                  >
                    <Text
                      style={[
                        styles.followText,
                        following && styles.followingText,
                      ]}
                    >
                      {following ? 'Following' : 'Follow'}
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityLabel="Post options"
                    accessibilityRole="button"
                    onPress={openPostOptions}
                    style={styles.authorMoreButton}
                  >
                    <Icon color="#f5f5f7" name="dots-horizontal" size={21} />
                  </Pressable>
                </View>
              ) : null}
            </View>
            {media.length > 0 ? (
              <>
                <View style={styles.mediaFrame}>
                  {media.length === 1 ? (
                    renderMediaItem(media[0], 0)
                  ) : (
                    <ScrollView
                      horizontal
                      pagingEnabled
                      showsHorizontalScrollIndicator={false}
                      style={styles.mediaCarousel}
                      onLayout={event =>
                        setMediaFrameWidth(event.nativeEvent.layout.width)
                      }
                      onMomentumScrollEnd={event => {
                        setActiveMediaIndex(
                          Math.round(
                            event.nativeEvent.contentOffset.x /
                              Math.max(1, mediaFrameWidth),
                          ),
                        );
                      }}
                    >
                      {media.map(renderMediaItem)}
                    </ScrollView>
                  )}
                  {media.length > 1 ? (
                    <View style={styles.mediaCount}>
                      <Text style={styles.mediaCountText}>
                        {activeMediaIndex + 1}/{media.length}
                      </Text>
                    </View>
                  ) : null}
                </View>
                {media.length > 1 ? (
                  <View style={styles.pagination}>
                    {media.map((item, index) => (
                      <View
                        key={`${item.url}-dot-${index}`}
                        style={[
                          styles.paginationDot,
                          index === activeMediaIndex &&
                            styles.paginationDotActive,
                        ]}
                      />
                    ))}
                  </View>
                ) : null}
              </>
            ) : null}
            {textOnly ? (
              <View style={styles.textPost}>
                {textPostTitle ? (
                  <>
                    <Text style={styles.textPostTitle}>
                      {authorName}{' '}
                      <Text style={styles.textPostTitleEmphasis}>
                        {textPostTitle}
                      </Text>
                    </Text>
                    <View style={styles.textPostAccent} />
                  </>
                ) : null}
                {textPostBody ? (
                  <Text style={styles.textPostCopy}>{textPostBody}</Text>
                ) : null}
              </View>
            ) : null}
            <View style={styles.actionsRow}>
              <Pressable
                accessibilityLabel={`${liked ? 'Unlike' : 'Like'} post, ${likeCount} likes`}
                accessibilityRole="button"
                accessibilityState={{
                  disabled: toggleLike.isPending,
                  selected: liked,
                }}
                disabled={toggleLike.isPending}
                onPress={handleLike}
                style={[
                  styles.actionPill,
                  textOnly && styles.textOnlyActionPill,
                  liked && styles.likedPill,
                ]}
              >
                <Icon
                  color={liked ? '#ff5d9e' : '#cdbdff'}
                  name={liked ? 'heart' : 'heart-outline'}
                  size={21}
                />
                <Text style={[styles.actionText, liked && styles.likedText]}>
                  {likeCount}
                </Text>
              </Pressable>
              <View
                style={[
                  styles.actionPill,
                  textOnly && styles.textOnlyActionPill,
                ]}
              >
                <Icon color="#f5f5f7" name="comment-outline" size={20} />
                <Text style={styles.actionText}>{post.comment_count ?? 0}</Text>
              </View>
              <Pressable
                accessibilityLabel="Share post"
                accessibilityRole="button"
                onPress={() => void handleShare()}
                style={[
                  styles.actionPill,
                  textOnly && styles.textOnlyActionPill,
                ]}
              >
                <Icon color="#f5f5f7" name="send-outline" size={20} />
              </Pressable>
              <View style={styles.actionSpacer} />
              <Pressable
                accessibilityLabel={saved ? 'Remove saved post' : 'Save post'}
                accessibilityRole="button"
                accessibilityState={{
                  selected: saved,
                  disabled: toggleSave.isPending,
                }}
                disabled={toggleSave.isPending}
                onPress={handleSave}
                style={[
                  styles.actionPill,
                  textOnly && styles.textOnlyActionPill,
                ]}
              >
                <Icon
                  color={saved ? '#ff5d9e' : '#f5f5f7'}
                  name={saved ? 'bookmark' : 'bookmark-outline'}
                  size={20}
                />
              </Pressable>
            </View>
            <View style={styles.postMeta}>
              <Icon color="#ff5d9e" name="heart" size={15} />
              <Text style={styles.postMetaText}>
                {likeCount} {likeCount === 1 ? 'person likes this' : 'likes'}
              </Text>
            </View>
            {!textOnly && post.body ? (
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
          </ScrollView>
          <View
            style={[
              styles.commentsDock,
              { height: (post.comment_count ?? 0) > 0 ? 142 : 72 },
            ]}
          >
            <CommentsSheet
              initialCount={post.comment_count ?? 0}
              onDismiss={() => {}}
              postId={post.id}
              presentation="inline"
              visible
            />
          </View>
        </KeyboardAvoider>
      )}
    </ScreenWrapper>
  );
};

const PostDetailsSkeleton = () => (
  <View
    accessibilityLabel="Loading post"
    accessibilityRole="progressbar"
    style={styles.skeletonBody}
  >
    <View style={styles.skeletonAuthor}>
      <View style={styles.skeletonAvatar} />
      <View style={styles.skeletonAuthorCopy}>
        <View style={styles.skeletonName} />
        <View style={styles.skeletonHandle} />
      </View>
      <View style={styles.skeletonTime} />
    </View>
    <View style={styles.skeletonMedia} />
    <View style={styles.skeletonActions}>
      {[0, 1, 2, 3].map(item => (
        <View key={item} style={styles.skeletonAction} />
      ))}
    </View>
    <View style={styles.skeletonComments}>
      <View style={styles.skeletonCommentIcon} />
      <View style={styles.skeletonName} />
      <View style={styles.skeletonHandle} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  screen: { backgroundColor: '#08090d', flex: 1 },
  header: {
    alignItems: 'center',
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
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  postBody: { flex: 1 },
  postScroll: { flex: 1 },
  commentsDock: {
    borderTopColor: 'rgba(255,255,255,0.08)',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  content: {
    alignItems: 'stretch',
    paddingBottom: 8,
    paddingHorizontal: 16,
  },
  textOnlyContent: {
    paddingBottom: 28,
    paddingHorizontal: 22,
    paddingTop: 5,
  },
  authorRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 11,
    paddingHorizontal: 2,
    paddingBottom: 12,
    paddingTop: 5,
  },
  textOnlyAuthorRow: {
    marginBottom: 22,
    paddingBottom: 0,
    paddingTop: 8,
  },
  avatar: {
    borderColor: '#ff40b1',
    borderRadius: 28,
    borderWidth: 1.7,
    height: 52,
    width: 52,
  },
  avatarFallback: {
    alignItems: 'center',
    backgroundColor: '#202535',
    justifyContent: 'center',
  },
  authorCopy: { flex: 1, minWidth: 0 },
  authorName: { color: '#f5f5f7', fontSize: 16, fontWeight: '700' },
  handle: { color: '#a5a5b5', fontSize: 13, marginTop: 4 },
  followButton: {
    alignItems: 'center',
    borderColor: '#ff40b1',
    borderRadius: 24,
    borderWidth: 1,
    justifyContent: 'center',
    minWidth: 78,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  followingButton: { borderColor: '#34313e' },
  followText: { color: '#ff40b1', fontSize: 14, fontWeight: '700' },
  followingText: { color: '#b9b3c5' },
  textPost: { marginBottom: 18 },
  textPostTitle: {
    color: '#f8f5fa',
    fontSize: 21,
    fontWeight: '800',
    lineHeight: 30,
  },
  textPostTitleEmphasis: { color: '#fff', fontWeight: '900' },
  textPostAccent: {
    backgroundColor: '#ee4c9c',
    borderRadius: 3,
    height: 3,
    marginBottom: 18,
    marginTop: 17,
    width: 36,
  },
  textPostCopy: {
    color: '#f1eef4',
    fontSize: 17,
    lineHeight: 26,
  },
  authorActions: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  authorMoreButton: {
    alignItems: 'center',
    height: 42,
    justifyContent: 'center',
    width: 36,
  },
  mediaFrame: {
    backgroundColor: '#050505',
    borderColor: '#292a35',
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    width: '100%',
  },
  mediaElement: { aspectRatio: 0.92, width: '100%' },
  mediaCarousel: { width: '100%' },
  singleMediaSlide: { width: '100%' },
  mediaCount: {
    backgroundColor: 'rgba(9,10,14,0.72)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    position: 'absolute',
    right: 14,
    top: 14,
  },
  mediaCountText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  pagination: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
    justifyContent: 'center',
    paddingTop: 11,
  },
  paginationDot: {
    backgroundColor: 'rgba(205,189,255,0.48)',
    borderRadius: 4,
    height: 7,
    width: 7,
  },
  paginationDotActive: {
    backgroundColor: '#ff40b1',
    width: 8,
  },
  caption: {
    color: '#f0edf5',
    fontSize: 15,
    lineHeight: 22,
    paddingHorizontal: 4,
    paddingTop: 4,
  },
  captionAuthor: { color: '#f5f5f7', fontWeight: '700' },
  postDate: {
    color: '#9692a4',
    fontSize: 13,
    paddingHorizontal: 4,
    paddingTop: 7,
  },
  postMeta: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
    paddingHorizontal: 4,
    paddingTop: 11,
  },
  postMetaText: { color: '#aaa6b7', fontSize: 13 },
  actionsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 0,
    paddingTop: 13,
    paddingBottom: 9,
  },
  textOnlyActionPill: {
    height: 50,
    minWidth: 62,
    paddingHorizontal: 17,
  },
  actionPill: {
    alignItems: 'center',
    borderColor: '#292a35',
    borderRadius: 30,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    height: 46,
    justifyContent: 'center',
    minWidth: 48,
    paddingHorizontal: 14,
  },
  likedPill: {
    backgroundColor: 'rgba(233,79,155,0.16)',
    borderColor: 'rgba(233,79,155,0.5)',
  },
  actionSpacer: { flex: 1 },
  actionText: { color: '#f5f5f7', fontSize: 13, fontWeight: '700' },
  likedText: { color: '#ff5d9e' },
  state: { alignItems: 'center', flex: 1, gap: 14, justifyContent: 'center' },
  stateTitle: { color: '#c7c8d2', fontSize: 15, fontWeight: '600' },
  retry: { color: '#cdbdff', fontSize: 14, fontWeight: '700', padding: 10 },
  skeletonBody: { flex: 1, paddingBottom: 20 },
  skeletonAuthor: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  skeletonAvatar: {
    backgroundColor: 'rgba(205,189,255,0.16)',
    borderRadius: 24,
    height: 44,
    width: 44,
  },
  skeletonAuthorCopy: { flex: 1, gap: 8 },
  skeletonName: {
    backgroundColor: 'rgba(205,189,255,0.17)',
    borderRadius: 4,
    height: 10,
    width: '46%',
  },
  skeletonHandle: {
    backgroundColor: 'rgba(205,189,255,0.1)',
    borderRadius: 4,
    height: 8,
    width: '30%',
  },
  skeletonTime: {
    backgroundColor: 'rgba(205,189,255,0.1)',
    borderRadius: 4,
    height: 8,
    width: 38,
  },
  skeletonMedia: {
    aspectRatio: 1.22,
    backgroundColor: 'rgba(205,189,255,0.09)',
    borderRadius: 22,
    marginHorizontal: 16,
    maxHeight: 460,
  },
  skeletonActions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  skeletonAction: {
    backgroundColor: 'rgba(205,189,255,0.14)',
    borderRadius: 24,
    height: 46,
    width: 60,
  },
  skeletonComments: {
    alignItems: 'center',
    borderTopColor: 'rgba(206,189,255,0.16)',
    borderTopWidth: StyleSheet.hairlineWidth,
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    marginTop: 8,
  },
  skeletonCommentIcon: {
    backgroundColor: 'rgba(205,189,255,0.14)',
    borderRadius: 22,
    height: 44,
    width: 44,
  },
});
