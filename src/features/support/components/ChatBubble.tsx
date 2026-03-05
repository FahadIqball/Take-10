import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Modal,
  ActivityIndicator,
  Dimensions,
  Platform,
  Alert,
} from 'react-native';
import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/Ionicons';
import { useSound } from 'react-native-nitro-sound';
import { useNavigation } from '@react-navigation/native';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Colors } from '../../../shared/theme/colors';
import { mediaService } from '../../../shared/services/MediaService';
import { socialService } from '../../../shared/services/SocialService';
import { SharedPostEmbed } from '../../feed/components/SharedPostEmbed';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ChatBubbleProps {
  message: string;
  isUser: boolean;
  timestamp: string;
  senderName?: string;
  edited?: boolean;
  onLongPress?: () => void;
  // Media support
  imageUrl?: string; // We'll use this for all media URLs for compatibility
  messageType?: 'text' | 'image' | 'video' | 'file' | 'voice' | 'post';
  fileName?: string;
  rawTimestamp?: number;
  sharedPostData?: any;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({
  message,
  isUser,
  timestamp,
  senderName,
  edited,
  onLongPress,
  imageUrl,
  messageType = 'text',
  fileName,
  rawTimestamp,
  sharedPostData,
}) => {
  const navigation = useNavigation<any>();
  const [loading, setLoading] = useState(false);
  const [fullScreenVisible, setFullScreenVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Own position state — useSound's `state` does NOT update currentPosition during playback
  const [audioPos, setAudioPos] = useState(0);   // ms
  const [audioDur, setAudioDur] = useState(0);   // ms
  const [isPlaying, setIsPlaying] = useState(false);

  const { startPlayer, stopPlayer, pausePlayer, resumePlayer } = useSound({
    subscriptionDuration: 0.05, // update every 50ms for smooth progress
    onPlayback: (e) => {
      setAudioPos(e.currentPosition);
      if (e.duration > 0) setAudioDur(e.duration);
      if (e.ended) {
        setIsPlaying(false);
        setAudioPos(0);
      }
    },
    onPlaybackEnd: (e) => {
      setIsPlaying(false);
      setAudioPos(0);
      if (e.duration > 0) setAudioDur(e.duration);
    },
  });

  useEffect(() => {
    // Auto-save logic: only for received media and ONLY if it's "new"
    const isNew = rawTimestamp && (Date.now() - rawTimestamp < 60000); // 60s window
    if (!isUser && imageUrl && (messageType === 'image' || messageType === 'video') && isNew) {
      checkAutoSave();
    }
  }, []);

  const checkAutoSave = async () => {
    try {
      const settings = await socialService.getPrivacySettings('');
      if (settings.autoSaveMedia) {
        await mediaService.saveToLibrary(imageUrl!, messageType === 'image' ? 'image' : 'video');
      }
    } catch (err) {
      console.warn('Auto-save failed:', err);
    }
  };

  const handleManualSave = async () => {
    if (!imageUrl) return;
    setSaving(true);
    try {
      if (messageType === 'file') {
        await mediaService.downloadFile(imageUrl, fileName || message || 'file');
        Alert.alert('Success', 'File downloaded to your device');
      } else {
        await mediaService.saveToLibrary(imageUrl, messageType === 'image' ? 'image' : 'video');
        Alert.alert('Success', `${messageType === 'image' ? 'Image' : 'Video'} saved to gallery`);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to save media');
    } finally {
      setSaving(false);
    }
  };

  const handlePlayPause = async () => {
    if (!imageUrl) return;
    try {
      if (isPlaying) {
        await pausePlayer();
        setIsPlaying(false);
      } else if (audioPos > 0) {
        await resumePlayer();
        setIsPlaying(true);
      } else {
        await startPlayer(imageUrl);
        setIsPlaying(true);
      }
    } catch (err) {
      console.error('Audio play/pause failed', err);
    }
  };

  const formatTime = (millis: number) => {
    const totalSeconds = Math.max(0, millis) / 1000;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const safeDuration = audioDur || 0;
  const currentPosition = audioPos;
  const duration = safeDuration;


  const isImage = messageType === 'image' && imageUrl;
  const isVideo = messageType === 'video' && imageUrl;
  const isFile = messageType === 'file' && imageUrl;
  const isVoice = messageType === 'voice' && imageUrl;
  const isPost = messageType === 'post';
  const isMedia = isImage || isVideo || isFile || isVoice || isPost;

  return (
    <>
      {/* Full-screen media modal (Image/Video) */}
      <Modal
        visible={fullScreenVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFullScreenVisible(false)}
      >
        <TouchableOpacity
          style={styles.fullScreenOverlay}
          activeOpacity={1}
          onPress={() => setFullScreenVisible(false)}
        >
          {isImage && (
            <Image
              source={{ uri: imageUrl }}
              style={styles.fullScreenContent}
              resizeMode="contain"
            />
          )}
          {isVideo && (
            <Video
              source={{ uri: imageUrl }}
              style={styles.fullScreenContent}
              controls
              resizeMode="contain"
            />
          )}
          
          <TouchableOpacity 
            style={styles.closeModalBtn} 
            onPress={() => setFullScreenVisible(false)}
          >
            <Icon name="close-circle" size={40} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.downloadModalBtn} 
            onPress={handleManualSave}
            disabled={saving}
          >
            {saving ? <ActivityIndicator color="#fff" /> : <Icon name="download" size={30} color="#fff" />}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <TouchableOpacity
        activeOpacity={0.9}
        onLongPress={onLongPress}
        style={[styles.container, isUser ? styles.userContainer : styles.supportContainer]}
      >
        {!isUser && senderName && (
          <Text style={styles.senderName}>{senderName}</Text>
        )}

        <View style={[
          styles.bubble,
          isUser ? styles.userBubble : styles.supportBubble,
          isMedia && styles.mediaBubble,
        ]}>
          
          {isImage && (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => setFullScreenVisible(true)}
              onLongPress={onLongPress}
            >
              {loading && (
                <View style={styles.mediaPlaceholder}>
                  <ActivityIndicator color={isUser ? '#fff' : Colors.primary} />
                </View>
              )}
              <Image
                source={{ uri: imageUrl }}
                style={styles.chatMedia}
                resizeMode="cover"
                onLoadStart={() => setLoading(true)}
                onLoadEnd={() => setLoading(false)}
                onError={() => { setFailed(true); setLoading(false); }}
              />
            </TouchableOpacity>
          )}

          {isVideo && (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => setFullScreenVisible(true)}
              onLongPress={onLongPress}
              style={styles.videoPlayerContainer}
            >
              <Video
                source={{ uri: imageUrl }}
                style={styles.chatMedia}
                paused={true}
                muted={true}
                resizeMode="cover"
              />
              <View style={styles.videoOverlay}>
                <Icon name="play-circle" size={50} color="#fff" />
              </View>
            </TouchableOpacity>
          )}

          {isFile && (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={handleManualSave}
              onLongPress={onLongPress}
              style={styles.fileContainer}
            >
              <Icon name="document-text" size={30} color={isUser ? '#fff' : Colors.primary} />
              <View style={styles.fileInfo}>
                <Text style={[styles.fileName, isUser ? styles.userText : styles.supportText]} numberOfLines={1}>
                  {fileName || 'Document'}
                </Text>
                <Text style={[styles.fileSize, { color: isUser ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.5)' }]}>
                  Tap to download
                </Text>
              </View>
              {saving ? <ActivityIndicator color={isUser ? '#fff' : Colors.primary} /> : <Icon name="download-outline" size={20} color={isUser ? '#fff' : Colors.primary} />}
            </TouchableOpacity>
          )}

          {isVoice && (
            <View style={styles.voiceContainer}>
              <TouchableOpacity onPress={handlePlayPause} style={styles.playBtn}>
                <Icon 
                  name={isPlaying ? "pause-circle" : "play-circle"} 
                  size={40} 
                  color={isUser ? '#fff' : Colors.primary} 
                />
              </TouchableOpacity>
              <View style={styles.voiceProgressContainer}>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { 
                        width: duration > 0 ? `${(currentPosition / duration) * 100}%` : '0%',
                        backgroundColor: isUser ? '#fff' : Colors.primary 
                      }
                    ]} 
                  />
                </View>
                <View style={styles.voiceTimeContainer}>
                  <Text style={[styles.voiceTime, { color: isUser ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.5)' }]}>
                    {formatTime(currentPosition)}
                  </Text>
                  <Text style={[styles.voiceTime, { color: isUser ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.5)' }]}>
                    {formatTime(duration)}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {messageType === 'post' && sharedPostData && (
            <SharedPostEmbed 
                post={sharedPostData} 
                onPress={() => navigation.navigate('PostDetail', { post: sharedPostData })}
            />
          )}

          {message && (messageType === 'text' || messageType === 'image' || messageType === 'video') ? (
            <Text style={[
              styles.messageText, 
              isUser ? styles.userText : styles.supportText,
              isMedia && { marginTop: 6 }
            ]}>
              {message}
            </Text>
          ) : null}

          {/* Quick save button for media */}
          {(isImage || isVideo) && (
            <TouchableOpacity style={styles.quickSaveBtn} onPress={handleManualSave} disabled={saving}>
               {saving ? <ActivityIndicator size="small" color="#fff" /> : <Icon name="download-outline" size={16} color="#fff" />}
            </TouchableOpacity>
          )}
        </View>

        <View style={{ flexDirection: 'row', justifyContent: isUser ? 'flex-end' : 'flex-start', alignItems: 'center' }}>
          {edited && (
            <Text style={[styles.editedText, isUser ? styles.userTimestamp : styles.supportTimestamp]}>
              (edited){' '}
            </Text>
          )}
          <Text style={[styles.timestamp, isUser ? styles.userTimestamp : styles.supportTimestamp]}>
            {timestamp}
          </Text>
        </View>
      </TouchableOpacity>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: verticalScale(20),
    maxWidth: '85%',
  },
  userContainer: {
    alignSelf: 'flex-end',
  },
  supportContainer: {
    alignSelf: 'flex-start',
  },
  bubble: {
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(15),
    borderRadius: scale(25),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  mediaBubble: {
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(8),
  },
  userBubble: {
    backgroundColor: '#26D46C',
    borderBottomRightRadius: scale(5),
  },
  supportBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: scale(5),
  },
  messageText: {
    fontSize: scale(16),
    fontWeight: '600',
    lineHeight: scale(22),
  },
  userText: {
    color: '#FFFFFF',
  },
  supportText: {
    color: '#333',
  },
  chatMedia: {
    width: scale(220),
    height: scale(180),
    borderRadius: scale(18),
  },
  mediaPlaceholder: {
    width: scale(220),
    height: scale(180),
    borderRadius: scale(18),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
    position: 'absolute',
    zIndex: 1,
  },
  videoPlayerContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoOverlay: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 50,
  },
  fileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: scale(200),
    padding: 10,
  },
  fileInfo: {
    flex: 1,
    marginLeft: 10,
  },
  fileName: {
    fontWeight: 'bold',
    fontSize: 14,
  },
  fileSize: {
    fontSize: 10,
  },
  fullScreenOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenContent: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.85,
  },
  closeModalBtn: {
    position: 'absolute',
    top: 40,
    right: 20,
  },
  downloadModalBtn: {
    position: 'absolute',
    bottom: 40,
    right: 30,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 15,
    borderRadius: 30,
  },
  quickSaveBtn: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.4)',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timestamp: {
    fontSize: scale(12),
    marginTop: verticalScale(5),
    color: 'rgba(0,0,0,0.4)',
    fontWeight: '600',
  },
  userTimestamp: {
    textAlign: 'right',
    marginRight: scale(5),
  },
  supportTimestamp: {
    textAlign: 'left',
    marginLeft: scale(5),
  },
  editedText: {
    fontSize: scale(10),
    fontStyle: 'italic',
    color: 'rgba(0,0,0,0.3)',
  },
  senderName: {
    fontSize: scale(12),
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: verticalScale(4),
    marginLeft: scale(10),
  },
  voiceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: scale(220),
    paddingVertical: 5,
  },
  playBtn: {
    marginRight: 10,
  },
  voiceProgressContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  voiceTimeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  voiceTime: {
    fontSize: 10,
    fontWeight: '600',
  },
});
