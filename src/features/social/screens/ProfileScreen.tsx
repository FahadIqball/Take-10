import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { authService } from '../../../shared/services/AuthService';
import { feedService } from '../../../shared/services/FeedService';
import { socialService } from '../../../shared/services/SocialService';
import { mediaService } from '../../../shared/services/MediaService';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { Avatar } from '../../../shared/components/Avatar';
import { FeedHeader } from '../../feed/components/FeedHeader';
import { FeedPost } from '../../feed/components/FeedPost';
import { Typography } from '../../../shared/components/Typography';
import { FeedPost as FeedPostType } from '../../feed/models/FeedModels';
import database from '@react-native-firebase/database';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export const ProfileScreen: React.FC<any> = ({ route, navigation }) => {
  const { colors, isDark } = useTheme();
  const { userId } = route.params || {};
  const currentUser = authService.getCurrentUser();
  const targetUserId = userId || currentUser?.uid;
  const isOwnProfile = targetUserId === currentUser?.uid;

  const [profileData, setProfileData] = useState<any>(null);
  const [posts, setPosts] = useState<FeedPostType[]>([]);
  const [friendsCount, setFriendsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updatingAvatar, setUpdatingAvatar] = useState(false);
  const [friendshipStatus, setFriendshipStatus] = useState<'none' | 'pending' | 'friends'>('none');
  const [requestLoading, setRequestLoading] = useState(false);

  useEffect(() => {
    if (!targetUserId) return;

    // Fetch Profile Data
    const profileRef = database().ref(`/public_profiles/${targetUserId}`);
    const onProfileValue = profileRef.on('value', (snapshot) => {
      setProfileData(snapshot.val());
    });

    // Fetch User Posts
    const unsubscribePosts = feedService.subscribeToUserPosts(targetUserId, (newPosts) => {
      setPosts(newPosts);
      setLoading(false);
    });

    // Fetch Friends Count
    const friendsRef = database().ref(`/users/${targetUserId}/friends`);
    friendsRef.once('value').then(snapshot => {
      setFriendsCount(snapshot.numChildren());
    });

    // Check Friendship Status
    if (!isOwnProfile) {
      socialService.getFriendshipStatus(targetUserId).then(setFriendshipStatus);
    }

    return () => {
      profileRef.off('value', onProfileValue);
      unsubscribePosts();
    };
  }, [targetUserId]);

  const handleUpdateAvatar = async () => {
    if (!isOwnProfile) return;
    
    try {
      const picked = await mediaService.pickImage();
      if (!picked) return;

      setUpdatingAvatar(true);
      const url = await mediaService.uploadFile(picked.uri, picked.fileName, picked.type, 'image');
      
      // Update both Firebase Auth and Realtime Database
      await Promise.all([
        authService.updateProfile({ photoURL: url }),
        database().ref(`/public_profiles/${currentUser?.uid}`).update({ photoURL: url })
      ]);
      
    } catch (error) {
      console.error('Update avatar error:', error);
    } finally {
      setUpdatingAvatar(false);
    }
  };

  const handleAddFriend = async () => {
    if (requestLoading || friendshipStatus === 'friends') return;
    
    setRequestLoading(true);
    try {
      if (friendshipStatus === 'none') {
        await socialService.sendFriendRequest(targetUserId!);
        setFriendshipStatus('pending');
      } else if (friendshipStatus === 'pending') {
        await socialService.cancelFriendRequest(targetUserId!);
        setFriendshipStatus('none');
      }
    } catch (error) {
      console.error('Friend request error:', error);
    } finally {
      setRequestLoading(false);
    }
  };

  const handleMessage = () => {
    navigation.navigate('Chat', { 
      userId: targetUserId, 
      userName: profileData?.displayName || 'User' 
    });
  };

  const renderHeader = () => (
    <View style={[styles.headerContainer, { backgroundColor: colors.surface }]}>
      {/* Cover Photo Area */}
      <View style={styles.coverContainer}>
        <Image 
          source={{ uri: profileData?.coverURL || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80' }} 
          style={styles.coverPhoto} 
        />
        {isOwnProfile && (
          <TouchableOpacity style={[styles.coverEditBtn, { backgroundColor: colors.surface }]}>
            <Icon name="camera" size={scale(18)} color={colors.textTitle} />
          </TouchableOpacity>
        )}
      </View>

      {/* Profile Picture & Name */}
      <View style={styles.profileInfoArea}>
        <View style={styles.avatarWrapper}>
          <TouchableOpacity onPress={handleUpdateAvatar} disabled={!isOwnProfile}>
            <Avatar 
              uri={profileData?.photoURL} 
              size={160} 
              style={styles.mainAvatar}
            />
            {isOwnProfile && (
              <View style={[styles.avatarEditBtn, { backgroundColor: colors.divider }]}>
                {updatingAvatar ? <ActivityIndicator size="small" color={colors.primary} /> : <Icon name="camera" size={scale(20)} color={colors.textTitle} />}
              </View>
            )}
          </TouchableOpacity>
        </View>

        <Typography variant="h2" color={colors.textTitle} style={styles.userName}>
          {profileData?.displayName || 'User'}
        </Typography>

        {/* Action Buttons */}
        <View style={styles.actionButtonsRow}>
          {isOwnProfile ? (
            <>
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.primary }]}>
                <Icon name="add-circle" size={scale(20)} color="#fff" />
                <Text style={styles.actionBtnText}>Add to story</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.secondaryBtn, { backgroundColor: colors.divider }]}>
                <MaterialIcon name="pencil" size={scale(20)} color={colors.textTitle} />
                <Text style={[styles.secondaryBtnText, { color: colors.textTitle }]}>Edit profile</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity 
                style={[styles.actionBtn, { backgroundColor: friendshipStatus === 'pending' ? colors.divider : colors.primary }]}
                onPress={handleAddFriend}
              >
                <Icon 
                   name={friendshipStatus === 'friends' ? "people" : (friendshipStatus === 'pending' ? "person-remove" : "person-add")} 
                   size={scale(20)} 
                   color={friendshipStatus === 'pending' ? colors.textTitle : "#fff"} 
                />
                <Text style={[styles.actionBtnText, { color: friendshipStatus === 'pending' ? colors.textTitle : "#fff" }]}>
                  {friendshipStatus === 'friends' ? 'Friends' : (friendshipStatus === 'pending' ? 'Cancel Request' : 'Add Friend')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.secondaryBtn, { backgroundColor: colors.divider }]}
                onPress={handleMessage}
              >
                <MaterialIcon name="facebook-messenger" size={scale(20)} color={colors.textTitle} />
                <Text style={[styles.secondaryBtnText, { color: colors.textTitle }]}>Message</Text>
              </TouchableOpacity>
            </>
          )}
          <TouchableOpacity style={[styles.moreBtn, { backgroundColor: colors.divider }]}>
            <Icon name="ellipsis-horizontal" size={scale(20)} color={colors.textTitle} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.horizontalDivider, { backgroundColor: colors.divider }]} />

      {/* Profile specific UI */}
      {isOwnProfile ? (
        <>
            <View style={styles.lockInfoRow}>
                <View style={[styles.lockIconCircle, { backgroundColor: colors.primary + '20' }]}>
                    <Icon name="shield-checkmark" size={scale(20)} color={colors.primary} />
                </View>
                <View style={styles.lockTextContainer}>
                    <Text style={[styles.lockTitle, { color: colors.textTitle }]}>You locked your profile</Text>
                    <TouchableOpacity><Text style={{ color: colors.primary, fontWeight: '600' }}>Learn more</Text></TouchableOpacity>
                </View>
            </View>
            <View style={[styles.thickDivider, { backgroundColor: colors.divider }]} />
        </>
      ) : null}

      <View style={[styles.thickDivider, { backgroundColor: colors.divider }]} />

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{posts.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Posts</Text>
        </View>
        <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>{friendsCount}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Friends</Text>
        </View>
        <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>1990</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Followers</Text>
        </View>
        <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: colors.primary }]}>1456</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Following</Text>
        </View>
      </View>

      <View style={[styles.horizontalDivider, { backgroundColor: colors.divider }]} />

      {/* Intro Section */}
      <View style={styles.introSection}>
        <View style={styles.introItem}>
          <Icon name="briefcase" size={scale(20)} color={colors.textSecondary} style={styles.introIcon} />
          <Text style={[styles.introText, { color: colors.textTitle }]}>
            Founder and CEO at <Text style={{ fontWeight: 'bold' }}>A to Z company Ltd.</Text>
          </Text>
        </View>
        <View style={styles.introItem}>
          <Icon name="school" size={scale(20)} color={colors.textSecondary} style={styles.introIcon} />
          <Text style={[styles.introText, { color: colors.textTitle }]}>
            Studied Computer Science at <Text style={{ fontWeight: 'bold' }}>Harvard University</Text>
          </Text>
        </View>
        <View style={styles.introItem}>
          <Icon name="home" size={scale(20)} color={colors.textSecondary} style={styles.introIcon} />
          <Text style={[styles.introText, { color: colors.textTitle }]}>
            Lives in <Text style={{ fontWeight: 'bold' }}>Mumbai, Maharastra</Text>
          </Text>
        </View>
        <View style={styles.introItem}>
          <Icon name="location" size={scale(20)} color={colors.textSecondary} style={styles.introIcon} />
          <Text style={[styles.introText, { color: colors.textTitle }]}>
            From <Text style={{ fontWeight: 'bold' }}>Mumbai, India.</Text>
          </Text>
        </View>
        <View style={styles.introItem}>
          <Icon name="ellipsis-horizontal" size={scale(20)} color={colors.textSecondary} style={styles.introIcon} />
          <Text style={[styles.introText, { color: colors.textTitle }]}>
            {isOwnProfile ? 'See your about info.' : `See ${profileData?.displayName?.split(' ')[0]}'s about info.`}
          </Text>
        </View>

        {isOwnProfile && (
            <TouchableOpacity style={[styles.editPublicBtn, { backgroundColor: colors.divider }]}>
                <Text style={[styles.editPublicText, { color: colors.textTitle }]}>Edit public details</Text>
            </TouchableOpacity>
        )}
      </View>

      <View style={[styles.horizontalDivider, { backgroundColor: colors.divider }]} />

      {/* Timeline Summary Box */}
      {isOwnProfile && (
        <View style={styles.timelineBox}>
            <View style={styles.timelineHeader}>
                <Text style={[styles.timelineTitle, { color: colors.textTitle }]}>1478 friends posted on your <Text style={{ fontWeight: 'bold' }}>timeline</Text> for your birthday</Text>
                <Icon name="ellipsis-horizontal" size={scale(18)} color={colors.textTitle} />
            </View>
            <TouchableOpacity style={[styles.seeAllBtn, { backgroundColor: colors.primary }]}>
                <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
        </View>
      )}

      <View style={[styles.thickDivider, { backgroundColor: colors.divider }]} />
      
      <View style={[styles.postsSectionHeader, { backgroundColor: colors.surface, borderBottomColor: colors.divider }]}>
        <Typography variant="h3" color={colors.textTitle}>Posts</Typography>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <FeedHeader activeTab="profile" hideSearchRow />
      
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <FeedPost post={item} />}
        ListHeaderComponent={renderHeader}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListFooterComponent={loading ? <ActivityIndicator style={{ margin: 20 }} color={colors.primary} /> : null}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingBottom: verticalScale(20),
  },
  headerContainer: {
    // Background set inline
  },
  coverContainer: {
    width: '100%',
    height: verticalScale(200),
    position: 'relative',
  },
  coverPhoto: {
    width: '100%',
    height: '100%',
  },
  coverEditBtn: {
    position: 'absolute',
    bottom: scale(10),
    right: scale(10),
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  profileInfoArea: {
    alignItems: 'center',
    marginTop: verticalScale(-80),
    paddingBottom: verticalScale(20),
    backgroundColor: 'transparent',
  },
  avatarWrapper: {
    position: 'relative',
  },
  mainAvatar: {
    borderWidth: 4,
    borderColor: '#fff', // Should adapt to theme if surface changes
  },
  avatarEditBtn: {
    position: 'absolute',
    bottom: scale(10),
    right: scale(5),
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#fff',
  },
  userName: {
    marginTop: verticalScale(10),
    fontWeight: 'bold',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    marginTop: verticalScale(20),
    paddingHorizontal: scale(15),
    width: '100%',
    justifyContent: 'center',
  },
  actionBtn: {
    flex: 2,
    flexDirection: 'row',
    height: scale(40),
    borderRadius: scale(6),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(8),
  },
  actionBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: scale(8),
    fontSize: scale(15),
  },
  secondaryBtn: {
    flex: 2,
    flexDirection: 'row',
    height: scale(40),
    borderRadius: scale(6),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(8),
  },
  secondaryBtnText: {
    fontWeight: 'bold',
    marginLeft: scale(8),
    fontSize: scale(15),
  },
  moreBtn: {
    width: scale(44),
    height: scale(40),
    borderRadius: scale(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizontalDivider: {
    height: 1,
    width: '92%',
    alignSelf: 'center',
    marginVertical: verticalScale(10),
  },
  lockInfoRow: {
    flexDirection: 'row',
    paddingHorizontal: scale(15),
    paddingVertical: verticalScale(10),
    alignItems: 'center',
  },
  lockIconCircle: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(12),
  },
  lockTextContainer: {
    flex: 1,
  },
  lockTitle: {
    fontSize: scale(15),
    fontWeight: 'bold',
    marginBottom: scale(2),
  },
  thickDivider: {
    height: verticalScale(10),
    width: '100%',
  },
  statsRow: {
    flexDirection: 'row',
    paddingVertical: verticalScale(12),
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: scale(16),
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: scale(13),
    marginTop: verticalScale(2),
  },
  introSection: {
    paddingHorizontal: scale(15),
    paddingVertical: verticalScale(10),
  },
  introItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(15),
  },
  introIcon: {
    width: scale(30),
  },
  introText: {
    fontSize: scale(15),
    flex: 1,
  },
  editPublicBtn: {
    height: scale(36),
    borderRadius: scale(6),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(10),
  },
  editPublicText: {
    fontWeight: 'bold',
    fontSize: scale(14),
  },
  timelineBox: {
    padding: scale(15),
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(15),
  },
  timelineTitle: {
    flex: 1,
    fontSize: scale(14),
    lineHeight: scale(20),
    marginRight: scale(10),
  },
  seeAllBtn: {
    height: scale(38),
    borderRadius: scale(6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  seeAllText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  postsSectionHeader: {
    padding: scale(15),
    borderBottomWidth: 1,
  },
});
