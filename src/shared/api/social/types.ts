export type CursorPage<T> = { items: T[]; next_cursor?: string | null };

export type PaginationParams = { limit?: number; cursor?: string };

export type Media = {
  kind: 'image' | 'video';
  url: string;
  thumbnail_url?: string;
  width?: number;
  height?: number;
  duration_ms?: number;
  metadata?: Record<string, unknown>;
};

export type PostAuthor = {
  id: string;
  handle: string;
  display_name: string;
  avatar?: string | null;
};

export type PostVisibility = 'public' | 'followers' | 'private';

export type Post = {
  id: string;
  body?: string | null;
  visibility: PostVisibility;
  media: Media[];
  like_count?: number;
  comment_count?: number;
  liked?: boolean;
  saved?: boolean;
  created_at: string;
  author?: PostAuthor;
};

export type Comment = {
  id: string;
  post_id: string;
  author: PostAuthor;
  body: string;
  parent_id?: string | null;
  created_at: string;
  updated_at: string;
  like_count: number;
  liked: boolean;
};

export type CreatePostPayload = {
  body?: string;
  visibility: PostVisibility;
  metadata?: Record<string, unknown>;
  media?: Media[];
};

export type UpdatePostPayload = Partial<Pick<Post, 'body' | 'visibility'>>;

export type CreateCommentPayload = {
  body: string;
  parent_id?: string | null;
};

export type ReportReason =
  | 'spam'
  | 'harassment'
  | 'hate'
  | 'violence'
  | 'sexual'
  | 'self_harm'
  | 'illegal'
  | 'other';

export type CreateReportPayload = {
  target_type: 'post' | 'comment' | 'user';
  target_id: string;
  reason: ReportReason;
  details?: string;
};

export type BlockedUser = {
  id: string;
  handle: string;
  display_name: string;
};

export type SafetyReportCategory =
  | 'child_sexual_abuse_exploitation'
  | 'suspected_child_sexual_abuse_material'
  | 'grooming_or_inappropriate_contact'
  | 'inappropriate_content_involving_minors'
  | 'harassment_or_abuse'
  | 'other_safety_concern';

export type CreateSafetyReportPayload = {
  category: SafetyReportCategory;
  description: string;
  related_type?: 'user' | 'post' | 'reel' | 'message';
  related_id?: string;
  source: 'safety_support' | 'profile' | 'post' | 'reel' | 'message';
};

export type SafetyReportReceipt = {
  report_id?: string;
  status: 'received';
};

export type Notification = {
  id: string;
  kind: string;
  actor?: PostAuthor | null;
  resource_id?: string | null;
  created_at: string;
  read_at?: string | null;
};

export type NotificationActivityActor = {
  id: string;
  handle: string;
  display_name: string;
  avatar: string;
};

export type NotificationActivity = {
  id: string;
  type: string;
  actors: NotificationActivityActor[];
  actor_count: number;
  others_count: number;
  text: string;
  post: {
    id: string;
    thumbnail_url: string;
    media_kind: string;
  } | null;
  comment: {
    id: string;
    post_id: string;
    body: string;
  } | null;
  is_following_actor: boolean;
  is_read: boolean;
  created_at: string;
};

export type NotificationActivitySection = {
  key: string;
  title: string;
  items: NotificationActivity[];
};

export type NotificationActivityResponse = {
  sections: NotificationActivitySection[];
  unread_count: number;
  next_cursor?: string | null;
};

export type ConnectionType = 'followers' | 'following';

export type Connection = {
  id: string;
  handle: string;
  display_name: string;
  avatar_url: string;
  verified: boolean;
  is_following: boolean;
};
