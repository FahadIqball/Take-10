import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { scale, verticalScale } from '../utils/scaling';
import { Colors } from '../theme/colors';

interface ConversationItemProps {
    title: string;
    lastMessage?: string;
    timestamp?: string;
    unreadCount?: number;
    onPress: () => void;
    isSupport?: boolean;
    initial?: string;
}

export const ConversationItem: React.FC<ConversationItemProps> = ({
    title,
    lastMessage,
    timestamp,
    unreadCount = 0,
    onPress,
    isSupport = false,
    initial
}) => {
    return (
        <TouchableOpacity
            style={[styles.chatItem, isSupport && styles.supportItem]}
            activeOpacity={0.7}
            onPress={onPress}
        >
            <View style={styles.avatarContainer}>
                <View style={[
                    styles.avatar,
                    { backgroundColor: isSupport ? '#26D46C' : '#7B61FF' }
                ]}>
                    {isSupport ? (
                        <Icon name="headset" size={scale(24)} color="#FFFFFF" />
                    ) : (
                        <Text style={styles.avatarText}>{initial || title.charAt(0).toUpperCase()}</Text>
                    )}
                </View>
                {unreadCount > 0 && (
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>{unreadCount}</Text>
                    </View>
                )}
            </View>

            <View style={styles.chatInfo}>
                <View style={styles.nameRow}>
                    <Text style={styles.userName} numberOfLines={1}>
                        {title}
                    </Text>
                    {timestamp && (
                        <Text style={styles.timeText}>{timestamp}</Text>
                    )}
                </View>
                <Text style={styles.lastMessage} numberOfLines={1}>
                    {lastMessage || 'No messages yet'}
                </Text>
            </View>

            <Icon
                name="chevron-forward"
                size={scale(20)}
                color={isSupport ? '#26D46C' : 'rgba(255,255,255,0.3)'}
            />
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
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
    supportItem: {
        backgroundColor: 'rgba(38, 212, 108, 0.1)',
        borderColor: 'rgba(38, 212, 108, 0.2)',
        borderWidth: 1.5,
    },
    avatarContainer: {
        position: 'relative',
        marginRight: scale(15),
    },
    avatar: {
        width: scale(50),
        height: scale(50),
        borderRadius: scale(25),
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: scale(20),
        fontWeight: 'bold',
    },
    badge: {
        position: 'absolute',
        top: -scale(5),
        right: -scale(5),
        backgroundColor: '#FF4D4D',
        borderRadius: scale(10),
        minWidth: scale(20),
        height: scale(20),
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: scale(4),
        borderWidth: 2,
        borderColor: '#1A1A2E', // Hardcoding background color for contrast as Colors.background might be wrong
    },
    badgeText: {
        color: '#FFFFFF',
        fontSize: scale(10),
        fontWeight: 'bold',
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
        color: Colors.textTitle,
        flex: 1,
    },
    timeText: {
        fontSize: scale(12),
        color: Colors.textSecondary,
        fontWeight: '600',
    },
    lastMessage: {
        fontSize: scale(14),
        color: Colors.textSecondary,
        fontWeight: '500',
    },
});
