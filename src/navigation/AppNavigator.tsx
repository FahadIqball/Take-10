import React, { useEffect, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '../features/auth/screens/LoginScreen';
import { SignUpScreen } from '../features/auth/screens/SignUpScreen';
import { HelpScreen } from '../features/support/screens/HelpScreen';
import { ResetPasswordScreen } from '../features/auth/screens/ResetPasswordScreen';
import { FAQScreen } from '../features/support/screens/FAQScreen';
import { TroubleshootingScreen } from '../features/support/screens/TroubleshootingScreen';
import { FeedbackScreen } from '../features/support/screens/FeedbackScreen';
import { FeedbackSuccessScreen } from '../features/support/screens/FeedbackSuccessScreen';
import { LoadingScreen } from '../shared/screens/LoadingScreen';
import { PhoneVerificationScreen } from '../features/auth/screens/PhoneVerificationScreen';
import { OTPVerificationScreen } from '../features/auth/screens/OTPVerificationScreen';
import { ChatScreen } from '../features/support/screens/ChatScreen';
import { DirectChatScreen } from '../features/messages/screens/DirectChatScreen';
import { UserSearchScreen } from '../features/messages/screens/UserSearchScreen';
import { FriendsScreen } from '../features/social/screens/FriendsScreen';
import { CreateGroupScreen } from '../features/messages/screens/CreateGroupScreen';
import { GroupChatScreen } from '../features/messages/screens/GroupChatScreen';
import { GroupDetailsScreen } from '../features/messages/screens/GroupDetailsScreen';
import { PrivacySettingsScreen } from '../features/settings/screens/PrivacySettingsScreen';
import { FeedScreen } from '../features/feed/screens/FeedScreen';
import { PostDetailScreen } from '../features/feed/screens/PostDetailScreen';
import { CreatePostScreen } from '../features/feed/screens/CreatePostScreen';
import { MediaViewerScreen } from '../features/feed/screens/MediaViewerScreen';
import { DrawerNavigator } from './DrawerNavigator';
import { AdminNavigator } from './AdminNavigator';
import { NotificationsScreen } from '../features/social/screens/NotificationsScreen';
import { MessagesListScreen } from '../features/messages/screens/MessagesListScreen';
import { ProfileScreen } from '../features/social/screens/ProfileScreen';
import { ReelsScreen } from '../features/feed/screens/ReelsScreen';
import { SearchScreen } from '../features/social/screens/SearchScreen';
import { RootStackParamList } from './navigation';
import { authService } from '../shared/services/AuthService';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator = () => {
    const [isInitializing, setIsInitializing] = useState(true);
    const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList>('Login');

    useEffect(() => {
        const unsubscribe = authService.onAuthStateChanged(async (user: any) => {
            if (user) {
                try {
                    const role = await authService.getUserRole(user.uid);
                    setInitialRoute(role === 'admin' ? 'AdminApp' : 'MainApp');
                } catch (error) {
                    setInitialRoute('Login');
                }
            } else {
                setInitialRoute('Login');
            }
            setIsInitializing(false);
        });

        return unsubscribe;
    }, []);

    if (isInitializing) {
        return null; // Brief wait for Firebase to check current session
    }

    return (
        <Stack.Navigator
            initialRouteName={initialRoute}
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="SignUp" component={SignUpScreen} />
            <Stack.Screen name="Help" component={HelpScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
            <Stack.Screen name="FAQ" component={FAQScreen} />
            <Stack.Screen name="Troubleshooting" component={TroubleshootingScreen} />
            <Stack.Screen name="Feedback" component={FeedbackScreen} />
            <Stack.Screen name="FeedbackSuccess" component={FeedbackSuccessScreen} />
            <Stack.Screen name="Loading" component={LoadingScreen} options={{ headerShown: false }} />
            <Stack.Screen name="PhoneVerification" component={PhoneVerificationScreen} />
            <Stack.Screen name="OTPVerification" component={OTPVerificationScreen} />
            <Stack.Screen name="Chat" component={ChatScreen} />
            <Stack.Screen name="DirectChat" component={DirectChatScreen} />
            <Stack.Screen name="UserSearch" component={UserSearchScreen} />
            <Stack.Screen name="Friends" component={FriendsScreen} />
            <Stack.Screen name="CreateGroup" component={CreateGroupScreen} />
            <Stack.Screen name="GroupChat" component={GroupChatScreen} />
            <Stack.Screen name="GroupDetails" component={GroupDetailsScreen} />
            <Stack.Screen name="PrivacySettings" component={PrivacySettingsScreen} />
            <Stack.Screen name="Feed" component={FeedScreen} />
            <Stack.Screen name="PostDetail" component={PostDetailScreen} />
            <Stack.Screen name="MediaViewer" component={MediaViewerScreen} />
            <Stack.Screen name="CreatePost" component={CreatePostScreen} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
            <Stack.Screen name="MessagesList" component={MessagesListScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="Reels" component={ReelsScreen} />
            <Stack.Screen name="Search" component={SearchScreen} />
            <Stack.Screen name="MainApp" component={DrawerNavigator} />
            <Stack.Screen name="AdminApp" component={AdminNavigator} />
        </Stack.Navigator>
    );
};
