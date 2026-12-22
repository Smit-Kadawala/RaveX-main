import React, { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, Image, Pressable, TextInput, View } from 'react-native';

import { Text } from 'react-native-paper';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import type { InfiniteData } from '@tanstack/react-query';
import { RaveXAlert } from '$components/RaveXAlert';
import { ChatBottomSheet } from '$components/chat/ChatBottomSheet';
import { track } from '$analytics';
import { ApiError, queryClient, socialApi } from '$api';
import { socialKeys, usePostComments } from '$api/social/hooks';
import type { Comment, CursorPage, Post } from '$api/social';
import { useSessionStore } from '$zustand/session';
import { useAppStore } from '$zustand/app';
import { useAuth } from '../../state/AuthContext';
import { commentsStyles as styles } from './styles';

type Props = {
  postId: string;
  visible: boolean;
  initialCount: number;
  onDismiss: () => void;
  presentation?: 'sheet' | 'inline';
};

const timeAgo = (value: string) => {
  const minutes = Math.max(
    0,
    Math.floor((Date.now() - new Date(value).getTime()) / 60_000),
  );
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

const errorMessage = (error: unknown, fallback: string) =>
  error instanceof ApiError && error.status === 401
    ? 'Your session has expired. Sign in again to continue.'
    : error instanceof ApiError
      ? error.message
      : fallback;

const CommentAvatar = ({
  comment,
  size = 38,
}: {
  comment: Comment;
  size?: number;
}) => {
  const name = comment.author.display_name || comment.author.handle || '?';
  return (
    <View style={[styles.avatar, { height: size, width: size }]}>
      {comment.author.avatar ? (
        <Image
          source={{ uri: comment.author.avatar }}
          style={[styles.avatarImage, { height: size, width: size }]}
        />
      ) : (
        <LinearGradient
          colors={['#3CD7FF', '#CDBDFF']}
          style={[styles.avatar, { height: size, width: size }]}
        >
          <Text style={styles.avatarInitial}>
            {name.slice(0, 1).toUpperCase()}
          </Text>
        </LinearGradient>
      )}
    </View>
  );
};

const CommentSkeletons = ({ count = 4 }: { count?: number }) => (
  <View
    accessibilityLabel="Loading comments"
    accessibilityRole="progressbar"
    style={styles.commentSkeletonList}
  >
    {Array.from({ length: count }, (_, index) => (
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        key={index}
        style={styles.commentSkeletonRow}
      >
        <View style={styles.commentSkeletonAvatar} />
        <View style={styles.commentSkeletonCopy}>
          <View style={styles.commentSkeletonName} />
          <View style={styles.commentSkeletonBody} />
        </View>
      </View>
    ))}
  </View>
);

export const CommentsSheet = ({
  postId,
  visible,
  initialCount,
  onDismiss,
  presentation = 'sheet',
}: Props) => {
  const inline = presentation === 'inline';
  const currentUserId = useSessionStore(state => state.session?.userId);
  const showGrowl = useAppStore(state => state.showGrowl);
  const { user } = useAuth();
  const commentsQuery = usePostComments(postId, visible);
  const comments = useMemo(() => {
    const unique = new Map<string, Comment>();
    const pages = commentsQuery.data?.pages;
    if (Array.isArray(pages)) {
      pages.forEach(page => {
        if (Array.isArray(page?.items)) {
          page.items.forEach(comment => {
            if (comment?.id) unique.set(comment.id, comment);
          });
        }
      });
    }
    return [...unique.values()];
  }, [commentsQuery.data]);
  const [text, setText] = useState('');
  const [replyTarget, setReplyTarget] = useState<Comment | null>(null);
  const [replyView, setReplyView] = useState<Comment | null>(null);
  const [threadLoading, setThreadLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [likeBusy, setLikeBusy] = useState<Set<string>>(() => new Set());
  const inputRef = useRef<TextInput>(null);
  const likeLocks = useRef(new Set<string>());

  const roots = useMemo(() => {
    const knownIds = new Set(comments.map(comment => comment.id));
    return comments.filter(
      comment => !comment.parent_id || !knownIds.has(comment.parent_id),
    );
  }, [comments]);
  const replies = useMemo(
    () =>
      replyView
        ? comments.filter(comment => comment.parent_id === replyView.id)
        : [],
    [comments, replyView],
  );
  const replyCounts = useMemo(() => {
    const counts = new Map<string, number>();
    comments.forEach(comment => {
      if (comment.parent_id)
        counts.set(comment.parent_id, (counts.get(comment.parent_id) ?? 0) + 1);
    });
    return counts;
  }, [comments]);

  const updateCache = useCallback(
    (update: (comment: Comment) => Comment | null) => {
      queryClient.setQueryData<
        InfiniteData<CursorPage<Comment>, string | undefined>
      >(socialKeys.comments(postId), current =>
        current && Array.isArray(current.pages)
          ? {
              ...current,
              pages: current.pages.map(page => ({
                ...page,
                items: (Array.isArray(page?.items) ? page.items : [])
                  .map(update)
                  .filter((comment): comment is Comment => comment !== null),
              })),
            }
          : current,
      );
    },
    [postId],
  );

  const changePostCount = useCallback(
    (delta: number) => {
      queryClient.setQueryData<Post>(socialKeys.post(postId), current =>
        current
          ? {
              ...current,
              comment_count: Math.max(
                0,
                (current.comment_count ?? initialCount) + delta,
              ),
            }
          : current,
      );
      queryClient.setQueryData<
        InfiniteData<CursorPage<Post>, string | undefined>
      >(socialKeys.feed, current =>
        current
          ? {
              ...current,
              pages: current.pages.map(page => ({
                ...page,
                items: page.items.map(post =>
                  post.id === postId
                    ? {
                        ...post,
                        comment_count: Math.max(
                          0,
                          (post.comment_count ?? initialCount) + delta,
                        ),
                      }
                    : post,
                ),
              })),
            }
          : current,
      );
    },
    [initialCount, postId],
  );

  const addCommentToCache = useCallback(
    (comment: Comment) => {
      queryClient.setQueryData<
        InfiniteData<CursorPage<Comment>, string | undefined>
      >(socialKeys.comments(postId), current => {
        if (!current || !Array.isArray(current.pages) || !current.pages.length)
          return current;
        if (
          current.pages.some(
            page =>
              Array.isArray(page?.items) &&
              page.items.some(item => item?.id === comment.id),
          )
        )
          return current;
        const pages = [...current.pages];
        const last = pages.length - 1;
        const lastItems = Array.isArray(pages[last]?.items)
          ? pages[last].items
          : [];
        pages[last] = {
          ...pages[last],
          items: [...lastItems, comment],
        };
        return { ...current, pages };
      });
    },
    [postId],
  );

  const loadMore = useCallback(() => {
    if (commentsQuery.hasNextPage && !commentsQuery.isFetchingNextPage) {
      void commentsQuery.fetchNextPage();
    }
  }, [commentsQuery]);

  const openReplies = useCallback(
    async (comment: Comment) => {
      setReplyView(comment);
      setReplyTarget(comment);
      setThreadLoading(true);
      try {
        const cachedPages = commentsQuery.data?.pages;
        const loadedPages = Array.isArray(cachedPages) ? cachedPages : [];
        let cursor = loadedPages[loadedPages.length - 1]?.next_cursor ?? null;
        const seen = new Set<string>();
        while (cursor && !seen.has(cursor)) {
          seen.add(cursor);
          const result = await commentsQuery.fetchNextPage();
          const resultPages = result.data?.pages;
          const pages = Array.isArray(resultPages) ? resultPages : [];
          cursor = pages[pages.length - 1]?.next_cursor ?? null;
        }
      } catch (error) {
        showGrowl(
          errorMessage(error, 'Could not load replies. Please try again.'),
          'error',
        );
      } finally {
        setThreadLoading(false);
      }
    },
    [commentsQuery, showGrowl],
  );

  const chooseReply = useCallback(
    (comment: Comment) => {
      const target = replyView ?? comment;
      setReplyTarget(target);
      requestAnimationFrame(() => inputRef.current?.focus());
    },
    [replyView],
  );

  const submit = useCallback(async () => {
    const body = text.trim();
    if (!body || submitting) return;
    const parentComment = replyTarget;
    setSubmitting(true);
    try {
      const created = await socialApi.createComment(postId, {
        body,
        parent_id: replyTarget?.id ?? null,
      });
      addCommentToCache(created);
      track('Comment Added', {
        post_id: postId,
        is_reply: Boolean(parentComment),
      });
      changePostCount(1);
      setText('');
      if (parentComment) {
        void openReplies(parentComment);
      } else {
        setReplyTarget(null);
      }
    } catch (error) {
      showGrowl(
        errorMessage(error, 'Could not send your comment. Please try again.'),
        'error',
      );
    } finally {
      setSubmitting(false);
    }
  }, [
    addCommentToCache,
    changePostCount,
    openReplies,
    postId,
    replyTarget,
    showGrowl,
    submitting,
    text,
  ]);

  const toggleLike = useCallback(
    async (comment: Comment) => {
      if (likeLocks.current.has(comment.id)) return;
      likeLocks.current.add(comment.id);
      setLikeBusy(current => new Set(current).add(comment.id));
      const liked = !comment.liked;
      updateCache(item =>
        item.id === comment.id
          ? {
              ...item,
              liked,
              like_count: Math.max(0, item.like_count + (liked ? 1 : -1)),
            }
          : item,
      );
      try {
        await socialApi.toggleCommentLike(comment.id, comment.liked);
        track(comment.liked ? 'Comment Unliked' : 'Comment Liked', {
          post_id: postId,
          comment_id: comment.id,
        });
      } catch (error) {
        updateCache(item =>
          item.id === comment.id
            ? { ...item, liked: comment.liked, like_count: comment.like_count }
            : item,
        );
        showGrowl(
          errorMessage(error, 'Could not update the like. Please try again.'),
          'error',
        );
      } finally {
        likeLocks.current.delete(comment.id);
        setLikeBusy(current => {
          const next = new Set(current);
          next.delete(comment.id);
          return next;
        });
      }
    },
    [postId, showGrowl, updateCache],
  );

  const confirmDelete = useCallback(
    (comment: Comment) => {
      if (comment.author.id !== currentUserId || deletingId) return;
      RaveXAlert.alert('Comment options', undefined, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            RaveXAlert.alert(
              'Delete comment?',
              'This comment will be permanently deleted.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    void (async () => {
                      setDeletingId(comment.id);
                      try {
                        await socialApi.deleteComment(comment.id);
                        track('Comment Deleted', {
                          post_id: postId,
                          comment_id: comment.id,
                        });
                        updateCache(item =>
                          item.id === comment.id ? null : item,
                        );
                        changePostCount(-1);
                        if (replyView?.id === comment.id) {
                          setReplyView(null);
                          setReplyTarget(null);
                        }
                      } catch (error) {
                        showGrowl(
                          errorMessage(
                            error,
                            'Could not delete the comment. Please try again.',
                          ),
                          'error',
                        );
                      } finally {
                        setDeletingId(null);
                      }
                    })();
                  },
                },
              ],
            ),
        },
      ]);
    },
    [
      changePostCount,
      currentUserId,
      deletingId,
      postId,
      replyView,
      showGrowl,
      updateCache,
    ],
  );

  const renderComment = useCallback(
    (comment: Comment, indented = false) => {
      const busy = likeBusy.has(comment.id);
      const owned = comment.author.id === currentUserId;
      const replyCount = replyCounts.get(comment.id) ?? 0;
      return (
        <View
          key={comment.id}
          style={[styles.commentRow, indented && styles.replyRow]}
        >
          <View
            accessible
            accessibilityRole="image"
            accessibilityLabel={`Profile of ${comment.author.display_name || comment.author.handle}`}
          >
            <CommentAvatar comment={comment} size={indented ? 34 : 42} />
          </View>
          <View style={styles.commentContent}>
            <View style={styles.commentHeader}>
              <Text numberOfLines={1} style={styles.author}>
                {comment.author.display_name || `@${comment.author.handle}`}
              </Text>
              <Text style={styles.metaDot}>•</Text>
              <Text style={styles.timestamp}>
                {timeAgo(comment.created_at)}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  comment.liked ? 'Unlike comment' : 'Like comment'
                }
                accessibilityState={{ selected: comment.liked, disabled: busy }}
                disabled={busy}
                onPress={() => {
                  void toggleLike(comment);
                }}
                style={styles.heartButton}
              >
                <Icon
                  name={comment.liked ? 'heart' : 'heart-outline'}
                  color={comment.liked ? '#FFAFD3' : '#CAC3D8'}
                  size={22}
                  style={busy ? styles.busyIcon : undefined}
                />
              </Pressable>
              {owned ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Comment options"
                  disabled={deletingId === comment.id}
                  onPress={() => confirmDelete(comment)}
                  style={styles.optionButton}
                >
                  <Icon name="dots-horizontal" color="#CAC3D8" size={19} />
                </Pressable>
              ) : null}
            </View>
            <Text style={styles.commentBody}>{comment.body}</Text>
            <View style={styles.actions}>
              <Text
                accessibilityLabel={`${comment.like_count} ${comment.like_count === 1 ? 'like' : 'likes'}`}
                style={[
                  styles.actionText,
                  comment.liked && styles.likedActionText,
                ]}
              >
                {comment.like_count}{' '}
                {comment.like_count === 1 ? 'like' : 'likes'}
              </Text>
              <Text style={styles.actionDot}>•</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Reply to ${comment.author.display_name || comment.author.handle}`}
                onPress={() => chooseReply(comment)}
                style={styles.action}
              >
                <Text style={styles.actionText}>Reply</Text>
              </Pressable>
            </View>
            {!replyView && replyCount > 0 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`View ${replyCount} replies`}
                onPress={() => {
                  void openReplies(comment);
                }}
              >
                <Text style={styles.viewReplies}>
                  View {replyCount} {replyCount === 1 ? 'reply' : 'replies'}
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      );
    },
    [
      chooseReply,
      confirmDelete,
      currentUserId,
      likeBusy,
      openReplies,
      replyCounts,
      replyView,
      toggleLike,
      deletingId,
    ],
  );

  const listData = replyView ? replies : roots;
  const listHeader = replyView ? renderComment(replyView) : null;
  const onRetry = () => {
    void commentsQuery.refetch();
  };
  const composerPlaceholder = replyTarget
    ? `Reply to @${replyTarget.author.handle}...`
    : 'Add a comment...';

  const content = (
    <View style={[styles.keyboard, inline && styles.inlineKeyboard]}>
      <View style={[styles.sheetBody, inline && styles.inlineBody]}>
        {!inline ? (
          <View style={styles.header}>
            <View style={styles.headerRow}>
              {replyView ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Back to comments"
                  onPress={() => {
                    setReplyView(null);
                    setReplyTarget(null);
                  }}
                  style={styles.iconButton}
                >
                  <Icon name="chevron-left" color="#E5E2E1" size={26} />
                </Pressable>
              ) : null}
              <View style={styles.titleFlex}>
                <Text style={styles.title}>
                  {replyView ? 'Replies' : 'Comments'}
                </Text>
                {!replyView ? (
                  <Text style={styles.count}>
                    {initialCount} {initialCount === 1 ? 'comment' : 'comments'}
                  </Text>
                ) : null}
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close comments"
                onPress={onDismiss}
                style={styles.iconButton}
              >
                <Icon name="close" color="#E5E2E1" size={25} />
              </Pressable>
            </View>
          </View>
        ) : null}
        {commentsQuery.isError ? (
          <View style={styles.listMessage}>
            <Text style={styles.messageTitle}>Comments unavailable</Text>
            <Text style={styles.messageCopy}>
              {errorMessage(
                commentsQuery.error,
                'Check your connection and try again.',
              )}
            </Text>
            <Pressable accessibilityRole="button" onPress={onRetry}>
              <Text style={styles.retry}>Try again</Text>
            </Pressable>
          </View>
        ) : commentsQuery.isLoading ? (
          <CommentSkeletons />
        ) : (
          <FlatList
            data={listData}
            style={styles.listFlex}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <>
                {renderComment(item, Boolean(replyView))}
                {!replyView ? <View style={styles.divider} /> : null}
              </>
            )}
            ListHeaderComponent={
              listHeader ? (
                <View style={styles.parentComment}>{listHeader}</View>
              ) : threadLoading ? (
                <View style={styles.listMessage}>
                  <CommentSkeletons count={2} />
                </View>
              ) : null
            }
            ListEmptyComponent={
              !threadLoading && !inline ? (
                <View style={styles.listMessage}>
                  <Text style={styles.messageTitle}>
                    {replyView ? 'No replies yet' : 'No comments yet'}
                  </Text>
                  <Text style={styles.messageCopy}>
                    Be the first to share your thoughts.
                  </Text>
                </View>
              ) : null
            }
            ListFooterComponent={
              commentsQuery.isFetchingNextPage ? (
                <CommentSkeletons count={2} />
              ) : null
            }
            contentContainerStyle={styles.list}
            onEndReached={loadMore}
            onEndReachedThreshold={0.35}
            refreshing={false}
            onRefresh={onRetry}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          />
        )}
        <View style={styles.composerWrap}>
          {replyTarget ? (
            <View style={styles.replyHint}>
              <Text style={styles.replyHintText}>
                Replying to @{replyTarget.author.handle}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel reply"
                onPress={() => setReplyTarget(null)}
              >
                <Icon name="close" color="#948EA1" size={17} />
              </Pressable>
            </View>
          ) : null}
          <View style={styles.composerRow}>
            <View style={[styles.avatar, styles.composerAvatarShell]}>
              {user?.avatar ? (
                <Image
                  source={{ uri: user.avatar }}
                  style={[styles.avatarImage, styles.composerAvatarShell]}
                />
              ) : (
                <Text style={styles.avatarInitial}>
                  {user?.display_name?.slice(0, 1).toUpperCase() || 'R'}
                </Text>
              )}
            </View>
            <View style={styles.inputShell}>
              <TextInput
                ref={inputRef}
                accessibilityLabel={
                  replyTarget ? 'Write a reply' : 'Write a comment'
                }
                editable={!submitting}
                multiline
                maxLength={2000}
                onChangeText={setText}
                onSubmitEditing={() => {
                  void submit();
                }}
                placeholder={composerPlaceholder}
                placeholderTextColor="#948EA1"
                returnKeyType="send"
                style={styles.input}
                value={text}
              />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Send comment"
              accessibilityState={{ disabled: !text.trim() || submitting }}
              disabled={!text.trim() || submitting}
              onPress={() => {
                void submit();
              }}
              style={[
                styles.sendButton,
                (!text.trim() || submitting) && styles.sendDisabled,
              ]}
            >
              {submitting ? (
                <Icon name="arrow-up" color="#FFFFFF" size={24} />
              ) : (
                <Icon name="arrow-up" color="#FFFFFF" size={24} />
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );

  if (inline) {
    return visible ? <View style={styles.inlineFrame}>{content}</View> : null;
  }

  return (
    <ChatBottomSheet
      visible={visible}
      onDismiss={onDismiss}
      sheetStyle={styles.sheetFrame}
    >
      {content}
    </ChatBottomSheet>
  );
};
