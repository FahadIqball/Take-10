import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Avatar } from '../../../shared/components/Avatar';
import { authService } from '../../../shared/services/AuthService';
import { notificationService } from '../../../shared/services/NotificationService';
import { AppNotification, NotificationType } from '../models/NotificationModels';
import { useNavigation } from '@react-navigation/native';
import { FeedHeader } from '../../feed/components/FeedHeader';

const getNotificationIcon = (type: NotificationType, metadata: any) => {
  if (metadata?.welcome) return { lib: 'material', name: 'account-group', color: '#1877F2' };

  switch (type) {
    case 'group_change':
      return { lib: 'material', name: 'account-group', color: '#1877F2' };
    case 'event':
      return { lib: 'material', name: 'calendar-edit', color: '#F02849' };
    case 'marketplace':
      return { lib: 'material', name: 'storefront', color: '#45B18E' };
    case 'comment':
      return { lib: 'material', name: 'chat', color: '#45B18E' };
    case 'tag':
      return { lib: 'material', name: 'account-tag', color: '#1877F2' };
    case 'post':
      return { lib: 'material', name: 'play-circle', color: '#1877F2' };
    case 'react':
      return { lib: 'material', name: 'thumb-up', color: '#1877F2' };
    case 'friend_request':
      return { lib: 'material', name: 'account-plus', color: '#1877F2' };
    default:
      return { lib: 'material', name: 'bell', color: '#65676B' };
  }
};

const formatTimeShort = (timestamp: any) => {
    const date = typeof timestamp === 'number' ? new Date(timestamp) : new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHour / 24);

    if (diffSec < 60) return 'now';
    if (diffMin < 60) return `${diffMin}m`;
    if (diffHour < 24) return `${diffHour}h`;
    return `${diffDays}d`;
};

export const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const user = authService.getCurrentUser();

  useEffect(() => {
    if (!user) return;

    const unsubscribe = notificationService.subscribeToNotifications(user.uid, (data) => {
      setNotifications(data || []);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleNotificationPress = async (item: AppNotification) => {
    if (item.type === 'friend_request') {
      navigation.navigate('Friends');
      return;
    }

    if (item.targetId) {
      const { feedService } = require('../../../shared/services/FeedService');
      const post = await feedService.getPostById(item.targetId);
      if (post) {
        navigation.navigate('PostDetail', { post });
      }
    }
  };

  const renderItem = ({ item }: { item: AppNotification }) => {
    const iconData = getNotificationIcon(item.type, item.metadata);
    
    return (
      <TouchableOpacity 
        style={[styles.notificationItem, !item.isRead && styles.unreadNotification]}
        activeOpacity={0.7}
        onPress={() => handleNotificationPress(item)}
      >
        <View style={styles.avatarContainer}>
          <Avatar uri={item.actorAvatar} size={scale(68)} style={styles.avatar} />
          <View style={[styles.typeBadge, { backgroundColor: iconData.color }]}>
            {iconData.lib === 'material' ? (
                <MaterialIcon name={iconData.name} size={scale(16)} color={Colors.white} />
            ) : (
                <Icon name={iconData.name} size={scale(16)} color={Colors.white} />
            )}
          </View>
        </View>

        <View style={styles.contentContainer}>
          <Text style={styles.contentText} numberOfLines={3}>
            <Text style={styles.boldText}>{item.actorName}</Text>
            {item.type === 'group_change' && !item.metadata?.welcome ? (
                <> changed the name of the group <Text style={styles.boldText}>{item.metadata?.groupName}</Text> to <Text style={styles.boldText}>{item.metadata?.newName}</Text>.</>
            ) : item.type === 'marketplace' ? (
                <> More listings like the one you viewed: <Text style={styles.boldText}>{item.metadata?.boldText}</Text></>
            ) : item.type === 'comment' ? (
                <> commented on <Text style={styles.boldText}>{item.targetName || 'your'}</Text> post.</>
            ) : item.type === 'tag' ? (
                <> tagged you in a photo in <Text style={styles.boldText}>{item.targetName}</Text>.</>
            ) : item.type === 'post' ? (
                <> posted a new reel: <Text style={styles.boldText}>{item.targetName}</Text></>
            ) : item.metadata?.welcome ? (
                <Text> Now you can post, connect with other members and more.</Text>
            ) : (
                <Text> {item.content}</Text>
            )}
          </Text>
          <Text style={[styles.timestamp, !item.isRead && styles.unreadTimestamp]}>
            {formatTimeShort(item.timestamp)}
          </Text>
        </View>

        <TouchableOpacity style={styles.moreButton}>
          <MaterialIcon name="dots-horizontal" size={scale(24)} color="#65676B" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar backgroundColor={Colors.white} barStyle="dark-content" />
      
      {/* Top Tab Navigation row */}
      <FeedHeader activeTab="notifications" hideSearchRow={true} />

      {/* Secondary Notifications Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
           <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
              <Icon name="menu" size={scale(28)} color={Colors.black} />
           </TouchableOpacity>
           <Text style={styles.headerTitle}>Notifications</Text>
        </View>
        <TouchableOpacity style={styles.searchButton}>
          <Icon name="search" size={scale(22)} color={Colors.black} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={() => notifications.length > 0 ? (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Earlier</Text>
          </View>
        ) : null}
        ListEmptyComponent={() => !loading ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
               <Icon name="notifications-off-outline" size={scale(80)} color="#CED0D4" />
            </View>
            <Text style={styles.emptyTitle}>No notifications</Text>
            <Text style={styles.emptySubtitle}>You'll see activity about your posts and friends here.</Text>
          </View>
        ) : null}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.listContent, notifications.length === 0 && { flex: 1 }]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    height: verticalScale(60),
    backgroundColor: Colors.white,
  },
  headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
  },
  menuButton: {
      marginRight: scale(15),
  },
  headerTitle: {
    fontSize: scale(28),
    fontWeight: 'bold',
    color: '#050505',
    letterSpacing: -0.8,
  },
  searchButton: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: '#F0F2F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: verticalScale(20),
  },
  sectionHeader: {
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(5),
  },
  sectionTitle: {
    fontSize: scale(17),
    fontWeight: 'bold',
    color: '#050505',
  },
  notificationItem: {
    flexDirection: 'row',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    alignItems: 'center',
  },
  unreadNotification: {
    backgroundColor: '#E7F3FF', 
  },
  avatarContainer: {
    position: 'relative',
    marginRight: scale(12),
  },
  avatar: {
    borderRadius: scale(34),
  },
  typeBadge: {
    position: 'absolute',
    bottom: -scale(2),
    right: -scale(2),
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    borderWidth: 2,
    borderColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
  },
  contentContainer: {
    flex: 1,
    paddingRight: scale(5),
  },
  contentText: {
    fontSize: scale(15),
    lineHeight: scale(20),
    color: '#050505',
  },
  boldText: {
    fontWeight: 'bold',
    color: '#050505',
  },
  timestamp: {
    fontSize: scale(13),
    color: '#65676B',
    marginTop: verticalScale(2),
  },
  unreadTimestamp: {
    color: Colors.facebook,
    fontWeight: '600',
  },
  moreButton: {
    padding: scale(5),
    marginLeft: scale(2),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(40),
    paddingTop: verticalScale(100),
  },
  emptyIconContainer: {
    width: scale(120),
    height: scale(120),
    borderRadius: scale(60),
    backgroundColor: '#F0F2F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(20),
  },
  emptyTitle: {
    fontSize: scale(20),
    fontWeight: 'bold',
    color: '#050505',
    marginBottom: verticalScale(8),
  },
  emptySubtitle: {
    fontSize: scale(15),
    color: '#65676B',
    textAlign: 'center',
    lineHeight: scale(22),
  },
});
