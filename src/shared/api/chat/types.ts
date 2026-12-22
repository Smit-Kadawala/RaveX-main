export type ChatUser = {
  id: string;
  handle: string;
  display_name: string;
  avatar: string;
};

export type MemberRole = 'owner' | 'admin' | 'member';

export type ConversationMember = ChatUser & {
  role: MemberRole;
  joined_at: string;
};

export type RequestStatus = 'pending' | 'accepted' | 'rejected';

export type MessagePreview = {
  id: string;
  body: string;
  sender_id: string;
  created_at: string;
  deleted: boolean;
  attachment_count: number;
};

export type Conversation = {
  id: string;
  kind: 'direct' | 'group';
  title: string;
  description: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  members?: ConversationMember[];
  member_count: number;
  unread_count: number;
  marked_unread: boolean;
  muted: boolean;
  pinned_at: string | null;
  archived_at: string | null;
  request_status: RequestStatus;
  peer?: ChatUser;
  last_message: MessagePreview | null;
};

export type AttachmentKind = 'image' | 'video' | 'audio' | 'file';

export type MessageAttachment = {
  kind: AttachmentKind;
  url: string;
  name?: string;
  size?: number;
  metadata?: Record<string, unknown>;
};

export type MessageReaction = { emoji: string; count: number; mine: boolean };

export type Message = {
  id: string;
  conversation_id: string;
  sender: ChatUser;
  client_message_id?: string;
  body: string;
  metadata: Record<string, unknown>;
  created_at: string;
  edited_at?: string;
  deleted_at?: string;
  reply_to_message_id?: string;
  attachments: MessageAttachment[];
  reactions: MessageReaction[];
  pinned_at?: string;
};

export type SendMessagePayload = {
  body: string;
  client_message_id: string;
  reply_to_message_id?: string;
  metadata?: Record<string, unknown>;
};

export type CreateConversationPayload = {
  kind: Conversation['kind'];
  title?: string;
  member_ids: string[];
};

export type UnreadTotals = {
  unread_conversations: number;
  unread_messages: number;
  pending_requests: number;
};

/** Event types published on GET /conversations/{id}/events. */
export type ChatEventType =
  | 'message.created'
  | 'message.updated'
  | 'message.deleted'
  | 'message.read'
  | 'message.pinned'
  | 'reaction.updated'
  | 'typing.updated'
  | 'presence.updated';

export type ChatEvent = {
  type: ChatEventType;
  created_at: string;
  payload: {
    conversation_id: string;
    message_id?: string;
    sender_id?: string;
    user_id?: string;
    active?: boolean;
  };
};
