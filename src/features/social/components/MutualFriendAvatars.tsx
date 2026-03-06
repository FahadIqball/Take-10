import React from 'react';
import { StyleSheet, View, Image } from 'react-native';
import { scale } from '../../../shared/utils/scaling';
import { Colors } from '../../../shared/theme/colors';
import { Avatar } from '../../../shared/components/Avatar';

interface MutualFriendAvatarsProps {
  photos: string[];
  count: number;
}

export const MutualFriendAvatars = ({ photos, count }: MutualFriendAvatarsProps) => {
  if (count === 0) return null;

  return (
    <View style={styles.container}>
      {photos.slice(0, 2).map((photo, index) => (
        <Avatar 
          key={index}
          uri={photo}
          size={18}
          style={{ marginLeft: index === 0 ? 0 : -scale(8), borderWidth: 1.5, borderColor: '#fff' }}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: scale(5),
  },
  avatarWrapper: {
    width: scale(18),
    height: scale(18),
    borderRadius: scale(9),
    borderWidth: 1.5,
    borderColor: '#fff',
    overflow: 'hidden',
    backgroundColor: '#F0F2F5',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
});
