import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Avatar } from '../../../shared/components/Avatar';
import { useTheme } from '../../../shared/theme/ThemeProvider';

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
  taggedUsers
}) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <Avatar uri={userAvatar} size={40} />
        <View style={styles.info}>
          <Text style={[styles.userName, { color: colors.textTitle }]}>
            {userName}
            {taggedUsers && taggedUsers.length > 0 && (
              <Text style={[styles.normalText, { color: colors.textSecondary }]}> is with <Text style={[styles.boldText, { color: colors.textTitle }]}>{taggedUsers[0]}</Text></Text>
            )}
          </Text>
          <View style={styles.timestampRow}>
            <Text style={[styles.timestamp, { color: colors.textSecondary }]}>{timestamp}</Text>
          </View>
        </View>
      </View>
      <TouchableOpacity>
        <Icon name="ellipsis-horizontal" size={scale(20)} color={colors.textSecondary} />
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
  info: {
    marginLeft: scale(10),
    flex: 1,
  },
  userName: {
    fontSize: scale(15),
    fontWeight: '700',
  },
  normalText: {
    fontWeight: '400',
  },
  boldText: {
    fontWeight: '700',
  },
  timestampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(2),
  },
  timestamp: {
    fontSize: scale(12),
  },
});
