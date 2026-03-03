import { FeedPost, Story, User } from '../models/FeedModels';

export const currentUser: User = {
  id: 'u1',
  name: 'Fahad Iqbal',
  avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
  isOnline: true,
};

export const stories: Story[] = [
  {
    id: 's1',
    userId: 'u1',
    userName: 'Add to Story',
    userAvatar: currentUser.avatar,
    imageUrl: currentUser.avatar,
  },
  {
    id: 's2',
    userId: 'u2',
    userName: 'Vidi Raut',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1583394238712-0f08a50a50a5?w=400&h=700&fit=crop',
  },
  {
    id: 's3',
    userId: 'u3',
    userName: 'Rakesh Shetty',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400&h=700&fit=crop',
  },
  {
    id: 's4',
    userId: 'u4',
    userName: 'Abani Babu',
    userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=700&fit=crop',
  },
];

export const dummyPosts: FeedPost[] = [
  {
    id: 'p1',
    userId: 'u5',
    userName: 'Devan Mastry',
    userAvatar: 'https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?w=200&h=200&fit=crop',
    timestamp: '1h · Mumbai, Maharashtra · 🌎',
    content: 'Old is Gold...!! ❤️ 😍',
    media: {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&q=80',
    },
    reactions: [
      { type: 'like', count: 120 },
      { type: 'love', count: 45 },
    ],
    reactionSummary: 'Liked by Scott Humble and 155 others',
    commentsCount: 4,
    latestComments: [],
    privacy: 'public',
    taggedUsers: ['Mahesh Joshi'],
  },
  {
    id: 'p2',
    userId: 'u6',
    userName: 'Tejas Phapale',
    userAvatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=200&h=200&fit=crop',
    timestamp: '5 m · Delhi · 🌎',
    content: 'updated his profile photo',
    media: {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=800&q=80',
    },
    reactions: [
      { type: 'like', count: 85 },
      { type: 'love', count: 12 },
      { type: 'haha', count: 3 },
    ],
    reactionSummary: 'You, Rakesh Shetty and 100 others',
    commentsCount: 42,
    latestComments: [
      {
        id: 'c1',
        userId: 'u7',
        userName: 'T Khan',
        userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop',
        text: 'Iran had learnt from the Iraq war when army was purged of officers and leadership due to the revolution...',
        timestamp: '4h',
        likes: 32,
        hasBadge: 'Top fan',
      },
      {
        id: 'c2',
        userId: 'u8',
        userName: 'Assad Ullah',
        userAvatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
        text: 'Obviously China and Russia ... May be NC',
        timestamp: '4h',
        likes: 13,
        replies: [
          {
            id: 'c2r1',
            userId: 'u10',
            userName: 'Firdous Faris',
            userAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop',
            text: 'Assad Ullah and Pakistan fr...',
            timestamp: '4h',
            likes: 0,
          }
        ]
      },
      {
        id: 'c3',
        userId: 'u11',
        userName: 'Farooq Azam',
        userAvatar: 'https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?w=100&h=100&fit=crop',
        text: 'Iran has Decentralized Mosaic Defense. It doesn\'t really depend on one leader and military general..',
        timestamp: '3h',
        likes: 3,
      }
    ],
    privacy: 'public',
  },
  {
    id: 'p3',
    userId: 'u9',
    userName: 'Brooklyn Simmons',
    userAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&h=200&fit=crop',
    timestamp: '1d · 🌎',
    content: 'Brooklyn Simmons is in Dubai',
    media: {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80',
    },
    reactions: [
      { type: 'like', count: 205 },
    ],
    reactionSummary: 'You, Amir Kale and 205 others',
    commentsCount: 17,
    latestComments: [],
    privacy: 'public',
  },
];
