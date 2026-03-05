import React from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { Typography } from './Typography';
import { scale, verticalScale } from '../utils/scaling';
import { Colors } from '../theme/colors';
import { Avatar } from './Avatar';

interface UserListItemProps {
  displayName: string;
  email: string;
  photoURL?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  isOnline?: boolean;
}

export const UserListItem = ({ displayName, email, photoURL, onPress, rightElement, isOnline }: UserListItemProps) => {
  return (
    <TouchableOpacity 
        style={styles.container} 
        onPress={onPress} 
        activeOpacity={0.7}
        disabled={!onPress}
    >
      <View style={styles.avatarContainer}>
        <Avatar uri={photoURL} size={60} showActiveIndicator={isOnline} />
      </View>
      <View style={styles.content}>
        <Typography variant="h3" color={Colors.textTitle}>
          {displayName}
        </Typography>
        <Typography variant="body2" color={Colors.gray || '#8E9AAF'}>
          {email}
        </Typography>
      </View>
      {rightElement && (
        <View style={styles.rightElement}>
          {rightElement}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(15),
    backgroundColor: '#fff',
    borderRadius: 0,
    marginBottom: 0,
  },
  avatarContainer: {
    marginRight: scale(15),
  },
  avatar: {
    width: scale(60),
    height: scale(60),
    borderRadius: scale(30),
  },
  placeholderAvatar: {
    backgroundColor: '#F0F2F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  rightElement: {
    paddingLeft: scale(10),
  },
});
