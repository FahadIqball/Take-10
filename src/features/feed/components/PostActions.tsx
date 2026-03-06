import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Images } from '../../../assets/images';
import { feedService } from '../../../shared/services/FeedService';
import { ReactionPicker } from './ReactionPicker';
import { ReactionType, FeedPost } from '../models/FeedModels';
import { ShareModal } from './ShareModal';
import { useTheme } from '../../../shared/theme/ThemeProvider';

interface PostActionsProps {
  onCommentPress?: () => void;
  postId: string;
  initialReaction?: ReactionType | null;
  post: FeedPost;
}

export const PostActions: React.FC<PostActionsProps> = ({ onCommentPress, postId, initialReaction, post }) => {
  const { colors } = useTheme();
  const [selectedReaction, setSelectedReaction] = React.useState<ReactionType | null>(initialReaction || null);
  const [showShareModal, setShowShareModal] = React.useState(false);
  const [pickerActive, setPickerActive] = React.useState(false);
  const [hintText, setHintText] = React.useState('Slide finger across');

  const reactionData: Record<ReactionType, { icon: any; color: string; label: string }> = {
    like:  { icon: Images.reacts.like,  color: colors.primary, label: 'Like'  },
    love:  { icon: Images.reacts.love,  color: '#F3425E',       label: 'Love'  },
    care:  { icon: Images.reacts.care,  color: '#FAD64D',       label: 'Care'  },
    haha:  { icon: Images.reacts.haha,  color: '#FAD64D',       label: 'Haha'  },
    wow:   { icon: Images.reacts.wow,   color: '#FAD64D',       label: 'Wow'   },
    sad:   { icon: Images.reacts.sad,   color: '#FAD64D',       label: 'Sad'   },
    angry: { icon: Images.reacts.angry, color: '#E9710F',       label: 'Angry' },
  };

  React.useEffect(() => {
    setSelectedReaction(initialReaction || null);
  }, [initialReaction]);

  const handleLikePress = async () => {
    const next = selectedReaction ? null : 'like';
    setSelectedReaction(next as ReactionType | null);
    await feedService.reactToPost(postId, next);
  };

  const handleSelect = async (type: ReactionType) => {
    setSelectedReaction(type);
    await feedService.reactToPost(postId, type);
  };

  const handlePickerVisible = (visible: boolean) => {
    setPickerActive(visible);
    if (visible) setHintText('Slide finger across');
  };

  const handleHintChange = (hint: 'slide' | 'cancel') => {
    setHintText(hint === 'cancel' ? 'Release to cancel' : 'Slide finger across');
  };

  const currentReaction = selectedReaction ? reactionData[selectedReaction] : null;

  return (
    <View style={[styles.container, { borderTopColor: colors.divider }]}>
      <ReactionPicker
        onSelect={handleSelect}
        onTapLike={handleLikePress}
        onPickerVisible={handlePickerVisible}
        onHintChange={handleHintChange}
      >
        {pickerActive ? (
          <View style={styles.hintRow}>
            <Text style={[styles.hintText, { color: colors.textSecondary }]}>{hintText}</Text>
          </View>
        ) : (
          /* Normal state: Like button only (Comment & Share rendered outside) */
          <View style={styles.actionItem}>
            {currentReaction ? (
              <Image
                source={currentReaction.icon}
                style={{ width: scale(20), height: scale(20) }}
                resizeMode="contain"
              />
            ) : (
              <Icon name="thumbs-up-outline" size={scale(20)} color={colors.textSecondary} />
            )}
            <Text style={[styles.actionText, { color: colors.textSecondary }, currentReaction && { color: currentReaction.color }]}>
              {currentReaction ? currentReaction.label : 'Like'}
            </Text>
          </View>
        )}
      </ReactionPicker>

      {/* Comment & Share — hidden when picker is active */}
      {!pickerActive && (
        <>
          <TouchableOpacity style={styles.actionItem} onPress={onCommentPress}>
            <Icon name="chatbubble-outline" size={scale(20)} color={colors.textSecondary} />
            <Text style={[styles.actionText, { color: colors.textSecondary }]}>Comment</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionItem} onPress={() => setShowShareModal(true)}>
            <Icon name="share-social-outline" size={scale(20)} color={colors.textSecondary} />
            <Text style={[styles.actionText, { color: colors.textSecondary }]}>Share</Text>
          </TouchableOpacity>
        </>
      )}

      <ShareModal
        isVisible={showShareModal}
        onClose={() => setShowShareModal(false)}
        post={post}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: verticalScale(4),
    marginHorizontal: scale(15),
    overflow: 'visible',
    zIndex: 999,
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
  },
  hintRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(8),
    minHeight: verticalScale(36),
  },
  hintText: {
    fontSize: scale(13),
    fontWeight: '600',
    textAlign: 'center',
  },
});
