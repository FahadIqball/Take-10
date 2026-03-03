import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { chatService } from '../../../shared/services/ChatService';
import { authService } from '../../../shared/services/AuthService';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { BackButton } from '../../../shared/components/BackButton';
import { PageTitle } from '../../../shared/components/Typography';
import { ConversationItem } from '../../../shared/components/ConversationItem';
import { GroupListItem } from '../../../shared/components/GroupListItem';
import { groupChatService } from '../../../shared/services/GroupChatService';
import { Typography } from '../../../shared/components/Typography';
import Icon from 'react-native-vector-icons/Ionicons';

export const MessagesListScreen = ({ navigation }: any) => {
    const [conversations, setConversations] = useState<any[]>([]);
    const [groups, setGroups] = useState<any[]>([]);
    const [activeTab, setActiveTab] = useState<'direct' | 'groups'>('direct');
    const [supportMetadata, setSupportMetadata] = useState<any>(null);
    const currentUser = authService.getCurrentUser();

    useEffect(() => {
        if (!currentUser) return;

        // Subscribe to direct message conversations
        const unsubConversations = chatService.subscribeToUserConversations(currentUser.uid, (data) => {
            setConversations(data);
        });

        // Subscribe to support chat metadata
        const unsubSupport = chatService.subscribeToSupportMetadata(currentUser.uid, (data) => {
            setSupportMetadata(data);
        });

        // Subscribe to groups
        const unsubGroups = groupChatService.subscribeToUserGroups((data) => {
            setGroups(data);
        });

        return () => {
            unsubConversations();
            unsubSupport();
            unsubGroups();
        };
    }, [currentUser]);

    const renderSupportItem = () => (
        <ConversationItem
            title="Help & Support"
            lastMessage={supportMetadata?.lastMessage || 'Contact our support team'}
            timestamp={supportMetadata?.timestamp ? new Date(supportMetadata.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : undefined}
            unreadCount={supportMetadata?.unreadByUser ? 1 : 0}
            onPress={() => navigation.navigate('Chat')}
            isSupport={true}
        />
    );

    const renderDirectItem = ({ item }: any) => (
        <ConversationItem
            title={item.otherUserName || 'Anonymous'}
            lastMessage={item.lastMessage}
            timestamp={item.timestamp ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : undefined}
            unreadCount={item.unreadCount}
            onPress={() => navigation.navigate('DirectChat', {
                otherUserId: item.otherUserId,
                otherUserName: item.otherUserName
            })}
        />
    );

    const renderGroupItem = ({ item }: any) => (
        <GroupListItem 
            name={item.name}
            lastMessage={item.lastMessage}
            lastMessageTime={item.lastMessageTime}
            onPress={() => navigation.navigate('GroupChat', { groupId: item.id, groupName: item.name })}
        />
    );

    return (
        <SafeAreaView style={styles.container}>
            <BackButton />

            <View style={styles.header}>
                <PageTitle style={styles.titleOverride}>Messages</PageTitle>
                <View style={styles.headerActions}>
                    <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => navigation.navigate('Friends')}
                    >
                        <Icon name="people" size={scale(28)} color={Colors.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => navigation.navigate('UserSearch')}
                    >
                        <Icon name="person-add" size={scale(28)} color={Colors.primary} />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.tabsContainer}>
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'direct' && styles.activeTab]}
                    onPress={() => setActiveTab('direct')}
                >
                    <Typography variant="h4" color={activeTab === 'direct' ? Colors.primary : Colors.textSecondary}>
                        Private
                    </Typography>
                </TouchableOpacity>
                <TouchableOpacity 
                    style={[styles.tab, activeTab === 'groups' && styles.activeTab]}
                    onPress={() => setActiveTab('groups')}
                >
                    <Typography variant="h4" color={activeTab === 'groups' ? Colors.primary : Colors.textSecondary}>
                        Groups
                    </Typography>
                </TouchableOpacity>
            </View>

            <View style={{ flex: 1 }}>
                <FlatList
                    data={activeTab === 'direct' ? conversations : groups}
                    keyExtractor={(item) => item.id || item.otherUserId}
                    renderItem={activeTab === 'direct' ? renderDirectItem : renderGroupItem}
                    ListHeaderComponent={
                        activeTab === 'direct' ? (
                            <View style={styles.listHeader}>
                                {renderSupportItem()}
                                {conversations.length > 0 && <Text style={styles.sectionTitle}>Direct Messages</Text>}
                            </View>
                        ) : null
                    }
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Icon name={activeTab === 'direct' ? "chatbox-ellipses-outline" : "people-outline"} size={scale(60)} color="rgba(255,255,255,0.1)" />
                            <Text style={styles.emptyText}>
                                {activeTab === 'direct' ? 'No private messages yet' : 'No groups joined yet'}
                            </Text>
                            {activeTab === 'groups' && (
                                <TouchableOpacity
                                    style={styles.startBtn}
                                    onPress={() => navigation.navigate('CreateGroup')}
                                >
                                    <Text style={styles.startBtnText}>Create a Group</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    }
                />
                {activeTab === 'groups' && groups.length > 0 && (
                    <TouchableOpacity 
                        style={styles.fab}
                        onPress={() => navigation.navigate('CreateGroup')}
                    >
                        <Icon name="add" size={30} color="#FFF" />
                    </TouchableOpacity>
                )}
            </View>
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
        position: 'relative',
    },
    titleOverride: {
        marginBottom: verticalScale(10),
    },
    headerActions: {
        position: 'absolute',
        right: scale(20),
        top: verticalScale(110),
        flexDirection: 'row',
    },
    actionBtn: {
        marginLeft: scale(15),
    },
    tabsContainer: {
        flexDirection: 'row',
        paddingHorizontal: scale(20),
        marginBottom: verticalScale(15),
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    tab: {
        paddingVertical: verticalScale(10),
        marginRight: scale(25),
    },
    activeTab: {
        borderBottomWidth: 2,
        borderBottomColor: Colors.primary,
    },
    listContent: {
        paddingHorizontal: scale(20),
        paddingBottom: verticalScale(80),
    },
    listHeader: {
        marginBottom: verticalScale(5),
    },
    sectionTitle: {
        color: Colors.textSecondary,
        fontSize: scale(13),
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginTop: verticalScale(10),
        marginBottom: verticalScale(15),
    },
    emptyContainer: {
        marginTop: verticalScale(100),
        alignItems: 'center',
    },
    emptyText: {
        color: 'rgba(255,255,255,0.2)',
        fontSize: scale(18),
        fontWeight: '700',
        marginTop: verticalScale(15),
    },
    startBtn: {
        marginTop: verticalScale(20),
        backgroundColor: Colors.primary,
        paddingHorizontal: scale(25),
        paddingVertical: verticalScale(12),
        borderRadius: scale(25),
    },
    startBtnText: {
        color: '#FFFFFF',
        fontWeight: '900',
        fontSize: scale(16),
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
    }
});
