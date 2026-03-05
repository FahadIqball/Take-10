import React, { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, TextInput, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Typography } from '../../../shared/components/Typography';
import { Colors } from '../../../shared/theme/colors';
import { GlobalHeader } from '../../../shared/components/GlobalHeader';
import { UserListItem } from '../../../shared/components/UserListItem';
import { socialService } from '../../../shared/services/SocialService';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { BackButton } from '../../../shared/components/BackButton';
import Icon from 'react-native-vector-icons/Ionicons';
import MIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { scale, verticalScale } from '../../../shared/utils/scaling';

export const FriendsScreen = ({ navigation }: any) => {
  const [activeTab, setActiveTab] = useState<'friends' | 'requests' | 'search'>('friends');
  const [friends, setFriends] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubFriends = socialService.subscribeToFriendsList((friendDetails) => {
        setFriends(friendDetails);
    });

    const unsubRequests = socialService.subscribeToFriendRequests((reqs) => {
        setRequests(reqs);
    });

    return () => {
        unsubFriends();
        unsubRequests();
    };
  }, []);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
        const results = await socialService.searchUsers(searchQuery);
        // Enhance results with status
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

  const renderFriendItem = ({ item }: { item: any }) => (
    <UserListItem 
        displayName={item.displayName} 
        email={item.email}
        photoURL={item.photoURL}
        onPress={() => navigation.navigate('DirectChat', {
            otherUserId: item.uid,
            otherUserName: item.displayName
        })}
        rightElement={
            <TouchableOpacity onPress={() => socialService.removeFriend(item.uid)}>
                <MIcon name="account-minus" size={24} color={Colors.error} />
            </TouchableOpacity>
        }
    />
  );

  const renderRequestItem = ({ item }: { item: any }) => (
    <UserListItem 
        displayName={item.senderName} 
        email="Pending Request"
        photoURL={item.senderPhoto}
        rightElement={
            <View style={styles.requestActions}>
                <TouchableOpacity style={styles.actionBtn} onPress={() => socialService.acceptFriendRequest(item.uid)}>
                    <MIcon name="check" size={24} color={Colors.success} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={() => socialService.rejectFriendRequest(item.uid)}>
                    <MIcon name="close" size={24} color={Colors.error} />
                </TouchableOpacity>
            </View>
        }
    />
  );

  const handleAddFriend = async (uid: string) => {
    try {
        await socialService.sendFriendRequest(uid);
        // Refresh results to show pending status
        setSearchResults(prev => prev.map(u => u.uid === uid ? { ...u, status: 'pending' } : u));
    } catch (err: any) {
        console.error(err);
    }
  };

  const handleCancelRequest = async (uid: string) => {
    try {
        await socialService.cancelFriendRequest(uid);
        // Refresh results to show none status
        setSearchResults(prev => prev.map(u => u.uid === uid ? { ...u, status: 'none' } : u));
    } catch (err: any) {
        console.error(err);
    }
  };

  const renderSearchItem = ({ item }: { item: any }) => (
    <UserListItem 
        displayName={item.displayName} 
        email={item.email}
        photoURL={item.photoURL}
        rightElement={
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {/* Direct Message Toggle */}
                <TouchableOpacity 
                    onPress={() => navigation.navigate('DirectChat', { 
                        otherUserId: item.uid, 
                        otherUserName: item.displayName 
                    })}
                    style={{ marginRight: scale(15) }}
                >
                    <MIcon name="message-text-outline" size={24} color={Colors.darkPurple} />
                </TouchableOpacity>

                {item.status === 'friends' ? (
                    <MIcon name="account-check" size={24} color={Colors.success} />
                ) : item.status === 'pending' ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Typography variant="body2" color={Colors.gray} style={{ marginRight: 5 }}>Sent</Typography>
                        <TouchableOpacity onPress={() => handleCancelRequest(item.uid)}>
                            <MIcon name="account-remove" size={24} color={Colors.error} />
                        </TouchableOpacity>
                    </View>
                ) : (
                    <TouchableOpacity onPress={() => handleAddFriend(item.uid)}>
                        <MIcon name="account-plus" size={24} color={Colors.primary} />
                    </TouchableOpacity>
                )}
            </View>
        }
    />
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerWrapper}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="chevron-back" size={scale(28)} color="#000" />
        </TouchableOpacity>
        <Text style={styles.titleStyle}>Friends</Text>
      </View>
      
      <View style={styles.tabs}>
        <TouchableOpacity 
            style={[styles.tab, activeTab === 'friends' && styles.activeTab]} 
            onPress={() => setActiveTab('friends')}
        >
          <Typography variant="h4" color={activeTab === 'friends' ? Colors.primary : Colors.textSecondary}>
            My Friends
          </Typography>
        </TouchableOpacity>
        <TouchableOpacity 
            style={[styles.tab, activeTab === 'requests' && styles.activeTab]} 
            onPress={() => setActiveTab('requests')}
        >
          <Typography variant="h4" color={activeTab === 'requests' ? Colors.primary : Colors.textSecondary}>
            Requests ({requests.length})
          </Typography>
        </TouchableOpacity>
        <TouchableOpacity 
            style={[styles.tab, activeTab === 'search' && styles.activeTab]} 
            onPress={() => setActiveTab('search')}
        >
          <Typography variant="h4" color={activeTab === 'search' ? Colors.primary : Colors.textSecondary}>
            Find
          </Typography>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {activeTab === 'search' && (
            <View style={styles.searchContainer}>
                <TextInput 
                    style={styles.searchInput}
                    placeholder="Search characters..."
                    placeholderTextColor={Colors.gray}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    onSubmitEditing={handleSearch}
                />
                <PrimaryButton title="Search" onPress={handleSearch} loading={loading} style={styles.searchBtn} />
            </View>
        )}

        <FlatList 
            data={activeTab === 'friends' ? friends : activeTab === 'requests' ? requests : searchResults}
            renderItem={activeTab === 'friends' ? renderFriendItem : activeTab === 'requests' ? renderRequestItem : renderSearchItem}
            keyExtractor={item => item.uid}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
                <View style={styles.emptyContainer}>
                    <Typography variant="body1" color={Colors.gray}>
                        {activeTab === 'friends' ? 'No friends yet.' : activeTab === 'requests' ? 'No pending requests.' : 'Search for other characters.'}
                    </Typography>
                </View>
            }
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  headerWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(10),
    paddingBottom: verticalScale(10),
  },
  titleStyle: {
    fontSize: scale(24),
    fontWeight: 'bold',
    marginLeft: scale(15),
    marginBottom: 0,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: scale(10),
    backgroundColor: '#fff',
  },
  tab: {
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    backgroundColor: '#F0F2F5',
    borderRadius: scale(20),
    marginHorizontal: scale(5),
    marginBottom: verticalScale(10),
  },
  activeTab: {
    backgroundColor: '#E7F3FF',
  },
  content: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: scale(15),
    paddingBottom: verticalScale(15),
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    height: verticalScale(40),
    backgroundColor: '#F0F2F5',
    borderRadius: scale(20),
    paddingHorizontal: scale(15),
    color: '#000',
    marginRight: scale(10),
  },
  searchBtn: {
    height: verticalScale(40),
    width: scale(80),
    marginVertical: 0,
    marginHorizontal: 0,
    borderRadius: scale(20),
  },
  list: {
    paddingBottom: verticalScale(20),
  },
  emptyContainer: {
    marginTop: verticalScale(50),
    alignItems: 'center',
  },
  requestActions: {
    flexDirection: 'row',
  },
  actionBtn: {
    marginLeft: scale(10),
    backgroundColor: '#F0F2F5',
    padding: scale(8),
    borderRadius: scale(20),
  }
});
