import React, { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, TextInput, TouchableOpacity, Text, ScrollView, ActivityIndicator, StatusBar, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../../shared/theme/colors';
import { socialService } from '../../../shared/services/SocialService';
import { Avatar } from '../../../shared/components/Avatar';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { MutualFriendAvatars } from '../components/MutualFriendAvatars';
import { FeedHeader } from '../../feed/components/FeedHeader';
import { Typography } from '../../../shared/components/Typography';

export const FriendsScreen = ({ navigation }: any) => {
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
          <Text style={styles.requestName} numberOfLines={1}>{item.senderName}</Text>
          <Text style={styles.requestTime}>Active</Text>
        </View>
        
        {item.mutualCount > 0 && (
          <View style={styles.mutualRow}>
            <MutualFriendAvatars photos={item.mutualPhotos} count={item.mutualCount} />
            <Text style={styles.mutualText}>
              {item.mutualCount} mutual friend{item.mutualCount > 1 ? 's' : ''}
            </Text>
          </View>
        )}

        <View style={styles.requestButtons}>
          <TouchableOpacity 
            style={[styles.button, styles.confirmButton]} 
            onPress={() => handleConfirm(item.uid)}
          >
            <Text style={styles.confirmButtonText}>Confirm</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.button, styles.deleteButton]} 
            onPress={() => handleDelete(item.uid)}
          >
            <Text style={styles.deleteButtonText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderSuggestionItem = ({ item }: { item: any }) => (
    <View style={styles.requestItem}>
      <Avatar uri={item.photoURL} size={90} />
      <View style={styles.requestContent}>
        <Text style={styles.requestName}>{item.displayName}</Text>
        
        <View style={styles.mutualRow}>
          <MutualFriendAvatars photos={item.mutualPhotos} count={item.mutualCount} />
          {item.mutualCount > 0 && (
            <Text style={styles.mutualText}>
              {item.mutualCount} mutual friend{item.mutualCount > 1 ? 's' : ''}
            </Text>
          )}
        </View>

        <View style={styles.requestButtons}>
          <TouchableOpacity 
            style={[styles.button, styles.confirmButton]} 
            onPress={() => handleAddFriend(item.uid)}
          >
            <Text style={styles.confirmButtonText}>Add Friend</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.button, styles.deleteButton]}
            onPress={() => setSuggestions(prev => prev.filter(s => s.uid !== item.uid))}
          >
            <Text style={styles.deleteButtonText}>Remove</Text>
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
          <Text style={styles.friendListName}>{item.displayName}</Text>
          <Text style={styles.friendListMutual}>{item.mutualCount} mutual friends</Text>
        </View>
        
        <View style={styles.friendListActions}>
          <TouchableOpacity 
            style={styles.chatIconBtn}
            onPress={() => navigation.navigate('DirectChat', { otherUserId: item.uid, otherUserName: item.displayName })}
          >
            <MaterialIcon name="facebook-messenger" size={20} color="#000" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.optionsIconBtn} onPress={() => openOptions(item)}>
            <Icon name="ellipsis-horizontal" size={22} color="#65676B" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderSearchResultItem = ({ item }: { item: any }) => (
    <View style={styles.friendItem}>
      <Avatar uri={item.photoURL} size={60} />
      <View style={styles.friendContent}>
        <Text style={styles.friendName}>{item.displayName}</Text>
        <Text style={styles.subText}>{item.email}</Text>
      </View>
      {item.status === 'friends' ? (
        <Icon name="person-check" size={24} color={Colors.success} />
      ) : item.status === 'pending' ? (
        <Text style={styles.statusText}>Sent</Text>
      ) : (
        <TouchableOpacity onPress={() => handleAddFriend(item.uid)} style={styles.addBtn}>
          <Icon name="person-add" size={22} color="#1877F2" />
        </TouchableOpacity>
      )}
    </View>
  );

  const onlineFriends = friends.filter(f => f.presence?.status === 'online');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar backgroundColor={Colors.white} barStyle="dark-content" />
      
      <FeedHeader activeTab="friends" hideSearchRow={true} />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.backBtn}>
             <Icon name="menu" size={scale(28)} color={Colors.black} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Friends</Text>
        </View>
        <TouchableOpacity style={styles.searchCircle} onPress={() => setSearchActive(prev => !prev)}>
          <Icon name="search" size={scale(22)} color={Colors.black} />
        </TouchableOpacity>
      </View>

      {!searchActive && (
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.pill, activeTab === 'suggestions' && styles.activePill]}
            onPress={() => setActiveTab('suggestions')}
          >
            <Text style={[styles.pillText, activeTab === 'suggestions' && styles.activePillText]}>Suggestions</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.pill, activeTab === 'friends' && styles.activePill]}
            onPress={() => setActiveTab('friends')}
          >
            <Text style={[styles.pillText, activeTab === 'friends' && styles.activePillText]}>Your friends</Text>
          </TouchableOpacity>
        </View>
      )}

      {searchActive && (
        <View style={styles.searchBar}>
          <Icon name="search" size={20} color="#65676B" style={styles.searchIcon} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search characters by name or email..."
            value={searchQuery}
            onChangeText={handleSearch}
            autoFocus
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Icon name="close-circle" size={20} color="#65676B" />
            </TouchableOpacity>
          )}
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {loading && <ActivityIndicator style={{ marginTop: 20 }} color="#1877F2" />}

        {searchActive && searchResults.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Search Results</Text>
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
                  <Text style={styles.summaryCount}>{friends.length} friends</Text>
                  <Text style={styles.summaryOnline}>{onlineFriends.length} online</Text>
                </View>
                <TouchableOpacity>
                  <Text style={styles.sortText}>Sort</Text>
                </TouchableOpacity>
              </View>
            )}

            {requests.length > 0 && activeTab === 'suggestions' && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>
                    Friend requests <Text style={{ color: '#E41E3F' }}>{requests.length}</Text>
                  </Text>
                  <TouchableOpacity>
                    <Text style={styles.seeAllText}>See all</Text>
                  </TouchableOpacity>
                </View>
                <FlatList 
                  data={requests}
                  renderItem={renderRequestItem}
                  scrollEnabled={false}
                  keyExtractor={item => item.uid}
                />
                <View style={styles.divider} />
              </View>
            )}

            <View style={[styles.section, activeTab === 'friends' && { paddingTop: 0 }]}>
              {activeTab === 'suggestions' && (
                <Text style={styles.sectionTitle}>People you may know</Text>
              )}
              <FlatList 
                data={activeTab === 'suggestions' ? suggestions : friends}
                renderItem={activeTab === 'suggestions' ? renderSuggestionItem : renderFriendItem}
                scrollEnabled={false}
                keyExtractor={item => item.uid}
                ListEmptyComponent={
                  <Text style={styles.emptyText}>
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
          <View style={styles.modalContent}>
            <View style={styles.modalDragHandle} />
            
            <View style={styles.modalHeader}>
              <Avatar uri={selectedUser?.photoURL} size={60} />
              <View style={styles.modalHeaderText}>
                <Text style={styles.modalName}>{selectedUser?.displayName}</Text>
                <Text style={styles.modalSubText}>
                    Friends since {selectedUser?.friendSince ? new Date(selectedUser.friendSince).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'recently'}
                </Text>
              </View>
            </View>

            <View style={styles.modalOptions}>
              <TouchableOpacity style={styles.modalOption} onPress={() => {
                  setModalVisible(false);
                  navigation.navigate('DirectChat', { otherUserId: selectedUser?.uid, otherUserName: selectedUser?.displayName });
              }}>
                <View style={styles.modalIconBox}>
                  <MaterialIcon name="facebook-messenger" size={24} color="#000" />
                </View>
                <View style={styles.modalOptionText}>
                  <Text style={styles.modalOptionTitle}>Message {selectedUser?.displayName?.split(' ')[0]}</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalOption}>
                <View style={styles.modalIconBox}>
                  <MaterialIcon name="account-cancel" size={24} color="#000" />
                </View>
                <View style={styles.modalOptionText}>
                  <Text style={styles.modalOptionTitle}>Unfollow {selectedUser?.displayName?.split(' ')[0]}</Text>
                  <Text style={styles.modalOptionSub}>Stop seeing posts but stay friends. They won't be notified that you unfollowed.</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalOption}>
                <View style={styles.modalIconBox}>
                  <MaterialIcon name="account-off" size={24} color="#000" />
                </View>
                <View style={styles.modalOptionText}>
                  <Text style={styles.modalOptionTitle}>Block {selectedUser?.displayName?.split(' ')[0]}'s profile</Text>
                  <Text style={styles.modalOptionSub}>{selectedUser?.displayName?.split(' ')[0]} won't be able to see you or contact you on TakeSio.</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity style={styles.modalOption} onPress={async () => {
                  await socialService.removeFriend(selectedUser.uid);
                  setModalVisible(false);
              }}>
                <View style={styles.modalIconBox}>
                  <MaterialIcon name="account-minus" size={24} color="#000" />
                </View>
                <View style={styles.modalOptionText}>
                  <Text style={styles.modalOptionTitle}>Unfriend {selectedUser?.displayName?.split(' ')[0]}</Text>
                  <Text style={styles.modalOptionSub}>Remove {selectedUser?.displayName?.split(' ')[0]} as a friend.</Text>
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
    backgroundColor: '#fff',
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
  headerTitle: {
    fontSize: scale(22),
    fontWeight: 'bold',
    color: '#000',
  },
  searchCircle: {
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    backgroundColor: '#F0F2F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(10),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F2F5',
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
    color: '#000',
  },
  pill: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(8),
    backgroundColor: '#F0F2F5',
    borderRadius: scale(20),
    marginRight: scale(10),
  },
  activePill: {
    backgroundColor: '#E7F3FF',
  },
  pillText: {
    fontSize: scale(15),
    fontWeight: '600',
    color: '#050505',
  },
  activePillText: {
    color: '#1877F2',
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
    color: '#050505',
  },
  summaryOnline: {
    fontSize: scale(15),
    color: '#65676B',
    marginTop: verticalScale(2),
  },
  sortText: {
    fontSize: scale(16),
    color: '#1877F2',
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
    color: '#050505',
    paddingHorizontal: scale(16),
    marginBottom: verticalScale(10),
  },
  seeAllText: {
    fontSize: scale(15),
    color: '#1877F2',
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
    color: '#050505',
    flex: 1,
  },
  requestTime: {
    fontSize: scale(13),
    color: '#65676B',
  },
  mutualRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(4),
    marginBottom: verticalScale(8),
  },
  mutualText: {
    fontSize: scale(14),
    color: '#65676B',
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
    backgroundColor: '#1877F2',
    marginRight: scale(8),
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: scale(15),
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#F0F2F5',
  },
  deleteButtonText: {
    color: '#050505',
    fontSize: scale(15),
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#F0F2F5',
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
    color: '#050505',
  },
  friendListMutual: {
    fontSize: scale(14),
    color: '#65676B',
    marginTop: verticalScale(2),
  },
  friendListActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatIconBtn: {
    width: scale(38),
    height: scale(38),
    backgroundColor: '#F0F2F5',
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
    color: '#050505',
  },
  subText: {
    fontSize: scale(13),
    color: '#65676B',
  },
  statusText: {
    fontSize: scale(14),
    color: '#1877F2',
    fontWeight: '600',
  },
  addBtn: {
    padding: scale(8),
    backgroundColor: '#F0F2F5',
    borderRadius: scale(20),
  },
  emptyText: {
    textAlign: 'center',
    color: '#65676B',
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
    backgroundColor: '#fff',
    borderTopLeftRadius: scale(15),
    borderTopRightRadius: scale(15),
    paddingBottom: verticalScale(30),
  },
  modalDragHandle: {
    width: scale(40),
    height: verticalScale(5),
    backgroundColor: '#CED0D4',
    borderRadius: 5,
    alignSelf: 'center',
    marginVertical: verticalScale(10),
  },
  modalHeader: {
    flexDirection: 'row',
    padding: scale(16),
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
  },
  modalHeaderText: {
    marginLeft: scale(12),
  },
  modalName: {
    fontSize: scale(18),
    fontWeight: 'bold',
    color: '#050505',
  },
  modalSubText: {
    fontSize: scale(14),
    color: '#65676B',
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
    backgroundColor: '#F0F2F5',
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
    color: '#050505',
  },
  modalOptionSub: {
    fontSize: scale(13),
    color: '#65676B',
    marginTop: verticalScale(2),
    lineHeight: scale(18),
  }
});
