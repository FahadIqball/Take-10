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
  ActivityIndicator,
  Alert,
} from 'react-native';
import Video from 'react-native-video';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { feedService } from '../../../shared/services/FeedService';
import { mediaService, PickedFile } from '../../../shared/services/MediaService';
import { authService } from '../../../shared/services/AuthService';

interface CreatePostScreenProps {
  navigation: any;
}

const QuickChip: React.FC<{ icon: string; label: string }> = ({ icon, label }) => (
  <TouchableOpacity style={styles.chip}>
    <MaterialIcon name={icon} size={scale(18)} color={Colors.black} />
    <Text style={styles.chipLabel}>{label}</Text>
  </TouchableOpacity>
);

const MediaCard: React.FC<{ icon: string; label: string; color?: string; onPress?: () => void }> = ({ icon, label, color, onPress }) => (
  <TouchableOpacity style={styles.mediaCard} onPress={onPress}>
    <MaterialIcon name={icon} size={scale(24)} color={color || Colors.black} />
    <Text style={styles.mediaLabel}>{label}</Text>
  </TouchableOpacity>
);

export const CreatePostScreen: React.FC<CreatePostScreenProps> = ({ navigation }) => {
  const [postText, setPostText] = useState('');
  const [pickedMedia, setPickedMedia] = useState<PickedFile | null>(null);
  const [isPosting, setIsPosting] = useState(false);
  const user = authService.getCurrentUser();

  const handlePickMedia = async () => {
    try {
      const result = await mediaService.pickMedia();
      if (result) {
        setPickedMedia(result);
      }
    } catch (error) {
      console.error('Pick media error:', error);
    }
  };

  const handlePost = async () => {
    if (!postText.trim() && !pickedMedia) return;
    
    setIsPosting(true);
    try {
      await feedService.createPost(
        postText,
        pickedMedia?.resourceType === 'image' || pickedMedia?.resourceType === 'video' 
          ? (pickedMedia as any) 
          : undefined,
        'public'
      );
      navigation.goBack();
    } catch (error) {
      console.error('Post creation error:', error);
      Alert.alert('Error', 'Failed to create post. Please try again.');
    } finally {
      setIsPosting(false);
    }
  };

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
          <Image 
            source={{ uri: user?.photoURL || 'https://via.placeholder.com/150' }} 
            style={styles.avatar} 
          />
          <Text style={styles.userName}>{user?.displayName || 'User'}</Text>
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
          autoFocus={!pickedMedia}
        />

        {/* Media Preview */}
        {pickedMedia && (
          <View style={styles.mediaPreviewContainer}>
            {pickedMedia.resourceType === 'video' ? (
              <Video
                source={{ uri: pickedMedia.uri }}
                style={styles.mediaPreview}
                resizeMode="cover"
                repeat={true}
                muted={true}
                playInBackground={false}
                playWhenInactive={false}
              />
            ) : (
              <Image source={{ uri: pickedMedia.uri }} style={styles.mediaPreview} />
            )}
            <TouchableOpacity 
              style={styles.removeMediaButton}
              onPress={() => setPickedMedia(null)}
            >
              <Icon name="close-circle" size={scale(24)} color={Colors.white} />
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Media Options Bar (Bottom Sticky) */}
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.bottomSection}>
          <View style={styles.mediaOptionsRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.mediaScrollContent}>
              <MediaCard 
                icon="image-multiple" 
                label="Gallery" 
                color="#45BD62" 
                onPress={handlePickMedia}
              />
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
              style={[styles.postButton, (!postText.trim() && !pickedMedia) && styles.postButtonDisabled]}
              onPress={handlePost}
              disabled={(!postText.trim() && !pickedMedia) || isPosting}
            >
              {isPosting ? (
                <ActivityIndicator color={Colors.white} size="small" />
              ) : (
                <Text style={[styles.postButtonText, (!postText.trim() && !pickedMedia) && styles.postTextDisabled]}>Post</Text>
              )}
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
  mediaPreviewContainer: {
    marginHorizontal: scale(15),
    marginTop: verticalScale(10),
    borderRadius: scale(8),
    overflow: 'hidden',
    position: 'relative',
  },
  mediaPreview: {
    width: '100%',
    height: scale(250),
    borderRadius: scale(8),
  },
  removeMediaButton: {
    position: 'absolute',
    top: scale(10),
    right: scale(10),
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: scale(15),
  },
});
