import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Avatar } from '../../../shared/components/Avatar';
import { authService } from '../../../shared/services/AuthService';
import { notificationService } from '../../../shared/services/NotificationService';
import { AppNotification, NotificationType } from '../models/NotificationModels';
import { useNavigation } from '@react-navigation/native';
import { FeedHeader } from '../../feed/components/FeedHeader';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { Typography } from '../../../shared/components/Typography';

export const NotificationsScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const user = authService.getCurrentUser();

  const getNotificationIcon = (type: NotificationType, metadata: any) => {
    if (metadata?.welcome) return { lib: 'material', name: 'account-group', color: colors.primary };
  
    switch (type) {
      case 'group_change':
        return { lib: 'material', name: 'account-group', color: colors.primary };
      case 'event':
        return { lib: 'material', name: 'calendar-edit', color: colors.error };
      case 'marketplace':
        return { lib: 'material', name: 'storefront', color: colors.success };
      case 'comment':
        return { lib: 'material', name: 'chat', color: colors.success };
      case 'tag':
        return { lib: 'material', name: 'account-tag', color: colors.primary };
      case 'post':
        return { lib: 'material', name: 'play-circle', color: colors.primary };
      case 'react':
        return { lib: 'material', name: 'thumb-up', color: colors.primary };
      case 'friend_request':
        return { lib: 'material', name: 'account-plus', color: colors.primary };
      case 'spam':
        return { lib: 'material', name: 'alert-circle', color: colors.error };
      default:
        return { lib: 'material', name: 'bell', color: colors.textSecondary };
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
        style={[
          styles.notificationItem, 
          !item.isRead && { backgroundColor: colors.primary + '1A' } // 10% opacity blue for unread
        ]}
        activeOpacity={0.7}
        onPress={() => handleNotificationPress(item)}
      >
        <View style={styles.avatarContainer}>
          <Avatar uri={item.actorAvatar} size={68} />
          <View style={[styles.typeBadge, { backgroundColor: iconData.color, borderColor: colors.surface }]}>
            {iconData.lib === 'material' ? (
                <MaterialIcon name={iconData.name} size={scale(16)} color="#FFFFFF" />
            ) : (
                <Icon name={iconData.name} size={scale(16)} color="#FFFFFF" />
            )}
          </View>
        </View>

        <View style={styles.contentContainer}>
          <Text style={[styles.contentText, { color: colors.textTitle }]} numberOfLines={3}>
            <Text style={[styles.boldText, { color: colors.textTitle }]}>{item.actorName}</Text>
            {item.type === 'group_change' && !item.metadata?.welcome ? (
                <> changed the name of the group <Text style={[styles.boldText, { color: colors.textTitle }]}>{item.metadata?.groupName}</Text> to <Text style={[styles.boldText, { color: colors.textTitle }]}>{item.metadata?.newName}</Text>.</>
            ) : item.type === 'marketplace' ? (
                <> More listings like the one you viewed: <Text style={[styles.boldText, { color: colors.textTitle }]}>{item.metadata?.boldText}</Text></>
            ) : item.type === 'comment' ? (
                <> commented on <Text style={[styles.boldText, { color: colors.textTitle }]}>{item.targetName || 'your'}</Text> post.</>
            ) : item.type === 'tag' ? (
                <> tagged you in a photo in <Text style={[styles.boldText, { color: colors.textTitle }]}>{item.targetName}</Text>.</>
            ) : item.type === 'post' ? (
                <> posted a new reel: <Text style={[styles.boldText, { color: colors.textTitle }]}>{item.targetName}</Text></>
            ) : item.type === 'spam' ? (
                <Text> {item.content}</Text>
            ) : item.metadata?.welcome ? (
                <Text> Now you can post, connect with other members and more.</Text>
            ) : (
                <Text> {item.content}</Text>
            )}
          </Text>
          <Text style={[styles.timestamp, { color: colors.textSecondary }, !item.isRead && { color: colors.primary, fontWeight: '600' }]}>
            {formatTimeShort(item.timestamp)}
          </Text>
        </View>

        <TouchableOpacity style={styles.moreButton}>
          <MaterialIcon name="dots-horizontal" size={scale(24)} color={colors.textSecondary} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.surface }]} edges={['top']}>
      
      <FeedHeader activeTab="notifications" hideSearchRow={true} />

      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <View style={styles.headerLeft}>
           <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
              <Icon name="menu" size={scale(28)} color={colors.textTitle} />
           </TouchableOpacity>
           <Typography variant="title" color={colors.textTitle} style={styles.headerTitle}>Notifications</Typography>
        </View>
        <TouchableOpacity style={[styles.searchButton, { backgroundColor: colors.divider }]}>
          <Icon name="search" size={scale(22)} color={colors.textTitle} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={() => notifications.length > 0 ? (
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textTitle }]}>Earlier</Text>
          </View>
        ) : null}
        ListEmptyComponent={() => !loading ? (
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIconContainer, { backgroundColor: colors.divider }]}>
               <Icon name="notifications-off-outline" size={scale(80)} color={colors.textSecondary} />
            </View>
            <Typography variant="h3" color={colors.textTitle}>No notifications</Typography>
            <Typography variant="body2" color={colors.textSecondary} style={{ textAlign: 'center' }}>You'll see activity about your posts and friends here.</Typography>
          </View>
        ) : (
          <View style={{ marginTop: 40 }}><ActivityIndicator color={colors.primary} /></View>
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.listContent, notifications.length === 0 && { flex: 1 }]}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    height: verticalScale(60),
  },
  headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
  },
  menuButton: {
      marginRight: scale(15),
  },
  headerTitle: {
    marginBottom: 0,
    letterSpacing: -0.8,
    textAlign: 'left',
  },
  searchButton: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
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
  },
  notificationItem: {
    flexDirection: 'row',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: scale(12),
  },
  typeBadge: {
    position: 'absolute',
    bottom: -scale(2),
    right: -scale(2),
    width: scale(28),
    height: scale(28),
    borderRadius: scale(14),
    borderWidth: 2,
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
  },
  boldText: {
    fontWeight: 'bold',
  },
  timestamp: {
    fontSize: scale(13),
    marginTop: verticalScale(2),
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
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(20),
  },
});
