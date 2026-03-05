import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Avatar } from '../../../shared/components/Avatar';

interface PostHeaderProps {
  userName: string;
  userAvatar?: string | null;
  timestamp: string;
  location?: string;
  taggedUsers?: string[];
}

export const PostHeader: React.FC<PostHeaderProps> = ({
  userName,
  userAvatar,
  timestamp,
  location,
  taggedUsers
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <Avatar uri={userAvatar} size={40} />
        <View style={styles.info}>
          <Text style={styles.userName}>
            {userName}
            {taggedUsers && taggedUsers.length > 0 && (
              <Text style={styles.normalText}> is with <Text style={styles.boldText}>{taggedUsers[0]}</Text></Text>
            )}
          </Text>
          <View style={styles.timestampRow}>
            <Text style={styles.timestamp}>{timestamp}</Text>
          </View>
        </View>
      </View>
      <TouchableOpacity>
        <Icon name="ellipsis-horizontal" size={scale(20)} color={Colors.textSecondary} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(15),
    paddingVertical: verticalScale(12),
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
  },
  info: {
    marginLeft: scale(10),
    flex: 1,
  },
  userName: {
    fontSize: scale(15),
    fontWeight: '700',
    color: Colors.black,
  },
  normalText: {
    fontWeight: '400',
    color: Colors.textSecondary,
  },
  boldText: {
    fontWeight: '700',
    color: Colors.black,
  },
  timestampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(2),
  },
  timestamp: {
    fontSize: scale(12),
    color: Colors.textSecondary,
  },
});
