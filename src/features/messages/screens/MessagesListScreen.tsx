import React, { useEffect, useState } from 'react';
import database from '@react-native-firebase/database';
import { 
    View, 
    Text, 
    FlatList, 
    TouchableOpacity, 
    StyleSheet, 
    Image, 
    TextInput,
    StatusBar,
    ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { chatService } from '../../../shared/services/ChatService';
import { authService } from '../../../shared/services/AuthService';
import { socialService } from '../../../shared/services/SocialService';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Avatar } from '../../../shared/components/Avatar';
import { groupChatService } from '../../../shared/services/GroupChatService';

// Dummy data for stories to match the image
const DUMMY_STORIES = [
    { id: '1', name: 'CH Abdullah', hasStory: true, image: 'https://randomuser.me/api/portraits/men/1.jpg' },
    { id: '2', name: 'Muhammad', hasStory: true, image: 'https://randomuser.me/api/portraits/men/2.jpg' },
    { id: '3', name: 'Hasan', hasStory: true, image: 'https://randomuser.me/api/portraits/men/3.jpg' },
    { id: '4', name: 'Uzair', hasStory: false, image: 'https://randomuser.me/api/portraits/men/4.jpg' },
    { id: '5', name: 'Ramzan', hasStory: false, image: 'https://randomuser.me/api/portraits/men/5.jpg' },
];

export const MessagesListScreen = ({ navigation }: any) => {
    const [conversations, setConversations] = useState<any[]>([]);
    const [friends, setFriends] = useState<any[]>([]);
    const [supportMetadata, setSupportMetadata] = useState<any>(null);
    const [currentUserProfile, setCurrentUserProfile] = useState<any>(null);
    const currentUser = authService.getCurrentUser();

    useEffect(() => {
        if (!currentUser) return;

        // Sub to self profile for up-to-date avatar
        const selfRef = database().ref(`/public_profiles/${currentUser.uid}`);
        const unsubProfile = selfRef.on('value', (snap) => {
            setCurrentUserProfile(snap.val());
        });

        const unsubConversations = chatService.subscribeToUserConversations(currentUser.uid, (data) => {
            setConversations(data);
        });

        const unsubFriends = socialService.subscribeToFriendsList((data) => {
            setFriends(data);
        });

        const unsubSupport = chatService.subscribeToSupportMetadata(currentUser.uid, (data) => {
            setSupportMetadata(data);
        });

        return () => {
            selfRef.off('value', unsubProfile);
            unsubConversations();
            unsubFriends();
            unsubSupport();
        };
    }, [currentUser]);

    const renderHeader = () => (
        <View>
            <View style={styles.topHeader}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Icon name="chevron-back" size={scale(28)} color="#000" />
                    </TouchableOpacity>
                    <Text style={styles.messengerLogo}>messenger</Text>
                </View>
                <View style={styles.headerIcons}>
                    <TouchableOpacity style={styles.headerIconCircle}>
                        <MaterialCommunityIcon name="pencil" size={scale(22)} color="#000" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.headerIconCircle}>
                        <Icon name="camera" size={scale(22)} color="#000" />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.searchContainer}>
                <View style={styles.searchBar}>
                    <View style={styles.aiCircle}>
                        <View style={styles.aiRing} />
                    </View>
                    <TextInput 
                        placeholder="Ask Meta AI or Search" 
                        placeholderTextColor="#65676B"
                        style={styles.searchInput}
                    />
                </View>
            </View>

            <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                contentContainerStyle={styles.storiesContent}
                style={styles.storiesContainer}
            >
                <TouchableOpacity style={styles.storyItem}>
                    <View style={styles.songBubbleContainer}>
                        <View style={styles.songBubble}>
                            <Text style={styles.songBubbleText}>Share a song</Text>
                        </View>
                        <View style={styles.songBubbleTail} />
                    </View>
                    <View style={styles.storyAvatarContainer}>
                        <Avatar 
                            uri={currentUserProfile?.photoURL || currentUser?.photoURL} 
                            size={65} 
                        />
                        <View style={styles.addStoryBtn}>
                            <Icon name="add" size={scale(16)} color="#000" />
                        </View>
                    </View>
                    <Text style={[styles.storyName, { marginTop: 4 }]}>Create story</Text>
                </TouchableOpacity>

                {DUMMY_STORIES.map((story) => (
                    <TouchableOpacity key={story.id} style={styles.storyItem}>
                         <View style={styles.spacer} />
                        <View style={styles.storyAvatarContainer}>
                            <Avatar 
                                uri={story.image} 
                                size={65} 
                                hasRing={story.hasStory}
                                ringColor="#0084ff"
                            />
                        </View>
                        <Text style={styles.storyName} numberOfLines={2}>{story.name}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );

    const renderConversation = ({ item }: any) => {
        const isSupport = item.isSupport;
        return (
            <TouchableOpacity 
                style={styles.conversationItem}
                onPress={() => isSupport ? navigation.navigate('Chat') : navigation.navigate('DirectChat', {
                    otherUserId: item.otherUserId,
                    otherUserName: item.otherUserName
                })}
            >
                <View style={styles.chatAvatarContainer}>
                    <Avatar 
                        uri={isSupport ? undefined : item.photoURL} 
                        size={60} 
                        showActiveIndicator={!isSupport && item.isOnline}
                    />
                </View>
                <View style={styles.chatInfo}>
                    <Text style={[styles.chatName, item.unreadCount > 0 && styles.unreadName]}>
                        {isSupport ? 'Help & Support' : item.otherUserName}
                    </Text>
                    <View style={styles.chatMetaRow}>
                        <Text style={[styles.chatLastMsg, item.unreadCount > 0 && styles.unreadMsg]} numberOfLines={1}>
                            {item.lastMessage || 'No messages yet'}
                        </Text>
                        <Text style={styles.chatTime}> · {item.timestamp ? new Date(item.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' }) : 'Feb 27'}</Text>
                    </View>
                </View>
                {item.unreadCount > 0 && <View style={styles.unreadDot} />}
            </TouchableOpacity>
        );
    };

    const combinedList = [
        ...(supportMetadata ? [{ ...supportMetadata, isSupport: true, otherUserName: 'Help & Support', otherUserId: 'support' }] : []),
        ...conversations
    ];

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar backgroundColor="#fff" barStyle="dark-content" />
            
            <FlatList
                data={combinedList}
                keyExtractor={(item) => item.id || item.otherUserId}
                renderItem={renderConversation}
                ListHeaderComponent={renderHeader}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />

            {/* Floating Meta AI Button */}
            <TouchableOpacity style={styles.floatingAiButton} activeOpacity={0.8}>
                <View style={styles.aiButtonCircle}>
                    <View style={styles.aiButtonInner} />
                </View>
            </TouchableOpacity>

            {/* Bottom Messenger-style Tab Bar */}
            <View style={styles.bottomTabBar}>
                <TouchableOpacity style={styles.tabItem}>
                    <View style={styles.badgeContainer}>
                        <Icon name="chatbubble" size={scale(24)} color="#0084ff" />
                        <View style={styles.tabBadge}>
                            <Text style={styles.tabBadgeText}>2</Text>
                        </View>
                    </View>
                    <Text style={[styles.tabLabel, { color: '#0084ff' }]}>Chats</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabItem}>
                    <View style={styles.dotContainer}>
                       <MaterialCommunityIcon name="card-account-details" size={scale(24)} color="#65676B" />
                       <View style={styles.tabDot} />
                    </View>
                    <Text style={styles.tabLabel}>Stories</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabItem}>
                   <View style={styles.dotContainer}>
                        <Icon name="notifications" size={scale(24)} color="#65676B" />
                        <View style={styles.tabDot} />
                    </View>
                    <Text style={styles.tabLabel}>Notifications</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabItem}>
                    <View style={styles.dotContainer}>
                        <Icon name="menu" size={scale(24)} color="#65676B" />
                        <View style={styles.tabDot} />
                    </View>
                    <Text style={styles.tabLabel}>Menu</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    topHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(5),
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    backBtn: {
        marginRight: scale(10),
    },
    messengerLogo: {
        fontSize: scale(38),
        fontWeight: 'bold',
        color: '#0084ff', 
        letterSpacing: -1.5,
    },
    headerIcons: {
        flexDirection: 'row',
    },
    headerIconCircle: {
        width: scale(38),
        height: scale(38),
        backgroundColor: '#F0F2F5',
        borderRadius: scale(19),
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: scale(12),
    },
    searchContainer: {
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(5),
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0F2F5',
        height: verticalScale(40),
        borderRadius: scale(20),
        paddingHorizontal: scale(12),
    },
    aiCircle: {
        width: scale(22),
        height: scale(22),
        borderRadius: scale(11),
        borderWidth: 2,
        borderColor: '#A459D1', 
        marginRight: scale(10),
    },
    aiRing: {
        flex: 1,
        borderRadius: scale(11),
        backgroundColor: 'transparent',
    },
    searchInput: {
        flex: 1,
        fontSize: scale(16),
        color: '#000',
        paddingVertical: 0,
    },
    storiesContainer: {
        marginVertical: verticalScale(10),
    },
    storiesContent: {
        paddingLeft: scale(16),
        paddingRight: scale(8),
        alignItems: 'flex-end',
    },
    storyItem: {
        alignItems: 'center',
        width: scale(75),
        marginRight: scale(12),
    },
    songBubbleContainer: {
        alignItems: 'center',
        marginBottom: -verticalScale(5),
    },
    songBubble: {
        backgroundColor: '#fff',
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(12),
        borderWidth: 1,
        borderColor: '#E4E6EB',
        elevation: 2,
    },
    songBubbleText: {
        fontSize: scale(10),
        color: '#65676B',
    },
    songBubbleTail: {
        width: 0,
        height: 0,
        backgroundColor: 'transparent',
        borderStyle: 'solid',
        borderLeftWidth: 4,
        borderRightWidth: 4,
        borderBottomWidth: 0,
        borderTopWidth: 6,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderTopColor: '#fff',
        marginTop: -1,
    },
    storyAvatarContainer: {
        position: 'relative',
    },
    storyAvatarNoRing: {
        width: scale(65),
        height: scale(65),
        borderRadius: scale(32.5),
        backgroundColor: '#F0F2F5',
    },
    blueRing: {
        width: scale(74),
        height: scale(74),
        borderRadius: scale(37),
        borderWidth: 3,
        borderColor: '#0084ff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    noRing: {
        width: scale(74),
        height: scale(74),
        borderRadius: scale(37),
        justifyContent: 'center',
        alignItems: 'center',
    },
    storyAvatarInner: {
        width: scale(64),
        height: scale(64),
        borderRadius: scale(32),
    },
    spacer: {
        height: verticalScale(18),
    },
    addStoryBtn: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#fff',
        borderRadius: scale(12),
        width: scale(24),
        height: scale(24),
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E4E6EB',
    },
    storyName: {
        fontSize: scale(12),
        color: '#65676B',
        textAlign: 'center',
        width: '100%',
        marginTop: verticalScale(5),
    },
    activeIndicator: {
        position: 'absolute',
        bottom: scale(3),
        right: scale(3),
        width: scale(15),
        height: scale(15),
        borderRadius: scale(7.5),
        backgroundColor: '#31A24C',
        borderWidth: 2,
        borderColor: '#fff',
    },
    listContent: {
        paddingBottom: verticalScale(100),
    },
    conversationItem: {
        flexDirection: 'row',
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(10),
        alignItems: 'center',
    },
    chatAvatarContainer: {
        position: 'relative',
    },
    chatAvatar: {
        width: scale(60),
        height: scale(60),
        borderRadius: scale(30),
    },
    chatInfo: {
        flex: 1,
        marginLeft: scale(14),
    },
    chatName: {
        fontSize: scale(17),
        fontWeight: '500',
        color: '#050505',
        marginBottom: verticalScale(2),
    },
    unreadName: {
        fontWeight: 'bold',
    },
    chatMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    chatLastMsg: {
        fontSize: scale(14),
        color: '#65676B',
        maxWidth: '70%',
    },
    unreadMsg: {
        color: '#000',
        fontWeight: 'bold',
    },
    chatTime: {
        fontSize: scale(14),
        color: '#65676B',
    },
    unreadDot: {
        width: scale(12),
        height: scale(12),
        borderRadius: scale(6),
        backgroundColor: '#0084ff',
        marginLeft: scale(10),
    },
    floatingAiButton: {
        position: 'absolute',
        bottom: verticalScale(80),
        right: scale(20),
        width: scale(56),
        height: scale(56),
        borderRadius: scale(28),
        backgroundColor: '#fff',
        elevation: 8,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: scale(4),
    },
    aiButtonCircle: {
        width: scale(46),
        height: scale(46),
        borderRadius: scale(23),
        borderWidth: 3,
        borderColor: '#A459D1', 
        justifyContent: 'center',
        alignItems: 'center',
    },
    aiButtonInner: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(18),
        backgroundColor: '#fff',
    },
    bottomTabBar: {
        flexDirection: 'row',
        height: verticalScale(60),
        borderTopWidth: 1,
        borderTopColor: '#E4E6EB',
        backgroundColor: '#fff',
        paddingBottom: verticalScale(5),
    },
    tabItem: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    badgeContainer: {
        position: 'relative',
    },
    tabBadge: {
        position: 'absolute',
        top: -scale(6),
        right: -scale(8),
        backgroundColor: '#E41E3F',
        borderRadius: scale(10),
        minWidth: scale(18),
        height: scale(18),
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    tabBadgeText: {
        color: '#fff',
        fontSize: scale(10),
        fontWeight: 'bold',
    },
    dotContainer: {
        position: 'relative',
    },
    tabDot: {
        position: 'absolute',
        top: -scale(2),
        right: -scale(4),
        backgroundColor: '#E41E3F',
        width: scale(8),
        height: scale(8),
        borderRadius: scale(4),
        borderWidth: 1.5,
        borderColor: '#fff',
    },
    tabLabel: {
        fontSize: scale(12),
        color: '#65676B',
        marginTop: verticalScale(2),
    }
});
