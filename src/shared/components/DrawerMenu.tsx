import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { DrawerContentComponentProps } from '@react-navigation/drawer';
import { scale, verticalScale } from '../utils/scaling';
import { Colors } from '../theme/colors';
import { Images } from '../../assets/images';
import { authService } from '../services/AuthService';
import { chatService } from '../services/ChatService';
import { Avatar } from './Avatar';
import database from '@react-native-firebase/database';

export const DrawerMenu: React.FC<DrawerContentComponentProps> = ({ navigation }) => {
    const currentUser = authService.getCurrentUser();
    const [userProfile, setUserProfile] = React.useState<any>(null);
    const [unreadCount, setUnreadCount] = React.useState(0);

    React.useEffect(() => {
        if (!currentUser) return;

        // Sub to self profile for up-to-date avatar/name
        const profileRef = database().ref(`/public_profiles/${currentUser.uid}`);
        const unsubProfile = profileRef.on('value', (snap) => {
            setUserProfile(snap.val());
        });

        const unsubConversations = chatService.subscribeToUserConversations(currentUser.uid, (conversations) => {
            const totalUnread = conversations.reduce((sum, chat) => sum + (chat.unreadCount || 0), 0);
            setUnreadCount(totalUnread);
        });
        
        return () => {
            profileRef.off('value', unsubProfile);
            unsubConversations();
        };
    }, [currentUser]);

    const userName = userProfile?.displayName || currentUser?.displayName || 'User';
    const userAvatar = userProfile?.photoURL || currentUser?.photoURL;

    const menuItems = [
        { label: 'Home', route: 'Dashboard', badge: 0 },
        { label: 'Feed', route: 'Feed', badge: 0 },
        { label: 'Messages', route: 'Messages', badge: unreadCount },
        { label: 'Profile', route: 'Profile', badge: 0 },
        { label: 'How To Play?', route: 'HowToPlay', badge: 0 },
        { label: 'Store', route: 'Store', badge: 0 },
        { label: 'Leaderboard', route: 'Leaderboard', badge: 0 },
        { label: 'Promo Code', route: 'PromoCode', badge: 0 },
        { label: 'Feedback', route: 'Feedback', badge: 0 },
        { label: 'Privacy Settings', route: 'PrivacySettings', badge: 0 },
        { label: 'About', route: 'About', badge: 0 },
        { label: 'Sign out', route: 'Login', badge: 0, isAction: true },
    ];

    const handlePress = async (item: any) => {
        if (item.isAction) {
            await authService.signOut();
            navigation.navigate('Login');
        } else {
            navigation.navigate(item.route);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Avatar uri={userAvatar} size={60} style={{ marginBottom: verticalScale(15) }} />
                <Text style={styles.greetingTitle}>Hello,</Text>
                <Text style={styles.greetingName}>{userName}</Text>
            </View>

            <View style={styles.menuList}>
                {menuItems.map((item, index) => (
                    <TouchableOpacity
                        key={index}
                        style={styles.menuItem}
                        onPress={() => handlePress(item)}
                    >
                        <View style={styles.menuLabelContainer}>
                            <Text style={styles.menuText}>{item.label}</Text>
                            {item.badge > 0 && (
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>{item.badge}</Text>
                                </View>
                            )}
                        </View>
                    </TouchableOpacity>
                ))}
            </View>

            <View style={styles.footer}>
                <Image source={Images.logo} style={styles.logo} resizeMode="contain" />
                <Text style={styles.versionText}>Version 1.0.0</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.darkPurple || '#1A1A2E',
        paddingTop: verticalScale(60),
        paddingHorizontal: scale(30),
    },
    header: {
        marginBottom: verticalScale(40),
    },
    greetingTitle: {
        fontSize: scale(28),
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    greetingName: {
        fontSize: scale(24),
        color: '#FFFFFF',
        fontWeight: '600',
    },
    menuList: {
        flex: 1,
    },
    menuItem: {
        paddingVertical: verticalScale(12),
    },
    menuLabelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    menuText: {
        fontSize: scale(18),
        color: '#FFFFFF',
        fontWeight: 'bold',
    },
    badge: {
        backgroundColor: '#FF4D4D',
        borderRadius: scale(10),
        paddingHorizontal: scale(6),
        paddingVertical: verticalScale(2),
        marginLeft: scale(8),
        justifyContent: 'center',
        alignItems: 'center',
    },
    badgeText: {
        color: '#FFFFFF',
        fontSize: scale(10),
        fontWeight: 'bold',
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        paddingBottom: verticalScale(30),
    },
    logo: {
        width: scale(80),
        height: verticalScale(40),
    },
    versionText: {
        color: 'rgba(255, 255, 255, 0.6)',
        fontSize: scale(12),
        fontWeight: 'bold',
        marginBottom: verticalScale(5),
    },
});
