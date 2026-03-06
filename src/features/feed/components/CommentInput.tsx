import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Keyboard,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { User } from '../models/FeedModels';
import { feedService } from '../../../shared/services/FeedService';
import { Avatar } from '../../../shared/components/Avatar';
import { useTheme } from '../../../shared/theme/ThemeProvider';

interface CommentInputProps {
  currentUser: User;
  onSend?: (text: string) => void;
  placeholder?: string;
  postId?: string;
}

export const CommentInput: React.FC<CommentInputProps> = ({
  currentUser,
  onSend,
  placeholder = "Write a comment...",
  postId,
}) => {
  const { colors } = useTheme();
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const handleSend = async () => {
    if (commentText.trim() && !isSending) {
      setIsSending(true);
      try {
        if (postId) {
          await feedService.addComment(postId, commentText);
        }
        onSend?.(commentText);
        setCommentText('');
        Keyboard.dismiss();
        setIsFocused(false);
      } catch (error) {
        console.error('Add comment error:', error);
      } finally {
        setIsSending(false);
      }
    }
  };

  const showToolbar = isKeyboardVisible || isFocused;

  return (
    <View style={[styles.inputContainer, { borderTopColor: colors.divider, backgroundColor: colors.surface }, showToolbar && styles.inputFocused]}>
      <View style={styles.inputInnerRow}>
        {!showToolbar && (
            <Avatar uri={currentUser.avatar} size={32} style={{ marginRight: scale(8) }} />
        )}
        <View style={[styles.inputBox, { backgroundColor: colors.inputBackground }, showToolbar && styles.inputBoxFocused]}>
          <TextInput
            style={[styles.input, { color: colors.textTitle }]}
            placeholder={placeholder}
            placeholderTextColor={colors.textSecondary}
            value={commentText}
            onChangeText={setCommentText}
            multiline
            onFocus={() => setIsFocused(true)}
            onBlur={() => !commentText && setIsFocused(false)}
          />
        </View>
      </View>
      
      {showToolbar && (
        <View style={styles.toolbar}>
          <View style={styles.toolbarLeft}>
            <TouchableOpacity style={styles.toolbarButton}>
              <Icon name="camera-outline" size={scale(24)} color={colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolbarButton}>
              <MaterialIcon name="gif" size={scale(30)} color={colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolbarButton}>
              <Icon name="happy-outline" size={scale(24)} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity 
            style={styles.sendButton}
            onPress={handleSend}
          >
            <Icon name="send" size={scale(20)} color={commentText ? colors.primary : colors.textSecondary} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    borderTopWidth: 1,
    padding: scale(10),
  },
  inputFocused: {
    paddingBottom: Platform.OS === 'ios' ? verticalScale(20) : verticalScale(10),
  },
  inputInnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputBox: {
    flex: 1,
    minHeight: scale(36),
    borderRadius: scale(18),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(15),
  },
  inputBoxFocused: {
      borderRadius: scale(20),
  },
  input: {
    flex: 1,
    fontSize: scale(15),
    paddingVertical: verticalScale(8),
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: verticalScale(10),
    paddingHorizontal: scale(5),
  },
  toolbarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toolbarButton: {
    marginRight: scale(20),
  },
  sendButton: {
    padding: scale(5),
  },
});
