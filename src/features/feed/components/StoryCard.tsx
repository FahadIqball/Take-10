import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Story } from '../models/FeedModels';
import { Avatar } from '../../../shared/components/Avatar';

interface StoryCardProps {
  story: Story;
  isCreate?: boolean;
}

export const StoryCard: React.FC<StoryCardProps> = ({ story, isCreate }) => {
  if (isCreate) {
    return (
      <TouchableOpacity style={styles.container}>
        <Image source={{ uri: story.imageUrl }} style={styles.createImage} />
        <View style={styles.createFooter}>
          <View style={styles.plusIconContainer}>
            <Icon name="add" size={scale(20)} color={Colors.white} />
          </View>
          <Text style={styles.createText}>Create{"\n"}Story</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.container}>
      <Image source={{ uri: story.imageUrl }} style={styles.storyImage} />
      <View style={styles.avatarOverlay}>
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
    backgroundColor: '#F0F2F5',
    marginRight: scale(8),
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#E4E6EB',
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
    borderColor: Colors.facebook,
    padding: scale(1.5),
    backgroundColor: Colors.white,
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: scale(16),
  },
  userName: {
    position: 'absolute',
    bottom: scale(8),
    left: scale(8),
    right: scale(8),
    color: Colors.white,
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
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: scale(5),
  },
  plusIconContainer: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    backgroundColor: Colors.facebook,
    borderWidth: 3,
    borderColor: Colors.white,
    marginTop: scale(-16),
    justifyContent: 'center',
    alignItems: 'center',
  },
  createText: {
    fontSize: scale(12),
    fontWeight: '700',
    color: Colors.black,
    textAlign: 'center',
    marginTop: scale(2),
  },
});
