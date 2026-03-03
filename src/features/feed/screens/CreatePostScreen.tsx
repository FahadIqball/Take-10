import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { currentUser } from '../data/dummyFeedData';

interface CreatePostScreenProps {
  navigation: any;
}

const QuickChip: React.FC<{ icon: string; label: string }> = ({ icon, label }) => (
  <TouchableOpacity style={styles.chip}>
    <MaterialIcon name={icon} size={scale(18)} color={Colors.black} />
    <Text style={styles.chipLabel}>{label}</Text>
  </TouchableOpacity>
);

const MediaCard: React.FC<{ icon: string; label: string; color?: string }> = ({ icon, label, color }) => (
  <TouchableOpacity style={styles.mediaCard}>
    <MaterialIcon name={icon} size={scale(24)} color={color || Colors.black} />
    <Text style={styles.mediaLabel}>{label}</Text>
  </TouchableOpacity>
);

export const CreatePostScreen: React.FC<CreatePostScreenProps> = ({ navigation }) => {
  const [postText, setPostText] = useState('');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.white} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="close" size={scale(28)} color={Colors.black} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New post</Text>
        <TouchableOpacity>
          <Icon name="ellipsis-horizontal" size={scale(24)} color={Colors.black} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* User Profile Info */}
        <View style={styles.userInfo}>
          <Image source={{ uri: currentUser.avatar }} style={styles.avatar} />
          <Text style={styles.userName}>{currentUser.name}</Text>
        </View>

        {/* Quick Action Chips */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.chipScroll}
          contentContainerStyle={styles.chipContainer}
        >
          <QuickChip icon="music" label="Music" />
          <QuickChip icon="account-multiple" label="People" />
          <QuickChip icon="map-marker" label="Location" />
          <QuickChip icon="emoticon-outline" label="Feeling" />
        </ScrollView>

        {/* Post Input */}
        <TextInput
          style={styles.input}
          placeholder="What's on your mind?"
          placeholderTextColor={Colors.textSecondary}
          multiline
          value={postText}
          onChangeText={setPostText}
          autoFocus
        />
      </ScrollView>

      {/* Media Options Bar (Bottom Sticky) */}
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.bottomSection}>
          <View style={styles.mediaOptionsRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.mediaScrollContent}>
              <MediaCard icon="image-multiple" label="Gallery" color="#45BD62" />
              <MediaCard icon="auto-fix" label="AI images" color="#1877F2" />
              <MediaCard icon="gif" label="GIF" color="#2ABBA7" />
              <MediaCard icon="map-marker" label="Location" color="#F3425E" />
            </ScrollView>
          </View>

          <View style={styles.actionFooter}>
            <View style={styles.footerLeft}>
               <TouchableOpacity style={styles.footerButton}>
                  <MaterialIcon name="account-group" size={scale(18)} color={Colors.black} />
                  <Text style={styles.footerButtonText}>Friends</Text>
               </TouchableOpacity>
               <TouchableOpacity style={[styles.footerButton, styles.toggleButton]}>
                  <Icon name="logo-instagram" size={scale(18)} color={Colors.black} />
                  <Text style={styles.footerButtonText}>On</Text>
               </TouchableOpacity>
               <TouchableOpacity style={[styles.footerButton, styles.toggleButton]}>
                  <MaterialIcon name="at" size={scale(18)} color={Colors.black} />
                  <Text style={styles.footerButtonText}>Off</Text>
               </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
              style={[styles.postButton, !postText && styles.postButtonDisabled]}
              disabled={!postText}
            >
              <Text style={[styles.postButtonText, !postText && styles.postTextDisabled]}>Post</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(15),
    paddingVertical: verticalScale(10),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
  },
  headerTitle: {
    fontSize: scale(18),
    fontWeight: '700',
    color: Colors.black,
  },
  scrollContent: {
    flexGrow: 1,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(15),
    paddingTop: verticalScale(15),
  },
  avatar: {
    width: scale(60),
    height: scale(60),
    borderRadius: scale(30),
  },
  userName: {
    fontSize: scale(20),
    fontWeight: '700',
    color: Colors.black,
    marginLeft: scale(12),
  },
  chipScroll: {
    marginTop: verticalScale(15),
    maxHeight: scale(40),
  },
  chipContainer: {
    paddingHorizontal: scale(15),
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#E4E6EB',
    borderRadius: scale(20),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    marginRight: scale(8),
  },
  chipLabel: {
    marginLeft: scale(6),
    fontSize: scale(15),
    fontWeight: '600',
    color: Colors.black,
  },
  input: {
    padding: scale(15),
    fontSize: scale(22),
    color: Colors.black,
    marginTop: verticalScale(10),
    minHeight: scale(200),
    textAlignVertical: 'top',
  },
  bottomSection: {
    borderTopWidth: 1,
    borderTopColor: '#E4E6EB',
    backgroundColor: Colors.white,
  },
  mediaOptionsRow: {
    paddingVertical: verticalScale(12),
  },
  mediaScrollContent: {
    paddingHorizontal: scale(15),
  },
  mediaCard: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#E4E6EB',
    borderRadius: scale(12),
    width: scale(90),
    height: scale(70),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(10),
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  mediaLabel: {
    marginTop: verticalScale(4),
    fontSize: scale(13),
    fontWeight: '600',
    color: Colors.black,
  },
  actionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(15),
    paddingVertical: verticalScale(12),
    backgroundColor: '#F7F8FA',
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E4E6EB',
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(6),
    borderRadius: scale(20),
    marginRight: scale(8),
  },
  toggleButton: {
      backgroundColor: '#E4E6EB',
  },
  footerButtonText: {
    marginLeft: scale(4),
    fontSize: scale(14),
    fontWeight: '600',
    color: Colors.black,
  },
  postButton: {
    backgroundColor: '#1877F2',
    paddingHorizontal: scale(25),
    paddingVertical: verticalScale(10),
    borderRadius: scale(6),
  },
  postButtonDisabled: {
    backgroundColor: '#E4E6EB',
  },
  postButtonText: {
    color: Colors.white,
    fontSize: scale(16),
    fontWeight: '700',
  },
  postTextDisabled: {
    color: '#B0B3B8',
  },
});
