import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, TextInput } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { authService } from '../../../shared/services/AuthService';
import { useNavigation } from '@react-navigation/native';

export const CreatePostCard: React.FC = () => {
  const navigation = useNavigation<any>();
  const user = authService.getCurrentUser();

  const userAvatar = user?.photoURL || 'https://via.placeholder.com/150';
  const userName = user?.displayName || 'User';

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <TouchableOpacity onPress={() => navigation.navigate('CreatePost')}>
          <Image source={{ uri: userAvatar }} style={styles.avatar} />
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.inputBox}
          onPress={() => navigation.navigate('CreatePost')}
        >
          <Text style={styles.placeholderText}>What's on your mind, {userName.split(' ')[0]}?</Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <Icon name="images-outline" size={scale(24)} color="#45BD62" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.divider} />
      
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.actionItem}>
          <Icon name="videocam" size={scale(20)} color="#F3425E" />
          <Text style={styles.actionText}>Live</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionItem}>
          <Icon name="images" size={scale(20)} color="#45BD62" />
          <Text style={styles.actionText}>Photo</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionItem}>
          <Icon name="videocam-outline" size={scale(20)} color="#9360F7" />
          <Text style={styles.actionText}>Room</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    paddingVertical: verticalScale(12),
    marginBottom: verticalScale(8),
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(15),
    marginBottom: verticalScale(12),
  },
  avatar: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
  },
  inputBox: {
    flex: 1,
    height: scale(40),
    borderRadius: scale(20),
    borderWidth: 1,
    borderColor: '#E4E6EB',
    justifyContent: 'center',
    paddingHorizontal: scale(15),
    marginHorizontal: scale(10),
  },
  placeholderText: {
    color: Colors.textSecondary,
    fontSize: scale(14),
  },
  divider: {
    height: 1,
    backgroundColor: '#E4E6EB',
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
    color: Colors.textSecondary,
  },
});
