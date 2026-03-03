import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { feedService } from '../../../shared/services/FeedService';
import { ReactionPicker } from './ReactionPicker';
import { ReactionType } from '../models/FeedModels';

interface PostActionsProps {
  onCommentPress?: () => void;
  postId: string;
  initialReaction?: ReactionType | null;
}

const reactionData: Record<ReactionType, { icon: string; lib: 'ionic' | 'material'; color: string; label: string }> = {
  like: { icon: 'thumbs-up', lib: 'ionic', color: Colors.facebook, label: 'Like' },
  love: { icon: 'heart', lib: 'ionic', color: '#F3425E', label: 'Love' },
  care: { icon: 'heart', lib: 'ionic', color: '#FAD64D', label: 'Care' },
  haha: { icon: 'emoticon-happy', lib: 'material', color: '#FAD64D', label: 'Haha' },
  wow: { icon: 'emoticon-neutral', lib: 'material', color: '#FAD64D', label: 'Wow' },
  sad: { icon: 'emoticon-sad', lib: 'material', color: '#FAD64D', label: 'Sad' },
  angry: { icon: 'emoticon-angry', lib: 'material', color: '#E9710F', label: 'Angry' },
};

export const PostActions: React.FC<PostActionsProps> = ({ onCommentPress, postId, initialReaction }) => {
  const [selectedReaction, setSelectedReaction] = React.useState<ReactionType | null>(initialReaction || null);
  const [showPicker, setShowPicker] = React.useState(false);
  const [anchorY, setAnchorY] = React.useState(0);
  const likeButtonRef = React.useRef<View>(null);

  React.useEffect(() => {
    setSelectedReaction(initialReaction || null);
  }, [initialReaction]);

  const handleLikePress = async () => {
    const newReaction = selectedReaction ? null : 'like';
    setSelectedReaction(newReaction);
    await feedService.reactToPost(postId, 'like');
  };

  const handleLongPress = () => {
    likeButtonRef.current?.measureInWindow((x: number, y: number, width: number, height: number) => {
      setAnchorY(y);
      setShowPicker(true);
    });
  };

  const handleSelect = async (type: ReactionType) => {
    setSelectedReaction(type);
    await feedService.reactToPost(postId, type);
  };

  const currentReaction = selectedReaction ? reactionData[selectedReaction] : null;

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        ref={likeButtonRef}
        style={styles.actionItem} 
        onPress={handleLikePress}
        onLongPress={handleLongPress}
        delayLongPress={300}
      >
        {currentReaction ? (
          currentReaction.lib === 'ionic' ? (
            <Icon name={currentReaction.icon} size={scale(20)} color={currentReaction.color} />
          ) : (
            <MaterialIcon name={currentReaction.icon} size={scale(20)} color={currentReaction.color} />
          )
        ) : (
          <Icon name="thumbs-up-outline" size={scale(20)} color={Colors.textSecondary} />
        )}
        <Text style={[styles.actionText, currentReaction && { color: currentReaction.color }]}>
          {currentReaction ? currentReaction.label : 'Like'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.actionItem} onPress={onCommentPress}>
        <Icon name="chatbubble-outline" size={scale(20)} color={Colors.textSecondary} />
        <Text style={styles.actionText}>Comment</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.actionItem}>
        <Icon name="share-social-outline" size={scale(20)} color={Colors.textSecondary} />
        <Text style={styles.actionText}>Share</Text>
      </TouchableOpacity>

      <ReactionPicker 
        isVisible={showPicker}
        anchorY={anchorY}
        onSelect={handleSelect}
        onClose={() => setShowPicker(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#E4E6EB',
    paddingVertical: verticalScale(4),
    marginHorizontal: scale(15),
    zIndex: 100, // Ensure picker shows over other actions
  },
  actionItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(8),
  },
  actionText: {
    marginLeft: scale(8),
    fontSize: scale(13),
    fontWeight: '600',
    color: Colors.textSecondary,
  },
});
