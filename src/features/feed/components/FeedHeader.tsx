import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { useNavigation } from '@react-navigation/native';
import { Avatar } from '../../../shared/components/Avatar';
import { authService } from '../../../shared/services/AuthService';
import { useTheme } from '../../../shared/theme/ThemeProvider';

interface FeedHeaderProps {
    activeTab?: 'home' | 'video' | 'friends' | 'marketplace' | 'notifications' | 'menu' | 'profile';
    hideSearchRow?: boolean;
    forceDark?: boolean;
}

export const FeedHeader: React.FC<FeedHeaderProps> = ({ 
  activeTab = 'home', 
  hideSearchRow = false, 
  forceDark = false 
}) => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation<any>();
  const user = authService.getCurrentUser();

  const themeColors = forceDark ? {
    surface: '#1c1e21',
    primary: '#1c1e21', // will handle active specially
    textTitle: '#FFFFFF',
    textSecondary: 'rgba(255,255,255,0.6)',
    divider: 'rgba(255,255,255,0.1)',
  } : colors;

  const actualIsDark = forceDark ? true : isDark;

  const iconColor = (tab: string) => {
    if (activeTab === tab) return actualIsDark ? '#FFFFFF' : colors.primary;
    return themeColors.textSecondary;
  };

  return (
    <View style={[styles.container, { backgroundColor: themeColors.surface }]}>
      <StatusBar 
        backgroundColor={themeColors.surface} 
        barStyle={actualIsDark ? 'light-content' : 'dark-content'}
        translucent={false}
      />
      {!hideSearchRow && (
        <View style={styles.topRow}>
          <View style={styles.leftArea}>
            <TouchableOpacity 
              style={styles.drawerButton}
              onPress={() => (navigation as any).openDrawer()}
            >
              <Icon name="menu" size={scale(28)} color={actualIsDark ? '#fff' : colors.textTitle} />
            </TouchableOpacity>
            <Text style={[styles.logo, { color: actualIsDark ? '#fff' : colors.primary }]}>facebook</Text>
          </View>
          <View style={styles.rightIcons}>
            <TouchableOpacity 
              style={[styles.iconButton, { backgroundColor: themeColors.divider }]}
              onPress={() => navigation.navigate('CreatePost')}
            >
              <Icon name="add" size={scale(24)} color={actualIsDark ? '#fff' : colors.textTitle} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.iconButton, { backgroundColor: themeColors.divider }]}
              onPress={() => navigation.navigate('Search')}
            >
              <Icon name="search" size={scale(22)} color={actualIsDark ? '#fff' : colors.textTitle} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.iconButton, { backgroundColor: themeColors.divider }]} onPress={() => navigation.navigate('MessagesList')}>
              <Icon name="chatbubble-ellipses" size={scale(22)} color={actualIsDark ? '#fff' : colors.textTitle} />
              <View style={[styles.badge, { borderColor: themeColors.surface }]}>
                <Text style={styles.badgeText}>1</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      )}
      
      <View style={[styles.navRow, hideSearchRow && { paddingTop: verticalScale(5) }, { borderBottomColor: themeColors.divider }]}>
        <TouchableOpacity 
            style={[styles.navItem, activeTab === 'home' && [styles.activeNavItem, { borderBottomColor: actualIsDark ? '#fff' : colors.primary }]]}
            onPress={() => navigation.navigate('Feed')}
        >
          <Icon name={activeTab === 'home' ? "home" : "home-outline"} size={scale(24)} color={iconColor('home')} />
        </TouchableOpacity>
        
        <TouchableOpacity 
            style={[styles.navItem, activeTab === 'video' && [styles.activeNavItem, { borderBottomColor: actualIsDark ? '#fff' : colors.primary }]]}
            onPress={() => navigation.navigate('Reels')}
        >
          <Icon name={activeTab === 'video' ? "play-circle" : "play-circle-outline"} size={scale(24)} color={iconColor('video')} />
        </TouchableOpacity>
        
        <TouchableOpacity 
            style={[styles.navItem, activeTab === 'friends' && [styles.activeNavItem, { borderBottomColor: actualIsDark ? '#fff' : colors.primary }]]}
            onPress={() => navigation.navigate('Friends')}
        >
          <Icon name={activeTab === 'friends' ? "people" : "people-outline"} size={scale(24)} color={iconColor('friends')} />
        </TouchableOpacity>

        <TouchableOpacity 
            style={[styles.navItem, activeTab === 'marketplace' && [styles.activeNavItem, { borderBottomColor: actualIsDark ? '#fff' : colors.primary }]]}
        >
          <Icon name={activeTab === 'marketplace' ? "storefront" : "storefront-outline"} size={scale(24)} color={iconColor('marketplace')} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.navItem, activeTab === 'notifications' && [styles.activeNavItem, { borderBottomColor: actualIsDark ? '#fff' : colors.primary }]]}
          onPress={() => navigation.navigate('Notifications')}
        >
          <Icon name={activeTab === 'notifications' ? "notifications" : "notifications-outline"} size={scale(24)} color={iconColor('notifications')} />
          {activeTab !== 'notifications' && (
            <View style={[styles.navBadge, { borderColor: themeColors.surface }]}>
                <Text style={styles.badgeText}>9</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.navItem, activeTab === 'profile' && [styles.activeNavItem, { borderBottomColor: actualIsDark ? '#fff' : colors.primary }]]} 
          onPress={() => navigation.navigate('Profile')}
        >
          <Avatar 
                uri={user?.photoURL} 
                size={24} 
                style={{ opacity: activeTab === 'profile' ? 1 : 0.6 }} 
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
  leftArea: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  drawerButton: {
    marginRight: scale(10),
  },
  logo: {
    fontSize: scale(28),
    fontWeight: 'bold',
    letterSpacing: -1.2,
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
