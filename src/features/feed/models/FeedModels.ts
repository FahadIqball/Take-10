export interface User {
  id: string;
  name: string;
  avatar: string;
  isOnline?: boolean;
}

export interface Story {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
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
  userAvatar: string;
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
  userAvatar: string;
  timestamp: string;
  content: string;
  media?: {
    type: 'image' | 'video';
    url: string;
  };
  reactions: PostReaction[];
  reactionSummary: string; // e.g., "Liked by Scott Humble and 155 others"
  commentsCount: number;
  latestComments: Comment[];
  privacy: 'public' | 'friends' | 'private';
  location?: string;
  taggedUsers?: string[];
  currentUserReaction?: ReactionType | null;
}
