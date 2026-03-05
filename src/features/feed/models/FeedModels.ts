export interface User {
  id: string;
  name: string;
  avatar?: string | null;
  isOnline?: boolean;
}

export interface Story {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string | null;
  imageUrl: string;
  isSeen?: boolean;
}

export type ReactionType = 'like' | 'love' | 'care' | 'haha' | 'wow' | 'sad' | 'angry';

export interface PostReaction {
  type: ReactionType;
  count: number;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string | null;
  text: string;
  timestamp: string;
  likes: number;
  hasBadge?: string;
  replies?: Comment[];
}

export interface FeedPost {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string | null;
  timestamp: string;
  content: string;
  media?: {
    type: 'image' | 'video';
    url: string;
  };
  reactions: PostReaction[];
  reactionSummary: string; // e.g., "Liked by Scott Humble and 155 others"
  commentsCount: number;
  sharesCount: number;
  latestComments: Comment[];
  privacy: 'public' | 'friends' | 'private';
  location?: string;
  taggedUsers?: string[];
  currentUserReaction?: ReactionType | null;
  sharedPostId?: string;
  sharedPost?: FeedPost;
}
