import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { scale } from '../../../shared/utils/scaling';
import { Story } from '../models/FeedModels';
import { Avatar } from '../../../shared/components/Avatar';
import { useTheme } from '../../../shared/theme/ThemeProvider';

interface StoryCardProps {
  story: Story;
  isCreate?: boolean;
}

export const StoryCard: React.FC<StoryCardProps> = ({ story, isCreate }) => {
  const { colors } = useTheme();

  if (isCreate) {
    return (
      <TouchableOpacity style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
        <Image source={{ uri: story.imageUrl }} style={styles.createImage} />
        <View style={[styles.createFooter, { backgroundColor: colors.surface }]}>
          <View style={[styles.plusIconContainer, { backgroundColor: colors.primary, borderColor: colors.surface }]}>
            <Icon name="add" size={scale(20)} color="#FFFFFF" />
          </View>
          <Text style={[styles.createText, { color: colors.textTitle }]}>Create{"\n"}Story</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
      <Image source={{ uri: story.imageUrl }} style={styles.storyImage} />
      <View style={[styles.avatarOverlay, { borderColor: colors.primary, backgroundColor: colors.surface }]}>
        <Avatar uri={story.userAvatar} size={32} />
      </View>
      <Text style={styles.userName} numberOfLines={2}>
        {story.userName}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: scale(110),
    height: scale(190),
    borderRadius: scale(12),
    marginRight: scale(8),
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
  },
  storyImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  avatarOverlay: {
    position: 'absolute',
    top: scale(8),
    left: scale(8),
    width: scale(36),
    height: scale(36),
    borderRadius: scale(18),
    borderWidth: 2,
    padding: scale(1.5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    position: 'absolute',
    bottom: scale(8),
    left: scale(8),
    right: scale(8),
    color: '#FFFFFF',
    fontSize: scale(12),
    fontWeight: '700',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10,
  },
  createImage: {
    width: '100%',
    height: '65%',
    resizeMode: 'cover',
  },
  createFooter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: scale(5),
  },
  plusIconContainer: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    borderWidth: 3,
    marginTop: scale(-16),
    justifyContent: 'center',
    alignItems: 'center',
  },
  createText: {
    fontSize: scale(12),
    fontWeight: '700',
    textAlign: 'center',
    marginTop: scale(2),
  },
});
