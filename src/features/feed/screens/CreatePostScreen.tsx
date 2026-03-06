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
  ActivityIndicator,
  Alert,
} from 'react-native';
import Video from 'react-native-video';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { feedService } from '../../../shared/services/FeedService';
import { mediaService, PickedFile } from '../../../shared/services/MediaService';
import { authService } from '../../../shared/services/AuthService';
import { Avatar } from '../../../shared/components/Avatar';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { Typography } from '../../../shared/components/Typography';

interface CreatePostScreenProps {
  navigation: any;
}

const QuickChip: React.FC<{ icon: string; label: string; colors: any }> = ({ icon, label, colors }) => (
  <TouchableOpacity style={[styles.chip, { backgroundColor: colors.surface, borderColor: colors.divider }]}>
    <MaterialIcon name={icon} size={scale(18)} color={colors.textTitle} />
    <Text style={[styles.chipLabel, { color: colors.textTitle }]}>{label}</Text>
  </TouchableOpacity>
);

const MediaCard: React.FC<{ icon: string; label: string; colors: any; color?: string; onPress?: () => void }> = ({ icon, label, colors, color, onPress }) => (
  <TouchableOpacity style={[styles.mediaCard, { backgroundColor: colors.surface, borderColor: colors.divider }]} onPress={onPress}>
    <MaterialIcon name={icon} size={scale(24)} color={color || colors.textTitle} />
    <Text style={[styles.mediaLabel, { color: colors.textTitle }]}>{label}</Text>
  </TouchableOpacity>
);

export const CreatePostScreen: React.FC<CreatePostScreenProps> = ({ navigation }) => {
  const { colors, isDark } = useTheme();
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
    <SafeAreaView style={[styles.container, { backgroundColor: colors.surface }]}>
      
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.divider }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="close" size={scale(28)} color={colors.textTitle} />
        </TouchableOpacity>
        <Typography variant="h3" color={colors.textTitle} style={styles.headerTitle}>New post</Typography>
        <TouchableOpacity>
          <Icon name="ellipsis-horizontal" size={scale(24)} color={colors.textTitle} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* User Profile Info */}
        <View style={styles.userInfo}>
          <Avatar uri={user?.photoURL} size={60} />
          <Typography variant="h3" color={colors.textTitle} style={styles.userName}>{user?.displayName || 'User'}</Typography>
        </View>

        {/* Quick Action Chips */}
        <View>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            style={styles.chipScroll}
            contentContainerStyle={styles.chipContainer}
          >
            <QuickChip icon="music" label="Music" colors={colors} />
            <QuickChip icon="account-multiple" label="People" colors={colors} />
            <QuickChip icon="map-marker" label="Location" colors={colors} />
            <QuickChip icon="emoticon-outline" label="Feeling" colors={colors} />
          </ScrollView>
        </View>

        {/* Post Input */}
        <TextInput
          style={[styles.input, { color: colors.textTitle }]}
          placeholder="What's on your mind?"
          placeholderTextColor={colors.textSecondary}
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
              <Icon name="close-circle" size={scale(24)} color={colors.white} />
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Media Options Bar (Bottom Sticky) */}
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={[styles.bottomSection, { borderTopColor: colors.divider, backgroundColor: colors.surface }]}>
          <View style={styles.mediaOptionsRow}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.mediaScrollContent}>
              <MediaCard 
                icon="image-multiple" 
                label="Gallery" 
                color="#45BD62" 
                colors={colors}
                onPress={handlePickMedia}
              />
              <MediaCard icon="auto-fix" label="AI images" color="#1877F2" colors={colors} />
              <MediaCard icon="gif" label="GIF" color="#2ABBA7" colors={colors} />
              <MediaCard icon="map-marker" label="Location" color="#F3425E" colors={colors} />
            </ScrollView>
          </View>

          <View style={[styles.actionFooter, { backgroundColor: isDark ? colors.background : '#F7F8FA' }]}>
            <View style={styles.footerLeft}>
               <TouchableOpacity style={[styles.footerButton, { backgroundColor: colors.divider }]}>
                  <MaterialIcon name="account-group" size={scale(18)} color={colors.textTitle} />
                  <Text style={[styles.footerButtonText, { color: colors.textTitle }]}>Friends</Text>
               </TouchableOpacity>
               <TouchableOpacity style={[styles.footerButton, styles.toggleButton, { backgroundColor: colors.divider }]}>
                  <Icon name="logo-instagram" size={scale(18)} color={colors.textTitle} />
                  <Text style={[styles.footerButtonText, { color: colors.textTitle }]}>On</Text>
               </TouchableOpacity>
               <TouchableOpacity style={[styles.footerButton, styles.toggleButton, { backgroundColor: colors.divider }]}>
                  <MaterialIcon name="at" size={scale(18)} color={colors.textTitle} />
                  <Text style={[styles.footerButtonText, { color: colors.textTitle }]}>Off</Text>
               </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
              style={[styles.postButton, (!postText.trim() && !pickedMedia) ? { backgroundColor: colors.divider } : { backgroundColor: colors.primary }]}
              onPress={handlePost}
              disabled={(!postText.trim() && !pickedMedia) || isPosting}
            >
              {isPosting ? (
                <ActivityIndicator color={colors.white} size="small" />
              ) : (
                <Text style={[styles.postButtonText, { color: colors.white }, (!postText.trim() && !pickedMedia) && { color: colors.textSecondary }]}>Post</Text>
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(15),
    paddingVertical: verticalScale(10),
    borderBottomWidth: 1,
  },
  headerTitle: {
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
  userName: {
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
    borderWidth: 1,
    borderRadius: scale(20),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    marginRight: scale(8),
  },
  chipLabel: {
    marginLeft: scale(6),
    fontSize: scale(15),
    fontWeight: '600',
  },
  input: {
    padding: scale(15),
    fontSize: scale(22),
    marginTop: verticalScale(10),
    minHeight: scale(200),
    textAlignVertical: 'top',
  },
  bottomSection: {
    borderTopWidth: 1,
  },
  mediaOptionsRow: {
    paddingVertical: verticalScale(12),
  },
  mediaScrollContent: {
    paddingHorizontal: scale(15),
  },
  mediaCard: {
    borderWidth: 1,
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
  },
  actionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(15),
    paddingVertical: verticalScale(12),
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(6),
    borderRadius: scale(20),
    marginRight: scale(8),
  },
  toggleButton: {
  },
  footerButtonText: {
    marginLeft: scale(4),
    fontSize: scale(14),
    fontWeight: '600',
  },
  postButton: {
    paddingHorizontal: scale(25),
    paddingVertical: verticalScale(10),
    borderRadius: scale(6),
  },
  postButtonText: {
    fontSize: scale(16),
    fontWeight: '700',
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
