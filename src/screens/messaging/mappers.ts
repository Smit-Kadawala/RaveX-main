import type { ChatUser, Conversation, Message } from '$api/chat';
import type { Connection } from '$api/social';
import type {
  ChatConversation,
  ChatMessage,
  ChatPerson,
  MessageStatus,
} from '$components/chat/types';
import { chatTimestamp, compactNumber, messageTime } from '../../utils/format';

const accents = [
  '#7B4DFF',
  '#3CD7FF',
  '#FFAFD3',
  '#FFB45B',
  '#FF6BB5',
  '#FF9258',
  '#CDBDFF',
  '#EF78E8',
];

/** A stable accent per id so fallback avatars keep their colour. */
const accentFor = (id: string) => {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1)
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  return accents[Math.abs(hash) % accents.length];
};

export const displayName = (user: Pick<ChatUser, 'display_name' | 'handle'>) =>
  user.display_name.trim() || user.handle;

export const personFromUser = (user: ChatUser): ChatPerson => ({
  id: user.id,
  name: displayName(user),
  handle: user.handle ? `@${user.handle}` : undefined,
  avatar: user.avatar ? { uri: user.avatar } : undefined,
  accent: accentFor(user.id),
});

export const personFromConnection = (person: Connection): ChatPerson =>
  personFromUser({
    id: person.id,
    handle: person.handle,
    display_name: person.display_name,
    avatar: person.avatar_url,
  });

const otherMembers = (conversation: Conversation, myUserId: string) =>
  (conversation.members ?? []).filter(member => member.id !== myUserId);

export const membersLabel = (count: number) =>
  `${compactNumber(count)} ${count === 1 ? 'member' : 'members'}`;

export const conversationPerson = (
  conversation: Conversation,
  myUserId: string,
): ChatPerson => {
  if (conversation.kind === 'direct') {
    const peer = conversation.peer ?? otherMembers(conversation, myUserId)[0];
    if (peer) return personFromUser(peer);
    return {
      id: conversation.id,
      name: 'Unknown user',
      accent: accentFor(conversation.id),
    };
  }
  const names = otherMembers(conversation, myUserId)
    .slice(0, 3)
    .map(displayName);
  return {
    id: conversation.id,
    name: conversation.title.trim() || names.join(', ') || 'Group chat',
    subtitle: `Group · ${membersLabel(conversation.member_count)}`,
    accent: accentFor(conversation.id),
    isGroup: true,
  };
};

export const lastMessageText = (
  conversation: Conversation,
  myUserId: string,
) => {
  const last = conversation.last_message;
  if (!last) return 'No messages yet';
  const prefix = last.sender_id === myUserId ? 'You: ' : '';
  if (last.deleted) return `${prefix}Message deleted`;
  if (last.body.trim()) return `${prefix}${last.body.replace(/\s+/g, ' ')}`;
  return last.attachment_count
    ? `${prefix}Sent an attachment`
    : `${prefix}Message`;
};

export const toConversationRow = (
  conversation: Conversation,
  myUserId: string,
): ChatConversation => ({
  ...conversationPerson(conversation, myUserId),
  lastMessage: lastMessageText(conversation, myUserId),
  timestamp: chatTimestamp(
    conversation.last_message?.created_at ?? conversation.updated_at,
  ),
  unreadCount: conversation.unread_count,
  markedUnread: conversation.marked_unread,
  muted: conversation.muted,
  pinned: Boolean(conversation.pinned_at),
});

const attachmentTitles = {
  image: 'Photo',
  video: 'Video',
  audio: 'Audio',
  file: 'File',
} as const;

const formatSize = (bytes?: number) => {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const toChatMessage = (
  message: Message,
  myUserId: string,
  byId: Map<string, Message>,
  status?: MessageStatus,
): ChatMessage => {
  const replied = message.reply_to_message_id
    ? byId.get(message.reply_to_message_id)
    : undefined;
  const isMine = message.sender.id === myUserId;
  return {
    id: message.id,
    author: personFromUser(message.sender),
    body: message.deleted_at ? undefined : message.body || undefined,
    sharedPostId:
      !message.deleted_at &&
      message.metadata?.type === 'post_share' &&
      typeof message.metadata.post_id === 'string'
        ? message.metadata.post_id
        : undefined,
    createdAt: messageTime(message.created_at),
    isMine,
    status: isMine ? status : undefined,
    edited: Boolean(message.edited_at) && !message.deleted_at,
    deleted: Boolean(message.deleted_at),
    pinned: Boolean(message.pinned_at),
    replyTo: message.reply_to_message_id
      ? {
          author: replied ? displayName(replied.sender) : '',
          body: !replied
            ? 'Original message'
            : replied.deleted_at
              ? 'Message deleted'
              : replied.body || 'Attachment',
        }
      : undefined,
    reactions: message.reactions,
    attachments: message.deleted_at
      ? undefined
      : message.attachments.map(attachment => ({
          kind: attachment.kind,
          title: attachment.name || attachmentTitles[attachment.kind],
          subtitle:
            formatSize(attachment.size) || attachmentTitles[attachment.kind],
        })),
  };
};
