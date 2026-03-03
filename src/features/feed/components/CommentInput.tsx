import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  Keyboard,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { User } from '../models/FeedModels';

interface CommentInputProps {
  currentUser: User;
  onSend?: (text: string) => void;
  placeholder?: string;
}

export const CommentInput: React.FC<CommentInputProps> = ({
  currentUser,
  onSend,
  placeholder = "Write a comment...",
}) => {
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const handleSend = () => {
    if (commentText.trim()) {
      onSend?.(commentText);
      setCommentText('');
      Keyboard.dismiss();
      setIsFocused(false);
    }
  };

  const showToolbar = isKeyboardVisible || isFocused;

  return (
    <View style={[styles.inputContainer, showToolbar && styles.inputFocused]}>
      <View style={styles.inputInnerRow}>
        {!showToolbar && (
            <Image source={{ uri: currentUser.avatar }} style={styles.inputAvatar} />
        )}
        <View style={[styles.inputBox, showToolbar && styles.inputBoxFocused]}>
          <TextInput
            style={styles.input}
            placeholder={placeholder}
            placeholderTextColor={Colors.textSecondary}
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
              <Icon name="camera-outline" size={scale(24)} color={Colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolbarButton}>
              <MaterialIcon name="gif" size={scale(30)} color={Colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.toolbarButton}>
              <Icon name="happy-outline" size={scale(24)} color={Colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity 
            style={styles.sendButton}
            onPress={handleSend}
          >
            <Icon name="send" size={scale(20)} color={commentText ? Colors.facebook : '#B0B3B8'} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    borderTopWidth: 1,
    borderTopColor: '#E4E6EB',
    backgroundColor: Colors.white,
    padding: scale(10),
  },
  inputFocused: {
    paddingBottom: Platform.OS === 'ios' ? verticalScale(20) : verticalScale(10),
  },
  inputInnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputAvatar: {
    width: scale(32),
    height: scale(32),
    borderRadius: scale(16),
    marginRight: scale(8),
  },
  inputBox: {
    flex: 1,
    minHeight: scale(36),
    backgroundColor: '#F0F2F5',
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
    color: Colors.black,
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
