import React from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { Typography } from './Typography';
import { Colors } from '../theme/colors';

interface GroupListItemProps {
  name: string;
  lastMessage?: string;
  lastMessageTime?: number;
  onPress: () => void;
}

export const GroupListItem = ({ name, lastMessage, lastMessageTime, onPress }: GroupListItemProps) => {
  const formatTime = (time?: number) => {
    if (!time) return '';
    const date = new Date(time);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.groupIcon}>
        <Typography variant="h3" color={Colors.white}>
          {name.charAt(0).toUpperCase()}
        </Typography>
      </View>
      <View style={styles.content}>
        <View style={styles.header}>
          <Typography variant="h3" color={Colors.textTitle} style={styles.name}>
            {name}
          </Typography>
          <Typography variant="body2" color={Colors.gray} >
            {formatTime(lastMessageTime)}
          </Typography>
        </View>
        <Typography variant="body2" color={Colors.gray} numberOfLines={1}>
          {lastMessage || 'No messages yet'}
        </Typography>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    marginBottom: 10,
  },
  groupIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.darkPurple,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  name: {
    flex: 1,
    marginRight: 10,
  },
});
