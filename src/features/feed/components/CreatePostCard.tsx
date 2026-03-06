import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { authService } from '../../../shared/services/AuthService';
import { useNavigation } from '@react-navigation/native';
import { Avatar } from '../../../shared/components/Avatar';
import { useTheme } from '../../../shared/theme/ThemeProvider';

export const CreatePostCard: React.FC = () => {
  const { colors } = useTheme();
  const navigation = useNavigation<any>();
  const user = authService.getCurrentUser();

  const userName = user?.displayName || 'User';

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      <View style={styles.inputRow}>
        <TouchableOpacity onPress={() => navigation.navigate('CreatePost')}>
          <Avatar uri={user?.photoURL} size={40} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.inputBox, { backgroundColor: colors.inputBackground }]}
          onPress={() => navigation.navigate('CreatePost')}
        >
          <Text style={[styles.placeholderText, { color: colors.textSecondary }]}>What's on your mind, {userName.split(' ')[0]}?</Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <Icon name="images-outline" size={scale(24)} color="#45BD62" />
        </TouchableOpacity>
      </View>
      
      <View style={[styles.divider, { backgroundColor: colors.divider }]} />
      
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.actionItem}>
          <Icon name="videocam" size={scale(20)} color="#F3425E" />
          <Text style={[styles.actionText, { color: colors.textSecondary }]}>Live</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionItem}>
          <Icon name="images" size={scale(20)} color="#45BD62" />
          <Text style={[styles.actionText, { color: colors.textSecondary }]}>Photo</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionItem}>
          <Icon name="videocam-outline" size={scale(20)} color="#9360F7" />
          <Text style={[styles.actionText, { color: colors.textSecondary }]}>Room</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: verticalScale(12),
    marginBottom: verticalScale(8),
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(15),
    marginBottom: verticalScale(12),
  },
  inputBox: {
    flex: 1,
    height: scale(40),
    borderRadius: scale(20),
    justifyContent: 'center',
    paddingHorizontal: scale(15),
    marginHorizontal: scale(10),
  },
  placeholderText: {
    fontSize: scale(14),
  },
  divider: {
    height: 1,
    marginHorizontal: scale(15),
  },
  actionRow: {
    flexDirection: 'row',
    paddingTop: verticalScale(10),
  },
  actionItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    marginLeft: scale(8),
    fontSize: scale(13),
    fontWeight: '600',
  },
});
