import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AdminDashboard } from '../features/admin/screens/AdminDashboard';
import { AdminChatListScreen } from '../features/admin/screens/AdminChatListScreen';
import { AdminChatDetailScreen } from '../features/admin/screens/AdminChatDetailScreen';

const Stack = createNativeStackNavigator();

export const AdminNavigator = () => {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
            <Stack.Screen name="AdminChatList" component={AdminChatListScreen} />
            <Stack.Screen name="AdminChatDetail" component={AdminChatDetailScreen} />
        </Stack.Navigator>
    );
};
