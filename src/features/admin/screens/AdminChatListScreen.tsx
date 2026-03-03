import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView, Image } from 'react-native';
import { chatService } from '../../../shared/services/ChatService';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { BackButton } from '../../../shared/components/BackButton';
import { PageTitle } from '../../../shared/components/Typography';
import Icon from 'react-native-vector-icons/Ionicons';

import { authService } from '../../../shared/services/AuthService';

export const AdminChatListScreen = ({ navigation }: any) => {
    const [chats, setChats] = useState<any[]>([]);

    useEffect(() => {
        const unsubscribe = chatService.subscribeToAllChats((updatedChats) => {
            setChats(updatedChats);
        });
        return unsubscribe;
    }, []);

    const handleSignOut = async () => {
        await authService.signOut();
        navigation.navigate('Login');
    };

    const renderItem = ({ item }: any) => (
        <TouchableOpacity
            style={styles.chatItem}
            activeOpacity={0.7}
            onPress={() => navigation.navigate('AdminChatDetail', { userId: item.userId, userName: item.metadata?.userName })}
        >
            <View style={styles.avatarContainer}>
                <View style={styles.avatar}>
                    <Icon name="person" size={scale(24)} color="#FFFFFF" />
                </View>
                {item.metadata?.unreadByAdmin && <View style={styles.unreadDot} />}
            </View>

            <View style={styles.chatInfo}>
                <View style={styles.nameRow}>
                    <Text style={styles.userName} numberOfLines={1}>
                        {item.metadata?.userName || 'Anonymous'}
                    </Text>
                    <Text style={styles.timeText}>
                        {item.metadata?.timestamp ? new Date(item.metadata.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </Text>
                </View>
                <Text style={styles.lastMessage} numberOfLines={1}>
                    {item.metadata?.lastMessage || 'No messages yet'}
                </Text>
            </View>

            <Icon name="chevron-forward" size={scale(20)} color="rgba(255,255,255,0.3)" />
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <BackButton />

            <View style={styles.header}>
                <PageTitle style={styles.titleOverride}>Support Tickets</PageTitle>
                <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
                    <Icon name="log-out-outline" size={scale(28)} color="#FF4D4D" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={chats}
                keyExtractor={(item) => item.userId}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Icon name="chatbubbles-outline" size={scale(60)} color="rgba(255,255,255,0.1)" />
                        <Text style={styles.emptyText}>No active chats</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        paddingTop: verticalScale(100),
        alignItems: 'center',
    },
    titleOverride: {
        marginBottom: verticalScale(20),
    },
    listContent: {
        paddingHorizontal: scale(20),
        paddingBottom: verticalScale(20),
    },
    chatItem: {
        flexDirection: 'row',
        padding: scale(15),
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: scale(20),
        marginBottom: verticalScale(12),
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    avatarContainer: {
        position: 'relative',
        marginRight: scale(15),
    },
    avatar: {
        width: scale(50),
        height: scale(50),
        borderRadius: scale(25),
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    unreadDot: {
        position: 'absolute',
        top: 0,
        right: 0,
        width: scale(14),
        height: scale(14),
        borderRadius: scale(7),
        backgroundColor: '#26D46C',
        borderWidth: 2,
        borderColor: Colors.background,
    },
    logoutButton: {
        position: 'absolute',
        right: scale(25),
        top: verticalScale(105),
    },
    chatInfo: {
        flex: 1,
        marginRight: scale(10),
    },
    nameRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: verticalScale(2),
    },
    userName: {
        fontSize: scale(17),
        fontWeight: '900',
        color: '#FFFFFF',
        flex: 1,
    },
    timeText: {
        fontSize: scale(12),
        color: 'rgba(255,255,255,0.4)',
        fontWeight: '600',
    },
    lastMessage: {
        fontSize: scale(14),
        color: 'rgba(255,255,255,0.6)',
        fontWeight: '500',
    },
    emptyContainer: {
        marginTop: verticalScale(100),
        alignItems: 'center',
    },
    emptyText: {
        color: 'rgba(255,255,255,0.4)',
        fontSize: scale(18),
        fontWeight: '700',
        marginTop: verticalScale(15),
    },
});
