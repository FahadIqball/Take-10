import React, { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, TextInput, TouchableOpacity, Text, ScrollView, ActivityIndicator, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { socialService } from '../../../shared/services/SocialService';
import { Avatar } from '../../../shared/components/Avatar';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { MutualFriendAvatars } from '../components/MutualFriendAvatars';
import { FeedHeader } from '../../feed/components/FeedHeader';
import { Typography } from '../../../shared/components/Typography';
import { useTheme } from '../../../shared/theme/ThemeProvider';

export const FriendsScreen = ({ navigation }: any) => {
  const { colors, isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<'suggestions' | 'friends'>('friends');
  const [friends, setFriends] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchActive, setSearchActive] = useState(false);
  
  // Modal State
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    const unsubFriends = socialService.subscribeToFriendsList((friendDetails) => {
      setFriends(friendDetails);
    });

    const unsubRequests = socialService.subscribeToFriendRequests((reqs) => {
      setRequests(reqs);
    });

    loadSuggestions();

    return () => {
      unsubFriends();
      unsubRequests();
    };
  }, []);

  const loadSuggestions = async () => {
    const data = await socialService.getSuggestions();
    setSuggestions(data);
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      setSearchActive(false);
      return;
    }
    setSearchActive(true);
    setLoading(true);
    try {
      const results = await socialService.searchUsers(query);
      const resultsWithStatus = await Promise.all(results.map(async (u) => {
         const status = await socialService.getFriendshipStatus(u.uid);
         return { ...u, status };
      }));
      setSearchResults(resultsWithStatus);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (senderId: string) => {
    try {
      await socialService.acceptFriendRequest(senderId);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (senderId: string) => {
    try {
      await socialService.rejectFriendRequest(senderId);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddFriend = async (uid: string) => {
    try {
      await socialService.sendFriendRequest(uid);
      setSuggestions(prev => prev.filter(s => s.uid !== uid));
      setSearchResults(prev => prev.map(u => u.uid === uid ? { ...u, status: 'pending' } : u));
    } catch (err) {
      console.error(err);
    }
  };

  const openOptions = (user: any) => {
    setSelectedUser(user);
    setModalVisible(true);
  };

  const renderRequestItem = ({ item }: { item: any }) => (
    <View style={styles.requestItem}>
      <Avatar uri={item.senderPhoto} size={90} />
      <View style={styles.requestContent}>
        <View style={styles.requestHeader}>
          <Text style={[styles.requestName, { color: colors.textTitle }]} numberOfLines={1}>{item.senderName}</Text>
          <Text style={[styles.requestTime, { color: colors.textSecondary }]}>Active</Text>
        </View>
        
        {item.mutualCount > 0 && (
          <View style={styles.mutualRow}>
            <MutualFriendAvatars photos={item.mutualPhotos} count={item.mutualCount} />
            <Text style={[styles.mutualText, { color: colors.textSecondary }]}>
              {item.mutualCount} mutual friend{item.mutualCount > 1 ? 's' : ''}
            </Text>
          </View>
        )}

        <View style={styles.requestButtons}>
          <TouchableOpacity 
            style={[styles.button, styles.confirmButton, { backgroundColor: colors.primary }]} 
            onPress={() => handleConfirm(item.uid)}
          >
            <Text style={styles.confirmButtonText}>Confirm</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.button, styles.deleteButton, { backgroundColor: colors.divider }]} 
            onPress={() => handleDelete(item.uid)}
          >
            <Text style={[styles.deleteButtonText, { color: colors.textTitle }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderSuggestionItem = ({ item }: { item: any }) => (
    <View style={styles.requestItem}>
      <Avatar uri={item.photoURL} size={90} />
      <View style={styles.requestContent}>
        <Text style={[styles.requestName, { color: colors.textTitle }]}>{item.displayName}</Text>
        
        <View style={styles.mutualRow}>
          <MutualFriendAvatars photos={item.mutualPhotos} count={item.mutualCount} />
          {item.mutualCount > 0 && (
            <Text style={[styles.mutualText, { color: colors.textSecondary }]}>
              {item.mutualCount} mutual friend{item.mutualCount > 1 ? 's' : ''}
            </Text>
          )}
        </View>

        <View style={styles.requestButtons}>
          <TouchableOpacity 
            style={[styles.button, styles.confirmButton, { backgroundColor: colors.primary }]} 
            onPress={() => handleAddFriend(item.uid)}
          >
            <Text style={styles.confirmButtonText}>Add Friend</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.button, styles.deleteButton, { backgroundColor: colors.divider }]}
            onPress={() => setSuggestions(prev => prev.filter(s => s.uid !== item.uid))}
          >
            <Text style={[styles.deleteButtonText, { color: colors.textTitle }]}>Remove</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const formatPresenceTime = (timestamp: number) => {
    if (!timestamp) return '';
    const diff = Date.now() - timestamp;
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);

    if (mins < 60) return `${mins}m`;
    if (hours < 24) return `${hours}h`;
    return `${days}d`;
  };

  const renderFriendItem = ({ item }: { item: any }) => {
    const isOnline = item.presence?.status === 'online';
    const lastSeenText = !isOnline ? formatPresenceTime(item.presence?.lastSeen) : '';

    return (
      <View style={styles.friendListItem}>
        <Avatar 
          uri={item.photoURL} 
          size={64} 
          statusBadge={{
            status: isOnline ? 'online' : 'offline',
            timeText: lastSeenText
          }}
        />
        <View style={styles.friendListContent}>
          <Text style={[styles.friendListName, { color: colors.textTitle }]}>{item.displayName}</Text>
          <Text style={[styles.friendListMutual, { color: colors.textSecondary }]}>{item.mutualCount} mutual friends</Text>
        </View>
        
        <View style={styles.friendListActions}>
          <TouchableOpacity 
            style={[styles.chatIconBtn, { backgroundColor: colors.divider }]}
            onPress={() => navigation.navigate('DirectChat', { otherUserId: item.uid, otherUserName: item.displayName })}
          >
            <MaterialIcon name="facebook-messenger" size={20} color={colors.textTitle} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.optionsIconBtn} onPress={() => openOptions(item)}>
            <Icon name="ellipsis-horizontal" size={22} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderSearchResultItem = ({ item }: { item: any }) => (
    <View style={styles.friendItem}>
      <Avatar uri={item.photoURL} size={60} />
      <View style={styles.friendContent}>
        <Text style={[styles.friendName, { color: colors.textTitle }]}>{item.displayName}</Text>
        <Text style={[styles.subText, { color: colors.textSecondary }]}>{item.email}</Text>
      </View>
      {item.status === 'friends' ? (
        <Icon name="person-check" size={24} color={colors.success} />
      ) : item.status === 'pending' ? (
        <Text style={[styles.statusText, { color: colors.primary }]}>Sent</Text>
      ) : (
        <TouchableOpacity onPress={() => handleAddFriend(item.uid)} style={[styles.addBtn, { backgroundColor: colors.divider }]}>
          <Icon name="person-add" size={22} color={colors.primary} />
        </TouchableOpacity>
      )}
    </View>
  );

  const onlineFriends = friends.filter(f => f.presence?.status === 'online');

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.surface }]} edges={['top']}>
      
      <FeedHeader activeTab="friends" hideSearchRow={true} />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.backBtn}>
             <Icon name="menu" size={scale(28)} color={colors.textTitle} />
          </TouchableOpacity>
          <Typography variant="h3" color={colors.textTitle}>Friends</Typography>
        </View>
        <TouchableOpacity style={[styles.searchCircle, { backgroundColor: colors.divider }]} onPress={() => setSearchActive(prev => !prev)}>
          <Icon name="search" size={scale(22)} color={colors.textTitle} />
        </TouchableOpacity>
      </View>

      {!searchActive && (
        <View style={[styles.tabContainer, { borderBottomColor: colors.divider }]}>
          <TouchableOpacity 
            style={[styles.pill, { backgroundColor: colors.divider }, activeTab === 'suggestions' && { backgroundColor: isDark ? colors.primary : '#E7F3FF' }]}
            onPress={() => setActiveTab('suggestions')}
          >
            <Text style={[styles.pillText, { color: colors.textTitle }, activeTab === 'suggestions' && { color: isDark ? colors.white : colors.primary }]}>Suggestions</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.pill, { backgroundColor: colors.divider }, activeTab === 'friends' && { backgroundColor: isDark ? colors.primary : '#E7F3FF' }]}
            onPress={() => setActiveTab('friends')}
          >
            <Text style={[styles.pillText, { color: colors.textTitle }, activeTab === 'friends' && { color: isDark ? colors.white : colors.primary }]}>Your friends</Text>
          </TouchableOpacity>
        </View>
      )}

      {searchActive && (
        <View style={[styles.searchBar, { backgroundColor: colors.divider }]}>
          <Icon name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
          <TextInput 
            style={[styles.searchInput, { color: colors.textTitle }]}
            placeholder="Search friends..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={handleSearch}
            autoFocus
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Icon name="close-circle" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {loading && <ActivityIndicator style={{ marginTop: 20 }} color={colors.primary} />}

        {searchActive && searchResults.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.textTitle }]}>Search Results</Text>
            <FlatList 
              data={searchResults}
              renderItem={renderSearchResultItem}
              scrollEnabled={false}
              keyExtractor={item => item.uid}
            />
          </View>
        )}

        {!searchActive && (
          <>
            {activeTab === 'friends' && (
              <View style={styles.friendsSummary}>
                <View>
                  <Text style={[styles.summaryCount, { color: colors.textTitle }]}>{friends.length} friends</Text>
                  <Text style={[styles.summaryOnline, { color: colors.textSecondary }]}>{onlineFriends.length} online</Text>
                </View>
                <TouchableOpacity>
                  <Text style={[styles.sortText, { color: colors.primary }]}>Sort</Text>
                </TouchableOpacity>
              </View>
            )}

            {requests.length > 0 && activeTab === 'suggestions' && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: colors.textTitle }]}>
                    Friend requests <Text style={{ color: colors.error }}>{requests.length}</Text>
                  </Text>
                  <TouchableOpacity>
                    <Text style={[styles.seeAllText, { color: colors.primary }]}>See all</Text>
                  </TouchableOpacity>
                </View>
                <FlatList 
                  data={requests}
                  renderItem={renderRequestItem}
                  scrollEnabled={false}
                  keyExtractor={item => item.uid}
                />
                <View style={[styles.divider, { backgroundColor: colors.divider }]} />
              </View>
            )}

            <View style={[styles.section, activeTab === 'friends' && { paddingTop: 0 }]}>
              {activeTab === 'suggestions' && (
                <Text style={[styles.sectionTitle, { color: colors.textTitle }]}>People you may know</Text>
              )}
              <FlatList 
                data={activeTab === 'suggestions' ? suggestions : friends}
                renderItem={activeTab === 'suggestions' ? renderSuggestionItem : renderFriendItem}
                scrollEnabled={false}
                keyExtractor={item => item.uid}
                ListEmptyComponent={
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    {activeTab === 'suggestions' ? 'No suggestions available.' : 'You haven\'t added any friends yet.'}
                  </Text>
                }
              />
            </View>
          </>
        )}
      </ScrollView>

      {/* Options Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setModalVisible(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={[styles.modalDragHandle, { backgroundColor: colors.divider }]} />
            
            <View style={[styles.modalHeader, { borderBottomColor: colors.divider }]}>
              <Avatar uri={selectedUser?.photoURL} size={60} />
              <View style={styles.modalHeaderText}>
                <Text style={[styles.modalName, { color: colors.textTitle }]}>{selectedUser?.displayName}</Text>
                <Text style={[styles.modalSubText, { color: colors.textSecondary }]}>
                    Friends since {selectedUser?.friendSince ? new Date(selectedUser.friendSince).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'recently'}
                </Text>
              </View>
            </View>

            <View style={styles.modalOptions}>
              <TouchableOpacity style={styles.modalOption} onPress={() => {
                  setModalVisible(false);
                  navigation.navigate('DirectChat', { otherUserId: selectedUser?.uid, otherUserName: selectedUser?.displayName });
              }}>
                <View style={[styles.modalIconBox, { backgroundColor: colors.divider }]}>
                  <MaterialIcon name="facebook-messenger" size={24} color={colors.textTitle} />
                </View>
                <View style={styles.modalOptionText}>
                  <Text style={[styles.modalOptionTitle, { color: colors.textTitle }]}>Message {selectedUser?.displayName?.split(' ')[0]}</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalOption}>
                <View style={[styles.modalIconBox, { backgroundColor: colors.divider }]}>
                  <MaterialIcon name="account-cancel" size={24} color={colors.textTitle} />
                </View>
                <View style={styles.modalOptionText}>
                  <Text style={[styles.modalOptionTitle, { color: colors.textTitle }]}>Unfollow {selectedUser?.displayName?.split(' ')[0]}</Text>
                  <Text style={[styles.modalOptionSub, { color: colors.textSecondary }]}>Stop seeing posts but stay friends. They won't be notified that you unfollowed.</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalOption}>
                <View style={[styles.modalIconBox, { backgroundColor: colors.divider }]}>
                  <MaterialIcon name="account-off" size={24} color={colors.textTitle} />
                </View>
                <View style={styles.modalOptionText}>
                  <Text style={[styles.modalOptionTitle, { color: colors.textTitle }]}>Block {selectedUser?.displayName?.split(' ')[0]}'s profile</Text>
                  <Text style={[styles.modalOptionSub, { color: colors.textSecondary }]}>{selectedUser?.displayName?.split(' ')[0]} won't be able to see you or contact you on TakeSio.</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalOption} onPress={async () => {
                  await socialService.removeFriend(selectedUser.uid);
                  setModalVisible(false);
              }}>
                <View style={[styles.modalIconBox, { backgroundColor: colors.divider }]}>
                  <MaterialIcon name="account-minus" size={24} color={colors.textTitle} />
                </View>
                <View style={styles.modalOptionText}>
                  <Text style={[styles.modalOptionTitle, { color: colors.textTitle }]}>Unfriend {selectedUser?.displayName?.split(' ')[0]}</Text>
                  <Text style={[styles.modalOptionSub, { color: colors.textSecondary }]}>Remove {selectedUser?.displayName?.split(' ')[0]} as a friend.</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(16),
    height: verticalScale(50),
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    marginRight: scale(10),
  },
  searchCircle: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(10),
    borderBottomWidth: 1,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: scale(16),
    marginVertical: verticalScale(10),
    borderRadius: scale(20),
    paddingHorizontal: scale(12),
    height: verticalScale(40),
  },
  searchIcon: {
    marginRight: scale(8),
  },
  searchInput: {
    flex: 1,
    fontSize: scale(15),
  },
  pill: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(8),
    borderRadius: scale(20),
    marginRight: scale(10),
  },
  pillText: {
    fontSize: scale(15),
    fontWeight: '600',
  },
  scrollContent: {
    paddingBottom: verticalScale(20),
  },
  friendsSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(5),
  },
  summaryCount: {
    fontSize: scale(20),
    fontWeight: 'bold',
  },
  summaryOnline: {
    fontSize: scale(15),
    marginTop: verticalScale(2),
  },
  sortText: {
    fontSize: scale(16),
    fontWeight: '500',
  },
  section: {
    paddingTop: verticalScale(15),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    marginBottom: verticalScale(10),
  },
  sectionTitle: {
    fontSize: scale(18),
    fontWeight: 'bold',
    paddingHorizontal: scale(16),
    marginBottom: verticalScale(10),
  },
  seeAllText: {
    fontSize: scale(15),
  },
  requestItem: {
    flexDirection: 'row',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(8),
  },
  requestContent: {
    flex: 1,
    marginLeft: scale(12),
    justifyContent: 'center',
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  requestName: {
    fontSize: scale(17),
    fontWeight: 'bold',
    flex: 1,
  },
  requestTime: {
    fontSize: scale(13),
  },
  mutualRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(4),
    marginBottom: verticalScale(8),
  },
  mutualText: {
    fontSize: scale(14),
  },
  requestButtons: {
    flexDirection: 'row',
  },
  button: {
    flex: 1,
    height: verticalScale(36),
    borderRadius: scale(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButton: {
    marginRight: scale(8),
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: scale(15),
    fontWeight: '600',
  },
  deleteButton: {
  },
  deleteButtonText: {
    fontSize: scale(15),
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginHorizontal: scale(16),
    marginTop: verticalScale(15),
  },
  friendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(10),
  },
  friendListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(10),
  },
  friendListContent: {
    flex: 1,
    marginLeft: scale(12),
  },
  friendListName: {
    fontSize: scale(17),
    fontWeight: 'bold',
  },
  friendListMutual: {
    fontSize: scale(14),
    marginTop: verticalScale(2),
  },
  friendListActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatIconBtn: {
    width: scale(38),
    height: scale(38),
    borderRadius: scale(8),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(12),
  },
  optionsIconBtn: {
    padding: scale(6),
  },
  friendContent: {
    flex: 1,
    marginLeft: scale(12),
  },
  friendName: {
    fontSize: scale(16),
    fontWeight: '600',
  },
  subText: {
    fontSize: scale(13),
  },
  statusText: {
    fontSize: scale(14),
    fontWeight: '600',
  },
  addBtn: {
    padding: scale(8),
    borderRadius: scale(20),
  },
  emptyText: {
    textAlign: 'center',
    marginTop: verticalScale(20),
    paddingHorizontal: scale(20),
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: scale(15),
    borderTopRightRadius: scale(15),
    paddingBottom: verticalScale(30),
  },
  modalDragHandle: {
    width: scale(40),
    height: verticalScale(5),
    borderRadius: 5,
    alignSelf: 'center',
    marginVertical: verticalScale(10),
  },
  modalHeader: {
    flexDirection: 'row',
    padding: scale(16),
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  modalHeaderText: {
    marginLeft: scale(12),
  },
  modalName: {
    fontSize: scale(18),
    fontWeight: 'bold',
  },
  modalSubText: {
    fontSize: scale(14),
    marginTop: verticalScale(2),
  },
  modalOptions: {
    paddingTop: verticalScale(10),
  },
  modalOption: {
    flexDirection: 'row',
    padding: scale(16),
    alignItems: 'center',
  },
  modalIconBox: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: scale(12),
  },
  modalOptionText: {
    flex: 1,
  },
  modalOptionTitle: {
    fontSize: scale(16),
    fontWeight: '600',
  },
  modalOptionSub: {
    fontSize: scale(13),
    marginTop: verticalScale(2),
    lineHeight: scale(18),
  }
});
