import React from 'react';
import { StyleSheet, View, TouchableOpacity, Image } from 'react-native';
import { Typography } from './Typography';
import { Colors } from '../theme/colors';

interface UserListItemProps {
  displayName: string;
  email: string;
  photoURL?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
}

export const UserListItem = ({ displayName, email, photoURL, onPress, rightElement }: UserListItemProps) => {
  return (
    <TouchableOpacity 
        style={styles.container} 
        onPress={onPress} 
        activeOpacity={0.7}
        disabled={!onPress}
    >
      <View style={styles.avatarContainer}>
        {photoURL ? (
          <Image source={{ uri: photoURL }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.placeholderAvatar]}>
            <Typography variant="h3" color={Colors.white}>
              {displayName.charAt(0).toUpperCase()}
            </Typography>
          </View>
        )}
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
    padding: 15,
    backgroundColor: Colors.surface || '#2C2133',
    borderRadius: 12,
    marginBottom: 10,
  },
  avatarContainer: {
    marginRight: 15,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  placeholderAvatar: {
    backgroundColor: Colors.primary || '#8E7597',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  rightElement: {
    paddingLeft: 10,
  },
});
