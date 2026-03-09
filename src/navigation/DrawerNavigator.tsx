import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { HomeScreen } from '../features/home/screens/HomeScreen';
import { FeedScreen } from '../features/feed/screens/FeedScreen';
import { ReelsScreen } from '../features/feed/screens/ReelsScreen';
import { FriendsScreen } from '../features/social/screens/FriendsScreen';
import { NotificationsScreen } from '../features/social/screens/NotificationsScreen';
import { ProfileScreen } from '../features/social/screens/ProfileScreen';
import { MessagesListScreen } from '../features/messages/screens/MessagesListScreen';
import { DrawerMenu } from '../shared/components/DrawerMenu';
import { useTheme } from '../shared/theme/ThemeProvider';

const Drawer = createDrawerNavigator();

export const DrawerNavigator = () => {
    const { colors } = useTheme();
    return (
        <Drawer.Navigator
            drawerContent={(props) => <DrawerMenu {...props} />}
            initialRouteName="Feed"
            screenOptions={{
                headerShown: false,
                drawerStyle: {
                    width: '85%',
                    backgroundColor: colors.background,
                },
            }}
        >
            <Drawer.Screen name="Feed" component={FeedScreen} />
            <Drawer.Screen name="Reels" component={ReelsScreen} />
            <Drawer.Screen name="Friends" component={FriendsScreen} />
            <Drawer.Screen name="Notifications" component={NotificationsScreen} />
            <Drawer.Screen name="Profile" component={ProfileScreen} />
            <Drawer.Screen name="MessagesList" component={MessagesListScreen} />
            <Drawer.Screen name="Dashboard" component={HomeScreen} />
        </Drawer.Navigator>
    );
};
