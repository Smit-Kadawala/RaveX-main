import type { ImageSourcePropType } from 'react-native';
import type { AttachmentKind } from '$api/chat';

export type ChatPerson = {
  id: string;
  name: string;
  handle?: string;
  subtitle?: string;
  avatar?: ImageSourcePropType;
  accent?: string;
  isGroup?: boolean;
};

export type ChatConversation = ChatPerson & {
  lastMessage: string;
  timestamp: string;
  unreadCount?: number;
  markedUnread?: boolean;
  muted?: boolean;
  pinned?: boolean;
};

export type MessageStatus = 'sending' | 'failed' | 'sent' | 'read';

export type ChatMessage = {
  id: string;
  author: ChatPerson;
  body?: string;
  sharedPostId?: string;
  createdAt: string;
  isMine?: boolean;
  status?: MessageStatus;
  edited?: boolean;
  deleted?: boolean;
  pinned?: boolean;
  replyTo?: { author: string; body: string };
  reactions?: { emoji: string; count: number; mine: boolean }[];
  attachments?: { title: string; subtitle: string; kind: AttachmentKind }[];
};
