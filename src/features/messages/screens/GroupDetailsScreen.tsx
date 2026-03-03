import React, { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, TouchableOpacity, Alert, TextInput, Modal, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Typography, PageTitle } from '../../../shared/components/Typography';
import { Colors } from '../../../shared/theme/colors';
import { UserListItem } from '../../../shared/components/UserListItem';
import { BackButton } from '../../../shared/components/BackButton';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import database from '@react-native-firebase/database';
import { groupChatService } from '../../../shared/services/GroupChatService';
import { authService } from '../../../shared/services/AuthService';
import { socialService } from '../../../shared/services/SocialService';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import Icon from 'react-native-vector-icons/Ionicons';

export const GroupDetailsScreen = ({ route, navigation }: any) => {
  const { groupId } = route.params;
  const [members, setMembers] = useState<any[]>([]);
  const [groupInfo, setGroupInfo] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState('');
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null);
  const [friendsModalVisible, setFriendsModalVisible] = useState(false);
  const [friends, setFriends] = useState<any[]>([]);
  const [inviteSearchQuery, setInviteSearchQuery] = useState('');
  const [inviteSearchResults, setInviteSearchResults] = useState<any[]>([]);
  const [inviteSearchLoading, setInviteSearchLoading] = useState(false);
  
  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    const metaRef = database().ref(`/groups/${groupId}/metadata`);
    metaRef.on('value', snapshot => {
      const data = snapshot.val();
      setGroupInfo(data);
      if (data?.name) setNewName(data.name);
    });

    const membersRef = database().ref(`/groups/${groupId}/members`);
    membersRef.on('value', async snapshot => {
      const data = snapshot.val() || {};
      if (currentUser && data[currentUser.uid]) {
        setCurrentUserRole(data[currentUser.uid].role);
      }
      
      const memberList = await Promise.all(Object.entries(data).map(async ([uid, details]: [string, any]) => {
        const profileSnap = await database().ref(`/public_profiles/${uid}`).once('value');
        const profileData = profileSnap.val() || {};
        return {
          uid,
          displayName: profileData.displayName || `User ${uid.slice(0,4)}`,
          email: profileData.email || '',
          role: details.role
        };
      }));
      setMembers(memberList);
    });

    return () => {
      metaRef.off();
      membersRef.off();
    };
  }, [groupId, currentUser]);

  const handleUpdateName = async () => {
    if (!newName.trim() || newName === groupInfo.name) {
      setIsEditing(false);
      return;
    }
    try {
      await groupChatService.updateGroupName(groupId, newName);
      setIsEditing(false);
    } catch (err) {
      Alert.alert('Error', 'Failed to update name');
    }
  };

  const handleRemoveMember = (uid: string, name: string) => {
    if (uid === currentUser?.uid) return;
    
    Alert.alert(
      'Remove Member',
      `Are you sure you want to remove ${name} from the group?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', onPress: () => groupChatService.removeMember(groupId, uid), style: 'destructive' }
      ]
    );
  };

  const handleLeaveGroup = () => {
    Alert.alert(
      'Leave Group',
      'Are you sure you want to leave this group?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Leave', 
          onPress: async () => {
            await groupChatService.leaveGroup(groupId);
            navigation.navigate('Messages');
          }, 
          style: 'destructive' 
        }
      ]
    );
  };

  const handleDeleteGroup = () => {
    Alert.alert(
      'Delete Group',
      'This will permanentely delete the group for all members. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          onPress: async () => {
            await groupChatService.deleteGroup(groupId);
            navigation.navigate('Messages');
          }, 
          style: 'destructive' 
        }
      ]
    );
  };

  const openInviteModal = async () => {
    setInviteSearchQuery('');
    setInviteSearchResults([]);
    // Only show friends who are NOT already in the group
    socialService.subscribeToFriendsList((friendObjects) => {
      const filtered = friendObjects.filter(f => !members.find(m => m.uid === f.uid));
      setFriends(filtered);
    });
    setFriendsModalVisible(true);
  };

  const handleInviteSearch = async () => {
      if (!inviteSearchQuery.trim()) {
          setInviteSearchResults([]);
          return;
      }
      setInviteSearchLoading(true);
      try {
          const results = await socialService.searchUsers(inviteSearchQuery);
          // Filter out users already in the group
          const filtered = results.filter(u => !members.find(m => m.uid === u.uid));
          setInviteSearchResults(filtered);
      } catch (err) {
          console.error(err);
      } finally {
          setInviteSearchLoading(false);
      }
  };

  const handleInvite = async (uid: string) => {
    try {
      await groupChatService.addMember(groupId, uid);
      Alert.alert('Success', 'Member added');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const toggleInvitePermission = async () => {
      const currentPermission = groupInfo?.invitePermission || 'everyone';
      const newPermission = currentPermission === 'everyone' ? 'admin' : 'everyone';
      
      try {
          await groupChatService.updateInvitePermission(groupId, newPermission);
          // State will update via the firebase listener in useEffect
      } catch (err: any) {
          Alert.alert('Error', err.message);
      }
  };

  const renderMemberItem = ({ item }: { item: any }) => (
    <UserListItem 
        displayName={item.displayName} 
        email={item.role === 'admin' ? 'Group Admin' : 'Member'}
        rightElement={
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {item.role === 'admin' ? (
                    <Icon name="shield-checkmark" size={20} color={Colors.primary} />
                ) : (
                    currentUserRole === 'admin' && (
                        <TouchableOpacity onPress={() => handleRemoveMember(item.uid, item.displayName)}>
                            <Icon name="close-circle" size={24} color={Colors.error} />
                        </TouchableOpacity>
                    )
                )}
            </View>
        }
    />
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerWrapper}>
        <BackButton />
        <PageTitle style={styles.titleStyle}>Group Settings</PageTitle>
        {currentUserRole === 'admin' && (
             <TouchableOpacity style={styles.editBtn} onPress={() => setIsEditing(!isEditing)}>
                <Icon name={isEditing ? "checkmark-circle" : "create-outline"} size={28} color={Colors.primary} />
             </TouchableOpacity>
        )}
      </View>

      <View style={styles.infoSection}>
        <View style={styles.avatarLarge}>
          <Typography variant="title" color={Colors.white}>
            {groupInfo?.name?.charAt(0).toUpperCase() || 'G'}
          </Typography>
        </View>
        
        {isEditing ? (
            <TextInput 
                style={styles.nameInput}
                value={newName}
                onChangeText={setNewName}
                onBlur={handleUpdateName}
                autoFocus
            />
        ) : (
            <Typography variant="h3" color={Colors.textTitle} style={styles.groupName}>
                {groupInfo?.name}
            </Typography>
        )}
        
        <Typography variant="body2" color={Colors.gray}>
            Created {new Date(groupInfo?.createdAt).toLocaleDateString()}
        </Typography>
      </View>

      {currentUserRole === 'admin' && (
          <View style={styles.permissionSection}>
              <View style={styles.permissionItem}>
                  <View style={styles.permissionText}>
                      <Typography variant="h4" color={Colors.textTitle} style={{ fontWeight: 'bold' }}>Admin Only Invites</Typography>
                      <Typography variant="body2" color={Colors.textSecondary}>
                          {groupInfo?.invitePermission === 'admin' ? 'Only admins can add new members' : 'Everyone can add new members'}
                      </Typography>
                  </View>
                  <Switch 
                      value={groupInfo?.invitePermission === 'admin'}
                      onValueChange={toggleInvitePermission}
                      thumbColor={groupInfo?.invitePermission === 'admin' ? Colors.primary : Colors.gray}
                      trackColor={{ false: 'rgba(0,0,0,0.1)', true: 'rgba(38, 212, 108, 0.4)' }}
                  />
              </View>
          </View>
      )}

      <View style={styles.membersSection}>
        <View style={styles.sectionHeader}>
            <Typography variant="h4" color={Colors.textSecondary}>
                MEMBERS ({members.length})
            </Typography>
            {(currentUserRole === 'admin' || groupInfo?.invitePermission !== 'admin') && (
                <TouchableOpacity onPress={openInviteModal}>
                    <Icon name="person-add" size={24} color={Colors.primary} />
                </TouchableOpacity>
            )}
        </View>
        <FlatList 
            data={members}
            renderItem={renderMemberItem}
            keyExtractor={item => item.uid}
            contentContainerStyle={styles.list}
        />
      </View>

      <View style={styles.footer}>
        <PrimaryButton 
            title="Leave Group" 
            onPress={handleLeaveGroup} 
            style={styles.leaveBtn} 
        />
        {currentUserRole === 'admin' && (
            <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteGroup}>
                <Typography variant="body1" color={Colors.error}>Delete Group</Typography>
            </TouchableOpacity>
        )}
      </View>

      <Modal visible={friendsModalVisible} animationType="slide" transparent>
          <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                     <View style={styles.modalHeader}>
                        <Typography variant="h3" color={Colors.textTitle}>Add to Group</Typography>
                        <TouchableOpacity onPress={() => setFriendsModalVisible(false)}>
                            <Icon name="close" size={28} color={Colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    {/* Search Bar in Modal */}
                    <View style={styles.modalSearchContainer}>
                        <TextInput 
                            style={styles.modalSearchInput}
                            placeholder="Search by name or email..."
                            placeholderTextColor={Colors.gray}
                            value={inviteSearchQuery}
                            onChangeText={setInviteSearchQuery}
                            onSubmitEditing={handleInviteSearch}
                        />
                        <TouchableOpacity onPress={handleInviteSearch} style={styles.modalSearchBtn}>
                            <Icon name="search" size={24} color={Colors.white} />
                        </TouchableOpacity>
                    </View>

                    <FlatList 
                        data={inviteSearchQuery.trim() ? inviteSearchResults : friends}
                        keyExtractor={item => item.uid}
                        renderItem={({ item }) => (
                            <UserListItem 
                                displayName={item.displayName}
                                email={item.email}
                                rightElement={
                                    <TouchableOpacity 
                                        style={styles.modalInviteBtn}
                                        onPress={() => handleInvite(item.uid)}
                                    >
                                        <Typography variant="h4" color={Colors.white}>Add</Typography>
                                    </TouchableOpacity>
                                }
                            />
                        )}
                        ListEmptyComponent={
                            <Typography variant="body1" color={Colors.gray} style={{ textAlign: 'center', marginTop: 20 }}>
                                {inviteSearchLoading ? 'Searching...' : inviteSearchQuery.trim() ? 'No users found.' : 'No friends to invite.'}
                            </Typography>
                        }
                    />
              </View>
          </View>
      </Modal>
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
  editBtn: {
    position: 'absolute',
    right: 20,
    top: verticalScale(40),
  },
  infoSection: {
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  avatarLarge: {
    width: scale(100),
    height: scale(100),
    borderRadius: scale(50),
    backgroundColor: Colors.darkPurple,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  groupName: {
    fontSize: scale(24),
    marginBottom: 5,
  },
  nameInput: {
    fontSize: scale(24),
    color: Colors.textTitle,
    fontWeight: 'bold',
    borderBottomWidth: 1,
    borderBottomColor: Colors.primary,
    marginBottom: 5,
    textAlign: 'center',
    width: '80%',
  },
  membersSection: {
    flex: 1,
    padding: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  list: {
    paddingBottom: 20,
  },
  footer: {
    padding: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  leaveBtn: {
    backgroundColor: 'rgba(255, 82, 82, 0.1)',
    borderWidth: 1,
    borderColor: Colors.error,
  },
  deleteBtn: {
    marginTop: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    height: '70%',
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalInviteBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSearchContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: Colors.surface,
    borderRadius: 25,
    paddingHorizontal: 15,
    alignItems: 'center',
    height: verticalScale(50),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  modalSearchInput: {
    flex: 1,
    fontSize: scale(16),
    color: Colors.textTitle,
    fontWeight: '600',
  },
  modalSearchBtn: {
     backgroundColor: Colors.primary,
     padding: 8,
     borderRadius: 20,
  },
  permissionSection: {
    padding: 15,
    backgroundColor: Colors.surface,
    marginTop: 10,
    marginHorizontal: 15,
    borderRadius: 16,
    elevation: 1,
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  permissionText: {
    flex: 1,
    marginRight: 10,
  }
});
