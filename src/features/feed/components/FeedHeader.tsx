import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';

export const FeedHeader: React.FC = () => {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.logo}>facebook</Text>
        <View style={styles.rightIcons}>
          <TouchableOpacity style={styles.iconButton}>
            <Icon name="search" size={scale(22)} color={Colors.black} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <Icon name="chatbubble-ellipses" size={scale(22)} color={Colors.black} />
            <View style={styles.badge}>
              <Text style={styles.badgeText}>1</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.navRow}>
        <TouchableOpacity style={[styles.navItem, styles.activeNavItem]}>
          <Icon name="home" size={scale(24)} color={Colors.facebook} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Icon name="people-outline" size={scale(24)} color={Colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Icon name="person-circle-outline" size={scale(24)} color={Colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Icon name="tv-outline" size={scale(24)} color={Colors.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Icon name="notifications-outline" size={scale(24)} color={Colors.textSecondary} />
          <View style={styles.navBadge}>
            <Text style={styles.badgeText}>9</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <Icon name="menu-outline" size={scale(24)} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    zIndex: 10,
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
    color: Colors.facebook,
    letterSpacing: -1.5,
  },
  rightIcons: {
    flexDirection: 'row',
  },
  iconButton: {
    backgroundColor: '#F0F2F5',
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
    backgroundColor: Colors.error,
    borderRadius: scale(10),
    minWidth: scale(18),
    height: scale(18),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  badgeText: {
    color: Colors.white,
    fontSize: scale(10),
    fontWeight: 'bold',
  },
  navRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E4E6EB',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: verticalScale(10),
  },
  activeNavItem: {
    borderBottomWidth: 3,
    borderBottomColor: Colors.facebook,
  },
  navBadge: {
    position: 'absolute',
    top: 5,
    right: scale(10),
    backgroundColor: Colors.error,
    borderRadius: scale(8),
    minWidth: scale(16),
    height: scale(16),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.white,
  },
});
