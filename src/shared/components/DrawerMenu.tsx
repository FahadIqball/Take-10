import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
} from 'react-native';
import { DrawerContentComponentProps } from '@react-navigation/drawer';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { scale, verticalScale } from '../utils/scaling';
import { useTheme } from '../theme/ThemeProvider';
import { authService } from '../services/AuthService';
import { Avatar } from './Avatar';
import database from '@react-native-firebase/database';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const MENU_GRID_ITEMS = [
  { label: 'Saved', icon: 'bookmark', color: '#B042F2', type: 'ion' },
  { label: 'Friends', icon: 'account-group', color: '#1877F2', type: 'material', subtext: '11 online' },
  { label: 'Groups', icon: 'account-multiple', color: '#1877F2', type: 'material' },
  { label: 'Reels', icon: 'video-outline', color: '#FB3850', type: 'ion' },
  { label: 'Feeds', icon: 'newspaper-variant-outline', color: '#1877F2', type: 'material' },
  { label: 'Memories', icon: 'history', color: '#1877F2', type: 'material' },
  { label: 'Marketplace', icon: 'storefront-outline', color: '#1877F2', type: 'ion' },
  { label: 'Events', icon: 'calendar-star', color: '#FB3850', type: 'material' },
];

const COLLAPSIBLE_SECTIONS = [
  { label: 'Help and support', icon: 'help-circle-outline' },
  { label: 'Settings and privacy', icon: 'settings-outline' },
  { label: 'Professional access', icon: 'briefcase-outline' },
  { label: 'Also from Meta', icon: 'grid-outline' },
];

const META_APPS = [
  { label: 'Edits', icon: 'movie-edit-outline', type: 'material' },
  { label: 'Threads', icon: 'at', type: 'ion' },
  { label: 'Instagram', icon: 'logo-instagram', type: 'ion' },
  { label: 'Chat with AIs', icon: 'chatbubble-ellipses-outline', type: 'ion' },
  { label: 'Messenger', icon: 'facebook-messenger', type: 'material' },
  { label: 'WhatsApp', icon: 'logo-whatsapp', type: 'ion' },
];

export const DrawerMenu: React.FC<DrawerContentComponentProps> = ({ navigation }) => {
  const { colors, isDark } = useTheme();
  const currentUser = authService.getCurrentUser();
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    if (!currentUser) return;
    const profileRef = database().ref(`/public_profiles/${currentUser.uid}`);
    const onValue = profileRef.on('value', (snap) => setUserProfile(snap.val()));
    return () => profileRef.off('value', onValue);
  }, [currentUser]);

  const userName = userProfile?.displayName || currentUser?.displayName || 'User';
  const userAvatar = userProfile?.photoURL || currentUser?.photoURL;

  const handleLogout = async () => {
    await authService.signOut();
    navigation.navigate('Login');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Scrollable Content */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Profile Card */}
        <TouchableOpacity 
           style={[styles.profileCard, { backgroundColor: colors.surface }]}
           onPress={() => navigation.navigate('Profile')}
        >
          <View style={styles.profileLeft}>
            <Avatar uri={userAvatar} size={40} />
            <Text style={[styles.profileName, { color: colors.textTitle }]}>{userName}</Text>
          </View>
          <Icon name="chevron-down" size={scale(20)} color={colors.textSecondary} />
        </TouchableOpacity>

        {/* Create Page Button */}
        <TouchableOpacity style={[styles.createPageBtn, { backgroundColor: colors.surface }]}>
           <View style={[styles.plusCircle, { backgroundColor: colors.divider }]}>
              <Icon name="add" size={scale(24)} color={colors.textTitle} />
           </View>
           <Text style={[styles.createPageText, { color: colors.textTitle }]}>Create Facebook Page</Text>
        </TouchableOpacity>

        {/* Menu Grid */}
        <View style={styles.gridContainer}>
          {MENU_GRID_ITEMS.map((item, index) => (
            <TouchableOpacity key={index} style={[styles.gridItem, { backgroundColor: colors.surface }]}>
              {item.type === 'ion' ? (
                <Icon name={item.icon as any} size={scale(26)} color={item.color} />
              ) : (
                <MaterialIcon name={item.icon as any} size={scale(26)} color={item.color} />
              )}
              <View style={styles.gridTextContainer}>
                <Text style={[styles.gridLabel, { color: colors.textTitle }]}>{item.label}</Text>
                {item.subtext && <Text style={[styles.gridSubtext, { color: colors.textSecondary }]}>{item.subtext}</Text>}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* See More Button */}
        <TouchableOpacity style={[styles.seeMoreBtn, { backgroundColor: colors.divider }]}>
          <Text style={[styles.seeMoreText, { color: colors.textTitle }]}>See more</Text>
        </TouchableOpacity>

        <View style={[styles.divider, { backgroundColor: colors.divider }]} />

        {/* Collapsible Sections */}
        {COLLAPSIBLE_SECTIONS.map((section, index) => (
          <TouchableOpacity key={index} style={styles.sectionHeader}>
            <View style={styles.sectionLeft}>
              <Icon name={section.icon as any} size={scale(24)} color={colors.textTitle} />
              <Text style={[styles.sectionLabel, { color: colors.textTitle }]}>{section.label}</Text>
            </View>
            <Icon name="chevron-down" size={scale(20)} color={colors.textSecondary} />
          </TouchableOpacity>
        ))}

        {/* Meta Verified Promo (Visual Only) */}
        <View style={[styles.promoCard, { backgroundColor: colors.surface }]}>
           <Image 
             source={{ uri: 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?w=500&q=80' }} 
             style={styles.promoImage} 
           />
           <View style={styles.promoOverlay}>
              <View style={styles.verifiedBadge}>
                <Icon name="checkmark-circle" size={scale(20)} color="#1877F2" />
              </View>
           </View>
           <View style={styles.promoInfo}>
              <Text style={[styles.promoTitle, { color: colors.textTitle }]}>Meta Verified</Text>
              <Text style={[styles.promoSubtext, { color: colors.textSecondary }]}>Build trust with a verified badge.</Text>
           </View>
        </View>

        {/* Meta Apps Section Header */}
        <View style={styles.sectionHeader}>
           <View style={styles.sectionLeft}>
              <Icon name="grid-outline" size={scale(24)} color={colors.textTitle} />
              <Text style={[styles.sectionLabel, { color: colors.textTitle }]}>Also from Meta</Text>
           </View>
           <Icon name="chevron-up" size={scale(20)} color={colors.textSecondary} />
        </View>

        {/* Meta Apps List */}
        <View style={styles.metaAppsContainer}>
          {META_APPS.map((app, index) => (
            <TouchableOpacity key={index} style={styles.metaAppItem}>
              <View style={styles.metaAppIconBox}>
                {app.type === 'ion' ? (
                  <Icon name={app.icon as any} size={scale(20)} color={colors.textSecondary} />
                ) : (
                  <MaterialIcon name={app.icon as any} size={scale(20)} color={colors.textSecondary} />
                )}
              </View>
              <Text style={[styles.metaAppLabel, { color: colors.textTitle }]}>{app.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Log Out Button */}
        <TouchableOpacity 
           style={[styles.logoutBtn, { backgroundColor: colors.divider }]}
           onPress={handleLogout}
        >
          <Text style={[styles.logoutText, { color: colors.textTitle }]}>Log out</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(50),
    paddingHorizontal: scale(15),
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: scale(12),
    borderRadius: scale(10),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  profileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileName: {
    marginLeft: scale(12),
    fontSize: scale(16),
    fontWeight: 'bold',
  },
  createPageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scale(12),
    borderRadius: scale(10),
    marginTop: verticalScale(10),
    elevation: 2,
  },
  plusCircle: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(12),
  },
  createPageText: {
    fontSize: scale(15),
    fontWeight: '600',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: verticalScale(15),
  },
  gridItem: {
    width: (SCREEN_WIDTH * 0.75 - scale(40)) / 2,
    padding: scale(15),
    borderRadius: scale(10),
    marginBottom: verticalScale(10),
    elevation: 2,
  },
  gridTextContainer: {
    marginTop: verticalScale(15),
  },
  gridLabel: {
    fontSize: scale(14),
    fontWeight: 'bold',
  },
  gridSubtext: {
    fontSize: scale(11),
    marginTop: verticalScale(2),
  },
  seeMoreBtn: {
    width: '100%',
    height: verticalScale(40),
    borderRadius: scale(8),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(10),
  },
  seeMoreText: {
    fontWeight: 'bold',
    fontSize: scale(15),
  },
  divider: {
    height: 1,
    width: '100%',
    marginVertical: verticalScale(20),
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(12),
  },
  sectionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionLabel: {
    fontSize: scale(16),
    fontWeight: 'bold',
    marginLeft: scale(15),
  },
  promoCard: {
    borderRadius: scale(10),
    overflow: 'hidden',
    marginTop: verticalScale(10),
    elevation: 2,
  },
  promoImage: {
    width: '100%',
    height: verticalScale(100),
  },
  promoOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    padding: scale(10),
  },
  verifiedBadge: {
    backgroundColor: '#fff',
    borderRadius: scale(15),
    width: scale(24),
    height: scale(24),
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    bottom: scale(65),
    left: scale(15),
    elevation: 3,
  },
  promoInfo: {
    padding: scale(15),
  },
  promoTitle: {
    fontSize: scale(15),
    fontWeight: 'bold',
  },
  promoSubtext: {
    fontSize: scale(12),
    marginTop: verticalScale(2),
  },
  metaAppsContainer: {
    paddingLeft: scale(40),
  },
  metaAppItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(10),
  },
  metaAppIconBox: {
    marginRight: scale(15),
  },
  metaAppLabel: {
    fontSize: scale(15),
  },
  logoutBtn: {
    width: '100%',
    height: verticalScale(44),
    borderRadius: scale(8),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(30),
  },
  logoutText: {
    fontWeight: 'bold',
    fontSize: scale(15),
  },
});
