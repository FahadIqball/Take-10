import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Dimensions,
  TouchableOpacity,
  Pressable,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import Video from 'react-native-video';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { Avatar } from '../../../shared/components/Avatar';
import { FeedHeader } from '../components/FeedHeader';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import database from '@react-native-firebase/database';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ReelItem {
  id: string;
  videoUrl: string;
  userName: string;
  userAvatar: string;
  description: string;
  likes: string;
  comments: string;
  shares: string;
  saves: string;
  userId?: string;
}

const ReelItemComponent = ({ item, isVisible }: { item: ReelItem; isVisible: boolean }) => {
  const [paused, setPaused] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const timerRef = useRef<any>(null);
  const videoRef = useRef<any>(null);

  useEffect(() => {
    if (!isVisible) {
      setPaused(true);
      setShowControls(false);
    } else {
      setPaused(false);
    }
  }, [isVisible]);

  const toggleControls = () => {
    setShowControls(!showControls);
    if (!showControls) {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3000);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleSeek = (offset: number) => {
    if (videoRef.current) {
        const newTime = Math.max(0, Math.min(duration, (progress * duration) + offset));
        videoRef.current.seek(newTime);
    }
  };

  return (
    <View style={styles.reelContainer}>
      <Pressable style={styles.videoPressable} onPress={toggleControls}>
        <Video
          ref={videoRef}
          source={{ uri: item.videoUrl }}
          style={styles.fullVideo}
          resizeMode="cover"
          repeat
          paused={paused || !isVisible}
          onProgress={(data) => setProgress(data.currentTime / data.seekableDuration)}
          onLoad={(data) => setDuration(data.duration)}
        />

        {/* Media Controls Overlay */}
        {showControls && (
          <View style={styles.controlsOverlay}>
            <View style={styles.controlsRow}>
              <TouchableOpacity onPress={() => handleSeek(-10)}>
                <MaterialIcon name="replay-10" size={scale(40)} color="#fff" />
              </TouchableOpacity>
              
              <TouchableOpacity onPress={() => setPaused(!paused)} style={styles.playPauseBtn}>
                <Icon name={paused ? "play" : "pause"} size={scale(50)} color="#fff" />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => handleSeek(10)}>
                <MaterialIcon name="forward-10" size={scale(40)} color="#fff" />
              </TouchableOpacity>
            </View>

            <View style={styles.bottomTimeRow}>
                <Text style={styles.timeText}>{formatTime(progress * duration)} / {formatTime(duration)}</Text>
                <TouchableOpacity>
                   <Icon name="volume-medium" size={scale(20)} color="#fff" />
                </TouchableOpacity>
            </View>
          </View>
        )}
      </Pressable>

      {/* Right Side Actions */}
      <View style={styles.rightActions}>
        <TouchableOpacity style={styles.actionItem}>
          <Icon name="thumbs-up" size={scale(28)} color="#fff" />
          <Text style={styles.actionText}>{item.likes}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem}>
          <MaterialIcon name="chat-outline" size={scale(28)} color="#fff" />
          <Text style={styles.actionText}>{item.comments}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem}>
          <MaterialIcon name="share-outline" size={scale(32)} color="#fff" />
          <Text style={styles.actionText}>{item.shares}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem}>
          <Icon name="bookmark-outline" size={scale(28)} color="#fff" />
          <Text style={styles.actionText}>{item.saves}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem}>
          <Icon name="ellipsis-horizontal" size={scale(26)} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Bottom Info */}
      <View style={styles.bottomInfo}>
        <View style={styles.userInfoRow}>
          <Avatar uri={item.userAvatar} size={36} style={styles.userAvatar} />
          <Text style={styles.userName}>{item.userName}</Text>
          <MaterialIcon name="check-decagram" size={scale(16)} color="#fff" style={styles.verifiedIcon} />
          <Icon name="settings-outline" size={scale(16)} color="#fff" style={styles.gearIcon} />
          <TouchableOpacity style={styles.followBtn}>
            <Text style={styles.followBtnText}>Follow</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>
      </View>

      {/* Progress Bar at very bottom */}
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { width: `${progress * 100}%` }]} />
      </View>
    </View>
  );
};

export const ReelsScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const [activeIndex, setActiveIndex] = useState(0);
  const [reels, setReels] = useState<ReelItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Attempt to fetch reels from Firebase or fallback to mock
    // For now, let's simulated a fetch that returns either real data or an empty state
    const fetchReels = async () => {
      try {
        const snapshot = await database().ref('/reels').once('value');
        if (snapshot.exists()) {
          const data = snapshot.val();
          const list = Object.keys(data).map(key => ({
            id: key,
            ...data[key]
          }));
          setReels(list);
        } else {
            // Placeholder/Mocks for demo if no real data in DB
            setReels([]);
        }
      } catch (error) {
        console.error('Reels fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchReels();
  }, []);

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index);
    }
  }).current;

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
        <Icon name="videocam-outline" size={scale(80)} color="rgba(255,255,255,0.3)" />
        <Text style={styles.emptyTitle}>No Reels Yet</Text>
        <Text style={styles.emptySubtitle}>Check back later for more amazing content!</Text>
        <TouchableOpacity style={styles.refreshBtn} onPress={() => setLoading(true)}>
            <Text style={styles.refreshBtnText}>Refresh</Text>
        </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      
      {/* Absolute Header to overlay on video */}
      <View style={[styles.headerWrapper, { paddingTop: insets.top }]}>
        <FeedHeader activeTab="video" hideSearchRow forceDark />
        <View style={styles.reelsTitleRow}>
            <View style={styles.leftTitle}>
                <Icon name="menu-outline" size={scale(30)} color="#fff" />
                <Text style={styles.reelsTitle}>Reels</Text>
            </View>
            <View style={styles.rightTitleIcons}>
                <TouchableOpacity style={styles.headerIconCircle}>
                   <Icon name="camera-outline" size={scale(24)} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.headerIconCircle}>
                   <Icon name="search-outline" size={scale(24)} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.headerIconCircle}>
                   <Icon name="person-outline" size={scale(24)} color="#fff" />
                </TouchableOpacity>
            </View>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#fff" />
        </View>
      ) : reels.length === 0 ? (
          renderEmptyState()
      ) : (
        <FlatList
            data={reels}
            keyExtractor={(item) => item.id}
            pagingEnabled
            showsVerticalScrollIndicator={false}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
            renderItem={({ item, index }) => (
            <ReelItemComponent item={item} isVisible={index === activeIndex} />
            )}
            snapToInterval={SCREEN_HEIGHT}
            snapToAlignment="start"
            decelerationRate="fast"
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
  },
  emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: scale(40),
  },
  emptyTitle: {
      color: '#fff',
      fontSize: scale(22),
      fontWeight: 'bold',
      marginTop: verticalScale(20),
  },
  emptySubtitle: {
      color: 'rgba(255,255,255,0.6)',
      fontSize: scale(14),
      textAlign: 'center',
      marginTop: verticalScale(10),
  },
  refreshBtn: {
      marginTop: verticalScale(30),
      backgroundColor: 'rgba(255,255,255,0.1)',
      paddingHorizontal: scale(30),
      paddingVertical: verticalScale(10),
      borderRadius: scale(20),
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.2)',
  },
  refreshBtnText: {
      color: '#fff',
      fontWeight: 'bold',
  },
  headerWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  reelsTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(15),
    paddingBottom: verticalScale(10),
  },
  leftTitle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reelsTitle: {
    color: '#fff',
    fontSize: scale(22),
    fontWeight: 'bold',
    marginLeft: scale(10),
  },
  rightTitleIcons: {
    flexDirection: 'row',
  },
  headerIconCircle: {
      marginLeft: scale(15),
  },
  reelContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  videoPressable: {
    flex: 1,
  },
  fullVideo: {
    ...StyleSheet.absoluteFillObject,
  },
  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playPauseBtn: {
    marginHorizontal: scale(40),
  },
  bottomTimeRow: {
    position: 'absolute',
    bottom: verticalScale(100),
    left: scale(20),
    right: scale(20),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeText: {
    color: '#fff',
    fontSize: scale(14),
    fontWeight: 'bold',
  },
  rightActions: {
    position: 'absolute',
    right: scale(10),
    bottom: verticalScale(120),
    alignItems: 'center',
  },
  actionItem: {
    alignItems: 'center',
    marginVertical: verticalScale(12),
  },
  actionText: {
    color: '#fff',
    fontSize: scale(12),
    fontWeight: '600',
    marginTop: verticalScale(4),
  },
  bottomInfo: {
    position: 'absolute',
    bottom: verticalScale(50),
    left: scale(15),
    right: scale(80),
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(10),
  },
  userAvatar: {
    marginRight: scale(8),
    borderWidth: 1,
    borderColor: '#fff',
  },
  userName: {
    color: '#fff',
    fontSize: scale(15),
    fontWeight: 'bold',
  },
  verifiedIcon: {
    marginLeft: scale(4),
  },
  gearIcon: {
    marginLeft: scale(8),
  },
  followBtn: {
    marginLeft: scale(12),
    borderWidth: 1,
    borderColor: '#fff',
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(3),
    borderRadius: scale(4),
  },
  followBtnText: {
    color: '#fff',
    fontSize: scale(13),
    fontWeight: 'bold',
  },
  description: {
    color: '#fff',
    fontSize: scale(14),
    lineHeight: scale(18),
  },
  progressBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#fff',
  },
});
