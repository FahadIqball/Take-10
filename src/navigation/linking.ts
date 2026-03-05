import { LinkingOptions } from '@react-navigation/native';
import { RootStackParamList } from './navigation';

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: ['takesio://', 'https://takesio.com'],
  config: {
    screens: {
      Login: 'login',
      Chat: 'support-chat',
      DirectChat: 'chat/:otherUserId/:otherUserName',
      AdminApp: {
        screens: {
          AdminChatDetail: 'admin/chat/:userId/:userName',
        },
      },
      MainApp: 'dashboard',
      PostDetail: 'post/:postId',
    },
  },
};
