import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { ChatMessage, MessageStatus } from './types';
import { ChatAvatar } from './ChatAvatar';

type Props = {
  message: ChatMessage;
  showAuthor: boolean;
  onLongPress: () => void;
  onPress?: () => void;
  onPressSharedPost?: () => void;
  onPressReaction?: (emoji: string) => void;
};

const statusIcons: Record<MessageStatus, string> = {
  sending: 'clock-outline',
  failed: 'alert-circle-outline',
  sent: 'check',
  read: 'check-all',
};

const attachmentIcons = {
  image: 'image',
  video: 'play',
  audio: 'music-note',
  file: 'file-document-outline',
} as const;

export const MessageBubble = React.memo(function MessageBubble({
  message,
  showAuthor,
  onLongPress,
  onPress,
  onPressSharedPost,
  onPressReaction,
}: Props) {
  const mine = message.isMine;
  return (
    <TouchableOpacity
      activeOpacity={0.78}
      delayLongPress={250}
      disabled={message.deleted}
      onLongPress={onLongPress}
      onPress={message.sharedPostId ? onPressSharedPost : onPress}
      style={[styles.row, mine && styles.myRow]}
    >
      {!mine ? (
        showAuthor ? (
          <ChatAvatar person={message.author} size={32} />
        ) : (
          <View style={styles.avatarSpacer} />
        )
      ) : null}
      <View style={[styles.content, mine && styles.myContent]}>
        {showAuthor && !mine ? (
          <Text style={styles.author}>{message.author.name}</Text>
        ) : null}
        {message.replyTo ? (
          <View style={[styles.reply, mine && styles.myReply]}>
            {message.replyTo.author ? (
              <Text style={styles.replyAuthor}>{message.replyTo.author}</Text>
            ) : null}
            <Text numberOfLines={2} style={styles.replyBody}>
              {message.replyTo.body}
            </Text>
          </View>
        ) : null}
        {message.sharedPostId ? (
          <View style={[styles.sharedPost, mine && styles.sharedPostMine]}>
            <MaterialCommunityIcons
              color="#FFAFD3"
              name="post-outline"
              size={18}
            />
            <Text style={styles.sharedPostText}>
              Shared a post · Tap to view
            </Text>
            <MaterialCommunityIcons
              color="#CDBDFF"
              name="chevron-right"
              size={18}
            />
          </View>
        ) : null}
        {message.attachments?.map((attachment, index) => (
          <View key={`${attachment.title}-${index}`} style={styles.attachment}>
            <View style={styles.art}>
              <MaterialCommunityIcons
                color="#FCF6FF"
                name={attachmentIcons[attachment.kind]}
                size={22}
              />
            </View>
            <View style={styles.attachmentCopy}>
              <Text numberOfLines={1} style={styles.attachmentTitle}>
                {attachment.title}
              </Text>
              <Text style={styles.attachmentSub}>{attachment.subtitle}</Text>
            </View>
          </View>
        ))}
        {message.deleted ? (
          <View style={[styles.bubble, styles.deletedBubble]}>
            <Text style={styles.deletedText}>Message deleted</Text>
          </View>
        ) : message.body && !message.sharedPostId ? (
          <View
            style={[
              styles.bubble,
              mine ? styles.mineBubble : styles.otherBubble,
              message.status === 'failed' && styles.failedBubble,
            ]}
          >
            <Text style={styles.messageText}>{message.body}</Text>
          </View>
        ) : null}
        <View style={[styles.meta, mine && styles.myMeta]}>
          {message.pinned ? (
            <MaterialCommunityIcons color="#948EA1" name="pin" size={11} />
          ) : null}
          <Text style={styles.time}>
            {message.status === 'failed'
              ? 'Not sent · tap to retry'
              : `${message.edited ? 'Edited · ' : ''}${message.createdAt}`}
          </Text>
          {mine && message.status ? (
            <MaterialCommunityIcons
              color={
                message.status === 'read'
                  ? '#3CD7FF'
                  : message.status === 'failed'
                    ? '#FF625B'
                    : '#948EA1'
              }
              name={statusIcons[message.status]}
              size={14}
            />
          ) : null}
        </View>
        {message.reactions?.length ? (
          <View style={[styles.reactions, mine && styles.myReactions]}>
            {message.reactions.map(reaction => (
              <TouchableOpacity
                accessibilityLabel={`${reaction.mine ? 'Remove' : 'Add'} ${reaction.emoji} reaction`}
                key={reaction.emoji}
                onPress={() => onPressReaction?.(reaction.emoji)}
                style={[styles.reaction, reaction.mine && styles.myReaction]}
              >
                <Text style={styles.reactionText}>
                  {reaction.emoji}
                  {reaction.count > 1 ? ` ${reaction.count}` : ''}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : null}
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  row: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginBottom: 14,
    maxWidth: '92%',
  },
  myRow: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  avatarSpacer: { width: 32 },
  content: { marginLeft: 8, maxWidth: '82%' },
  myContent: { alignItems: 'flex-end', marginLeft: 0 },
  author: {
    color: '#E5E2E1',
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 5,
  },
  reply: {
    borderLeftColor: '#7B4DFF',
    borderLeftWidth: 3,
    backgroundColor: '#141319',
    borderRadius: 8,
    marginBottom: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  myReply: { alignSelf: 'flex-end' },
  replyAuthor: { color: '#CDBDFF', fontSize: 11, fontWeight: '800' },
  replyBody: { color: '#CAC3D8', fontSize: 12, marginTop: 2 },
  bubble: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  mineBubble: { backgroundColor: '#7146EF', borderBottomRightRadius: 5 },
  otherBubble: { backgroundColor: '#1C1B1B', borderBottomLeftRadius: 5 },
  sharedPost: {
    alignItems: 'center',
    backgroundColor: '#24212D',
    borderColor: '#59436A',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    marginBottom: 5,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  sharedPostMine: { backgroundColor: '#4E31A3', borderColor: '#8766E8' },
  sharedPostText: {
    color: '#FCF6FF',
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
  },
  failedBubble: { opacity: 0.6 },
  deletedBubble: {
    borderColor: '#494456',
    borderWidth: StyleSheet.hairlineWidth,
  },
  deletedText: { color: '#948EA1', fontSize: 14, fontStyle: 'italic' },
  messageText: { color: '#FCF6FF', fontSize: 15, lineHeight: 21 },
  meta: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    marginLeft: 3,
    marginTop: 4,
  },
  myMeta: { alignSelf: 'flex-end', marginRight: 3 },
  time: { color: '#948EA1', fontSize: 10 },
  reactions: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 5,
  },
  myReactions: { alignSelf: 'flex-end' },
  reaction: {
    backgroundColor: '#24232B',
    borderColor: '#494456',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  myReaction: { borderColor: '#7B4DFF', backgroundColor: '#35265F' },
  reactionText: { color: '#E5E2E1', fontSize: 12 },
  attachment: {
    alignItems: 'center',
    backgroundColor: '#1C1B1B',
    borderRadius: 16,
    flexDirection: 'row',
    marginBottom: 4,
    minWidth: 200,
    padding: 8,
  },
  art: {
    alignItems: 'center',
    backgroundColor: '#5C253E',
    borderRadius: 10,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  attachmentCopy: { flex: 1, marginHorizontal: 10 },
  attachmentTitle: {
    color: '#FCF6FF',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 3,
  },
  attachmentSub: { color: '#CAC3D8', fontSize: 11, lineHeight: 15 },
});
