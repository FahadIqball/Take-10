import React, { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, TextInput, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Typography, PageTitle } from '../../../shared/components/Typography';
import { Colors } from '../../../shared/theme/colors';
import { UserListItem } from '../../../shared/components/UserListItem';
import { socialService } from '../../../shared/services/SocialService';
import { groupChatService } from '../../../shared/services/GroupChatService';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { BackButton } from '../../../shared/components/BackButton';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { scale, verticalScale } from '../../../shared/utils/scaling';

export const CreateGroupScreen = ({ navigation }: any) => {
  const [groupName, setGroupName] = useState('');
  const [friends, setFriends] = useState<any[]>([]);
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsub = socialService.subscribeToFriendsList((friendDetails) => {
      setFriends(friendDetails);
    });
    return unsub;
  }, []);

  const toggleFriend = (uid: string) => {
    if (selectedFriends.includes(uid)) {
      setSelectedFriends(selectedFriends.filter(id => id !== uid));
    } else {
      setSelectedFriends([...selectedFriends, uid]);
    }
  };

  const handleCreate = async () => {
    if (!groupName.trim()) {
      Alert.alert('Error', 'Please enter a group name');
      return;
    }
    if (selectedFriends.length === 0) {
      Alert.alert('Error', 'Please select at least one friend');
      return;
    }

    setLoading(true);
    try {
      const groupId = await groupChatService.createGroup(groupName, selectedFriends);
      navigation.replace('GroupChat', { groupId, groupName });
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  const renderFriendItem = ({ item }: { item: any }) => {
    const isSelected = selectedFriends.includes(item.uid);
    return (
      <UserListItem 
          displayName={item.displayName} 
          email={item.email}
          onPress={() => toggleFriend(item.uid)}
          rightElement={
              <Icon 
                name={isSelected ? "checkbox-marked" : "checkbox-blank-outline"} 
                size={24} 
                color={isSelected ? Colors.primary : Colors.gray} 
              />
          }
      />
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerWrapper}>
        <BackButton />
        <PageTitle style={styles.titleStyle}>New Group</PageTitle>
      </View>

      <View style={styles.inputContainer}>
        <TextInput 
            style={styles.nameInput}
            placeholder="Group Name"
            placeholderTextColor={Colors.gray}
            value={groupName}
            onChangeText={setGroupName}
        />
      </View>

      <View style={styles.friendListContainer}>
        <Typography variant="h4" color={Colors.textSecondary} style={styles.sectionTitle}>
          SELECT FRIENDS ({selectedFriends.length})
        </Typography>
        <FlatList 
            data={friends}
            renderItem={renderFriendItem}
            keyExtractor={item => item.uid}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
                <View style={styles.emptyContainer}>
                    <Typography variant="body1" color={Colors.gray}>
                        Add friends first to create a group.
                    </Typography>
                </View>
            }
        />
      </View>

      <View style={styles.footer}>
        <PrimaryButton 
            title="Create Group" 
            onPress={handleCreate} 
            loading={loading}
            style={styles.createBtn}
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
  inputContainer: {
    padding: 15,
  },
  nameInput: {
    height: verticalScale(56),
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 20,
    fontSize: scale(16),
    color: Colors.black,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  friendListContainer: {
    flex: 1,
    paddingHorizontal: 15,
  },
  sectionTitle: {
    marginBottom: 10,
    marginLeft: 5,
  },
  list: {
    paddingBottom: 20,
  },
  footer: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: Colors.surface,
    backgroundColor: Colors.background,
  },
  createBtn: {
    marginVertical: 0,
    marginHorizontal: 0,
  },
  emptyContainer: {
    marginTop: 50,
    alignItems: 'center',
  }
});
