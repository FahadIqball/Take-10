import React, { useEffect, useState } from 'react';
import database from '@react-native-firebase/database';
import { 
    View, 
    Text, 
    FlatList, 
    TouchableOpacity, 
    StyleSheet, 
    TextInput,
    ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { chatService } from '../../../shared/services/ChatService';
import { authService } from '../../../shared/services/AuthService';
import { socialService } from '../../../shared/services/SocialService';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Avatar } from '../../../shared/components/Avatar';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { Typography } from '../../../shared/components/Typography';

// Dummy data for stories to match the image
const DUMMY_STORIES = [
    { id: '1', name: 'CH Abdullah', hasStory: true, image: 'https://randomuser.me/api/portraits/men/1.jpg' },
    { id: '2', name: 'Muhammad', hasStory: true, image: 'https://randomuser.me/api/portraits/men/2.jpg' },
    { id: '3', name: 'Hasan', hasStory: true, image: 'https://randomuser.me/api/portraits/men/3.jpg' },
    { id: '4', name: 'Uzair', hasStory: false, image: 'https://randomuser.me/api/portraits/men/4.jpg' },
    { id: '5', name: 'Ramzan', hasStory: false, image: 'https://randomuser.me/api/portraits/men/5.jpg' },
];

export const MessagesListScreen = ({ navigation }: any) => {
    const { colors, isDark } = useTheme();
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
                        <Icon name="chevron-back" size={scale(28)} color={colors.textTitle} />
                    </TouchableOpacity>
                    <Text style={[styles.messengerLogo, { color: colors.primary }]}>messenger</Text>
                </View>
                <View style={styles.headerIcons}>
                    <TouchableOpacity style={[styles.headerIconCircle, { backgroundColor: colors.inputBackground }]}>
                        <MaterialCommunityIcon name="pencil" size={scale(22)} color={colors.textTitle} />
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.headerIconCircle, { backgroundColor: colors.inputBackground }]}>
                        <Icon name="camera" size={scale(22)} color={colors.textTitle} />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.searchContainer}>
                <View style={[styles.searchBar, { backgroundColor: colors.inputBackground }]}>
                    <View style={styles.aiCircle}>
                        <View style={styles.aiRing} />
                    </View>
                    <TextInput 
                        placeholder="Ask Meta AI or Search" 
                        placeholderTextColor={colors.textSecondary}
                        style={[styles.searchInput, { color: colors.textTitle }]}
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
                        <View style={[styles.songBubble, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
                            <Text style={[styles.songBubbleText, { color: colors.textSecondary }]}>Share a song</Text>
                        </View>
                        <View style={[styles.songBubbleTail, { borderTopColor: colors.surface }]}>
                            {/* Special hack for tail border in dark mode if needed */}
                        </View>
                    </View>
                    <View style={styles.storyAvatarContainer}>
                        <Avatar 
                            uri={currentUserProfile?.photoURL || currentUser?.photoURL} 
                            size={65} 
                        />
                        <TouchableOpacity style={[styles.addStoryBtn, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
                            <Icon name="add" size={scale(16)} color={colors.textTitle} />
                        </TouchableOpacity>
                    </View>
                    <Text style={[styles.storyName, { marginTop: 4, color: colors.textSecondary }]}>Create story</Text>
                </TouchableOpacity>

                {DUMMY_STORIES.map((story) => (
                    <TouchableOpacity key={story.id} style={styles.storyItem}>
                         <View style={styles.spacer} />
                        <View style={styles.storyAvatarContainer}>
                            <Avatar 
                                uri={story.image} 
                                size={65} 
                                hasRing={story.hasStory}
                                ringColor={colors.primary}
                            />
                        </View>
                        <Text style={[styles.storyName, { color: colors.textSecondary }]} numberOfLines={2}>{story.name}</Text>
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
                    <Text style={[styles.chatName, { color: colors.textTitle }, item.unreadCount > 0 && styles.unreadName]}>
                        {isSupport ? 'Help & Support' : item.otherUserName}
                    </Text>
                    <View style={styles.chatMetaRow}>
                        <Text style={[styles.chatLastMsg, { color: colors.textSecondary }, item.unreadCount > 0 && { color: colors.textTitle, fontWeight: 'bold' }]} numberOfLines={1}>
                            {item.lastMessage || 'No messages yet'}
                        </Text>
                        <Text style={[styles.chatTime, { color: colors.textSecondary }]}> · {item.timestamp ? new Date(item.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' }) : 'Feb 27'}</Text>
                    </View>
                </View>
                {item.unreadCount > 0 && <View style={[styles.unreadDot, { backgroundColor: colors.primary }]} />}
            </TouchableOpacity>
        );
    };

    const combinedList = [
        ...(supportMetadata ? [{ ...supportMetadata, isSupport: true, otherUserName: 'Help & Support', otherUserId: 'support' }] : []),
        ...conversations
    ];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.surface }]} edges={['top']}>
            
            <FlatList
                data={combinedList}
                keyExtractor={(item) => item.id || item.otherUserId}
                renderItem={renderConversation}
                ListHeaderComponent={renderHeader}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
            />

            {/* Floating Meta AI Button */}
            <TouchableOpacity style={[styles.floatingAiButton, { backgroundColor: colors.surface }]} activeOpacity={0.8}>
                <View style={styles.aiButtonCircle}>
                    <View style={[styles.aiButtonInner, { backgroundColor: colors.surface }]} />
                </View>
            </TouchableOpacity>

            {/* Bottom Messenger-style Tab Bar */}
            <View style={[styles.bottomTabBar, { borderTopColor: colors.divider, backgroundColor: colors.surface }]}>
                <TouchableOpacity style={styles.tabItem}>
                    <View style={styles.badgeContainer}>
                        <Icon name="chatbubble" size={scale(24)} color={colors.primary} />
                        <View style={styles.tabBadge}>
                            <Text style={styles.tabBadgeText}>2</Text>
                        </View>
                    </View>
                    <Text style={[styles.tabLabel, { color: colors.primary }]}>Chats</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabItem}>
                    <View style={styles.dotContainer}>
                       <MaterialCommunityIcon name="card-account-details" size={scale(24)} color={colors.textSecondary} />
                       <View style={[styles.tabDot, { borderColor: colors.surface }]} />
                    </View>
                    <Text style={[styles.tabLabel, { color: colors.textSecondary }]}>Stories</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabItem}>
                   <View style={styles.dotContainer}>
                        <Icon name="notifications" size={scale(24)} color={colors.textSecondary} />
                        <View style={[styles.tabDot, { borderColor: colors.surface }]} />
                    </View>
                    <Text style={[styles.tabLabel, { color: colors.textSecondary }]}>Notifications</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.tabItem}>
                    <View style={styles.dotContainer}>
                        <Icon name="menu" size={scale(24)} color={colors.textSecondary} />
                        <View style={[styles.tabDot, { borderColor: colors.surface }]} />
                    </View>
                    <Text style={[styles.tabLabel, { color: colors.textSecondary }]}>Menu</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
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
        letterSpacing: -1.5,
    },
    headerIcons: {
        flexDirection: 'row',
    },
    headerIconCircle: {
        width: scale(38),
        height: scale(38),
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
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(4),
        borderRadius: scale(12),
        borderWidth: 1,
        elevation: 2,
    },
    songBubbleText: {
        fontSize: scale(10),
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
        marginTop: -1,
    },
    storyAvatarContainer: {
        position: 'relative',
    },
    spacer: {
        height: verticalScale(18),
    },
    addStoryBtn: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        borderRadius: scale(12),
        width: scale(24),
        height: scale(24),
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
    },
    storyName: {
        fontSize: scale(12),
        textAlign: 'center',
        width: '100%',
        marginTop: verticalScale(5),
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
    chatInfo: {
        flex: 1,
        marginLeft: scale(14),
    },
    chatName: {
        fontSize: scale(17),
        fontWeight: '500',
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
        maxWidth: '70%',
    },
    chatTime: {
        fontSize: scale(14),
    },
    unreadDot: {
        width: scale(12),
        height: scale(12),
        borderRadius: scale(6),
        marginLeft: scale(10),
    },
    floatingAiButton: {
        position: 'absolute',
        bottom: verticalScale(80),
        right: scale(20),
        width: scale(56),
        height: scale(56),
        borderRadius: scale(28),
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
    },
    bottomTabBar: {
        flexDirection: 'row',
        height: verticalScale(60),
        borderTopWidth: 1,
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
    },
    tabLabel: {
        fontSize: scale(12),
        marginTop: verticalScale(2),
    }
});
