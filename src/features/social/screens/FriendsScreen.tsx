import React, { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Typography, PageTitle } from '../../../shared/components/Typography';
import { Colors } from '../../../shared/theme/colors';
import { GlobalHeader } from '../../../shared/components/GlobalHeader';
import { UserListItem } from '../../../shared/components/UserListItem';
import { socialService } from '../../../shared/services/SocialService';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { BackButton } from '../../../shared/components/BackButton';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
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
        onPress={() => navigation.navigate('DirectChat', {
            otherUserId: item.uid,
            otherUserName: item.displayName
        })}
        rightElement={
            <TouchableOpacity onPress={() => socialService.removeFriend(item.uid)}>
                <Icon name="account-minus" size={24} color={Colors.error} />
            </TouchableOpacity>
        }
    />
  );

  const renderRequestItem = ({ item }: { item: any }) => (
    <UserListItem 
        displayName={item.senderName} 
        email="Pending Request"
        rightElement={
            <View style={styles.requestActions}>
                <TouchableOpacity style={styles.actionBtn} onPress={() => socialService.acceptFriendRequest(item.uid)}>
                    <Icon name="check" size={24} color={Colors.success} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn} onPress={() => socialService.rejectFriendRequest(item.uid)}>
                    <Icon name="close" size={24} color={Colors.error} />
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
                    <Icon name="message-text-outline" size={24} color={Colors.darkPurple} />
                </TouchableOpacity>

                {item.status === 'friends' ? (
                    <Icon name="account-check" size={24} color={Colors.success} />
                ) : item.status === 'pending' ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Typography variant="body2" color={Colors.gray} style={{ marginRight: 5 }}>Sent</Typography>
                        <TouchableOpacity onPress={() => handleCancelRequest(item.uid)}>
                            <Icon name="account-remove" size={24} color={Colors.error} />
                        </TouchableOpacity>
                    </View>
                ) : (
                    <TouchableOpacity onPress={() => handleAddFriend(item.uid)}>
                        <Icon name="account-plus" size={24} color={Colors.primary} />
                    </TouchableOpacity>
                )}
            </View>
        }
    />
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerWrapper}>
        <BackButton />
        <PageTitle style={styles.titleStyle}>Friends</PageTitle>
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
    backgroundColor: Colors.background,
  },
  headerWrapper: {
    paddingTop: verticalScale(40),
    alignItems: 'center',
    position: 'relative',
  },
  titleStyle: {
    marginBottom: verticalScale(20),
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Colors.surface,
    paddingHorizontal: 10,
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: Colors.primary,
  },
  content: {
    flex: 1,
    padding: 15,
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    height: verticalScale(48),
    backgroundColor: Colors.surface,
    borderRadius: 8,
    paddingHorizontal: 15,
    color: Colors.black,
    marginRight: 10,
  },
  searchBtn: {
    height: verticalScale(48),
    width: scale(80),
    marginVertical: 0,
    marginHorizontal: 0,
  },
  list: {
    paddingBottom: 20,
  },
  emptyContainer: {
    marginTop: 50,
    alignItems: 'center',
  },
  requestActions: {
    flexDirection: 'row',
  },
  actionBtn: {
    marginLeft: 10,
  }
});
