import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { useNavigation } from '@react-navigation/native';
import { Avatar } from '../../../shared/components/Avatar';
import { authService } from '../../../shared/services/AuthService';
import { useTheme } from '../../../shared/theme/ThemeProvider';

interface FeedHeaderProps {
    activeTab?: 'home' | 'video' | 'friends' | 'marketplace' | 'notifications' | 'menu';
    hideSearchRow?: boolean;
}

export const FeedHeader: React.FC<FeedHeaderProps> = ({ activeTab = 'home', hideSearchRow = false }) => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const user = authService.getCurrentUser();

  const iconColor = (tab: string) => {
    if (activeTab === tab) return colors.primary;
    return colors.textSecondary;
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      {!hideSearchRow && (
        <View style={styles.topRow}>
          <Text style={[styles.logo, { color: colors.primary }]}>facebook</Text>
          <View style={styles.rightIcons}>
            <TouchableOpacity style={[styles.iconButton, { backgroundColor: colors.divider }]}>
              <Icon name="search" size={scale(22)} color={colors.textTitle} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.iconButton, { backgroundColor: colors.divider }]} onPress={() => navigation.navigate('MessagesList')}>
              <Icon name="chatbubble-ellipses" size={scale(22)} color={colors.textTitle} />
              <View style={[styles.badge, { borderColor: colors.surface }]}>
                <Text style={styles.badgeText}>1</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      )}
      
      <View style={[styles.navRow, hideSearchRow && { paddingTop: verticalScale(5) }, { borderBottomColor: colors.divider }]}>
        <TouchableOpacity 
            style={[styles.navItem, activeTab === 'home' && [styles.activeNavItem, { borderBottomColor: colors.primary }]]}
            onPress={() => navigation.navigate('Feed')}
        >
          <Icon name={activeTab === 'home' ? "home" : "home-outline"} size={scale(24)} color={iconColor('home')} />
        </TouchableOpacity>
        
        <TouchableOpacity style={[styles.navItem, activeTab === 'video' && [styles.activeNavItem, { borderBottomColor: colors.primary }]]}>
          <Icon name={activeTab === 'video' ? "play-circle" : "play-circle-outline"} size={scale(24)} color={iconColor('video')} />
        </TouchableOpacity>
        
        <TouchableOpacity 
            style={[styles.navItem, activeTab === 'friends' && [styles.activeNavItem, { borderBottomColor: colors.primary }]]}
            onPress={() => navigation.navigate('Friends')}
        >
          <Icon name={activeTab === 'friends' ? "people" : "people-outline"} size={scale(24)} color={iconColor('friends')} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.navItem, activeTab === 'marketplace' && [styles.activeNavItem, { borderBottomColor: colors.primary }]]}>
          <Icon name={activeTab === 'marketplace' ? "storefront" : "storefront-outline"} size={scale(24)} color={iconColor('marketplace')} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.navItem, activeTab === 'notifications' && [styles.activeNavItem, { borderBottomColor: colors.primary }]]}
          onPress={() => navigation.navigate('Notifications')}
        >
          <Icon name={activeTab === 'notifications' ? "notifications" : "notifications-outline"} size={scale(24)} color={iconColor('notifications')} />
          {activeTab !== 'notifications' && (
            <View style={[styles.navBadge, { borderColor: colors.surface }]}>
                <Text style={styles.badgeText}>9</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={[styles.navItem, activeTab === 'menu' && [styles.activeNavItem, { borderBottomColor: colors.primary }]]} onPress={() => navigation.navigate('PrivacySettings')}>
          <Avatar 
                uri={user?.photoURL} 
                size={24} 
                style={{ opacity: activeTab === 'menu' ? 1 : 0.6 }} 
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    zIndex: 10,
    paddingTop: verticalScale(10),
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(15),
    marginBottom: verticalScale(10),
  },
  logo: {
    fontSize: scale(32),
    fontWeight: 'bold',
    letterSpacing: -1.5,
  },
  rightIcons: {
    flexDirection: 'row',
  },
  iconButton: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: scale(10),
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#E41E3F',
    borderRadius: scale(10),
    minWidth: scale(18),
    height: scale(18),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: scale(10),
    fontWeight: 'bold',
  },
  navRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: verticalScale(10),
  },
  activeNavItem: {
    borderBottomWidth: 3,
  },
  navBadge: {
    position: 'absolute',
    top: 5,
    right: scale(10),
    backgroundColor: '#E41E3F',
    borderRadius: scale(8),
    minWidth: scale(16),
    height: scale(16),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
  },
});
