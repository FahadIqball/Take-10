import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { HomeScreen } from '../features/home/screens/HomeScreen';
import { MessagesListScreen } from '../features/messages/screens/MessagesListScreen';
import { Colors } from '../shared/theme/colors';
import { FeedScreen } from '../features/feed/screens/FeedScreen';
import { DrawerMenu } from '../shared/components/DrawerMenu';

const Drawer = createDrawerNavigator();

export const DrawerNavigator = () => {
    return (
        <Drawer.Navigator
            drawerContent={(props) => <DrawerMenu {...props} />}
            screenOptions={{
                headerShown: false,
                drawerStyle: {
                    backgroundColor: Colors.darkPurple || '#1A1A2E',
                    width: '75%',
                },
                overlayColor: 'transparent',
            }}
        >
            <Drawer.Screen name="Dashboard" component={HomeScreen} />
            <Drawer.Screen name="Feed" component={FeedScreen} />
            <Drawer.Screen name="Messages" component={MessagesListScreen} />
        </Drawer.Navigator>
    );
};
