import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Image,
  TextInput,
  ScrollView,
  FlatList,
  Dimensions,
  ActivityIndicator,
  Share,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Colors } from '../../../shared/theme/colors';
import { socialService } from '../../../shared/services/SocialService';
import { authService } from '../../../shared/services/AuthService';
import { feedService } from '../../../shared/services/FeedService';
import { chatService } from '../../../shared/services/ChatService';
import { FeedPost } from '../models/FeedModels';
import { Avatar } from '../../../shared/components/Avatar';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ShareModalProps {
  isVisible: boolean;
  onClose: () => void;
  post: FeedPost;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isVisible, onClose, post }) => {
  const [shareText, setShareText] = useState('');
  const [friends, setFriends] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    if (isVisible) {
      setLoading(true);
      const unsubscribe = socialService.subscribeToFriendsList((data) => {
        setFriends(data);
        setLoading(false);
      });
      return unsubscribe;
    }
  }, [isVisible]);

  const handleShareToFeed = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      await feedService.sharePost(post.id, shareText);
      onClose();
      setShareText('');
    } catch (error) {
      console.error('Share to feed error:', error);
    } finally {
      setSharing(false);
    }
  };

  const handleShareToFriend = async (friend: any) => {
    if (sharing || !currentUser) return;
    setSharing(true);
    try {
        await chatService.sharePostToDirectMessage(
            currentUser.uid,
            friend.uid,
            post,
            currentUser.displayName || 'User',
            friend.displayName || 'User'
        );
        // Optionally show a "Sent" toast
        onClose();
    } catch (error) {
        console.error('Share to friend error:', error);
    } finally {
        setSharing(false);
    }
  };

  const handleExternalShare = async () => {
    try {
      const shareUrl = `https://takesio.com/post/${post.id}`;
      const result = await Share.share({
        message: `Check out this post on TakeSio: ${post.content}\n\nView here: ${shareUrl}`,
        url: shareUrl,
      });
      if (result.action === Share.sharedAction) {
        onClose();
      }
    } catch (error) {
      console.error('External share error:', error);
    }
  };

  const platforms = [
    { id: 'story', name: 'Your story', icon: 'add-circle-outline' },
    { id: 'messenger', name: 'Messenger', icon: 'chatbubble-ellipses-outline', color: '#0084ff' },
    { id: 'whatsapp', name: 'WhatsApp', icon: 'logo-whatsapp', color: '#25D366' },
    { id: 'group', name: 'Group', icon: 'people-circle-outline' },
  ];

  if (!currentUser) return null;

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.dismissArea} onPress={onClose} />
        <View style={styles.modalContainer}>
          <View style={styles.headerIndicator} />
          
          {/* Top Profile Section */}
          <View style={styles.profileRow}>
            <Avatar uri={currentUser.photoURL} size={50} />
            <View style={styles.profileInfo}>
              <Text style={styles.userName}>{currentUser.displayName || 'User'}</Text>
              <View style={styles.dropdownButtons}>
                <TouchableOpacity style={styles.dropdownBtn}>
                  <Text style={styles.dropdownText}>Feed</Text>
                  <Icon name="caret-down" size={12} color="#444" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.dropdownBtn}>
                  <Icon name="people" size={14} color="#444" />
                  <Text style={styles.dropdownText}>Friends</Text>
                  <Icon name="caret-down" size={12} color="#444" />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Say something input */}
          <TextInput
            style={styles.input}
            placeholder="Say something..."
            value={shareText}
            onChangeText={setShareText}
            multiline
          />

          {/* Bottom Actions Row */}
          <View style={styles.actionsRow}>
            <View style={styles.leftIcons}>
              <TouchableOpacity style={styles.actionIcon}>
                <Icon name="happy-outline" size={24} color="#666" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionIcon}>
                <Icon name="person-add-outline" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity 
                style={[styles.shareNowBtn, sharing && styles.sharingBtn]} 
                onPress={handleShareToFeed}
                disabled={sharing}
            >
              {sharing ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.shareNowText}>Share now</Text>}
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* Friends Section */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Send to friends</Text>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.friendsList}>
            {loading ? (
                <ActivityIndicator style={{ padding: 20 }} />
            ) : (
                friends.map((friend) => (
                    <TouchableOpacity 
                        key={friend.uid} 
                        style={styles.friendItem}
                        onPress={() => handleShareToFriend(friend)}
                    >
                        <Avatar uri={friend.photoURL} size={65} />
                        <Text style={styles.friendName} numberOfLines={2}>{friend.displayName}</Text>
                    </TouchableOpacity>
                ))
            )}
            {friends.length === 0 && !loading && (
                <Text style={styles.noFriends}>No friends found</Text>
            )}
          </ScrollView>

          {/* Platforms Section */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.platformsList}>
            {platforms.map((p) => (
                <TouchableOpacity 
                    key={p.id} 
                    style={styles.platformItem}
                    onPress={p.id === 'whatsapp' ? handleExternalShare : undefined}
                >
                    <View style={[styles.platformIcon, p.color ? { backgroundColor: p.color } : null]}>
                        <Icon name={p.icon as any} size={28} color={p.color ? "#fff" : "#444"} />
                    </View>
                    <Text style={styles.platformName}>{p.name}</Text>
                </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  dismissArea: {
    flex: 1,
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    paddingBottom: verticalScale(20),
    maxHeight: SCREEN_HEIGHT * 0.8,
  },
  headerIndicator: {
    width: scale(40),
    height: verticalScale(5),
    backgroundColor: '#ddd',
    borderRadius: 2.5,
    alignSelf: 'center',
    marginTop: verticalScale(10),
    marginBottom: verticalScale(15),
  },
  profileRow: {
    flexDirection: 'row',
    paddingHorizontal: scale(15),
    alignItems: 'center',
    marginBottom: verticalScale(10),
  },
  avatar: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(25),
  },
  profileInfo: {
    marginLeft: scale(10),
    flex: 1,
  },
  userName: {
    fontSize: scale(16),
    fontWeight: '700',
    color: '#000',
    marginBottom: scale(4),
  },
  dropdownButtons: {
    flexDirection: 'row',
  },
  dropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f2f5',
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(5),
    borderRadius: scale(6),
    marginRight: scale(8),
  },
  dropdownText: {
    fontSize: scale(13),
    color: '#444',
    marginHorizontal: scale(5),
    fontWeight: '600',
  },
  input: {
    paddingHorizontal: scale(15),
    fontSize: scale(17),
    color: '#000',
    minHeight: verticalScale(80),
    textAlignVertical: 'top',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(15),
    paddingVertical: verticalScale(10),
  },
  leftIcons: {
    flexDirection: 'row',
  },
  actionIcon: {
    marginRight: scale(20),
  },
  shareNowBtn: {
    backgroundColor: '#1877F2',
    paddingHorizontal: scale(25),
    paddingVertical: verticalScale(10),
    borderRadius: scale(8),
  },
  sharingBtn: {
    opacity: 0.7,
  },
  shareNowText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: scale(15),
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: verticalScale(10),
  },
  sectionHeader: {
    paddingHorizontal: scale(15),
    marginBottom: verticalScale(10),
  },
  sectionTitle: {
    fontSize: scale(15),
    fontWeight: '600',
    color: '#666',
  },
  friendsList: {
    paddingLeft: scale(15),
    marginBottom: verticalScale(20),
  },
  friendItem: {
    alignItems: 'center',
    width: scale(80),
    marginRight: scale(10),
  },
  friendAvatar: {
    width: scale(65),
    height: scale(65),
    borderRadius: scale(32.5),
    marginBottom: verticalScale(8),
  },
  friendName: {
    fontSize: scale(13),
    color: '#000',
    textAlign: 'center',
    lineHeight: scale(16),
  },
  noFriends: {
    color: '#999',
    padding: 10,
  },
  platformsList: {
    paddingLeft: scale(15),
  },
  platformItem: {
    alignItems: 'center',
    marginRight: scale(20),
  },
  platformIcon: {
    width: scale(55),
    height: scale(55),
    borderRadius: scale(27.5),
    backgroundColor: '#f0f2f5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(8),
  },
  platformName: {
    fontSize: scale(13),
    color: '#444',
  },
});
