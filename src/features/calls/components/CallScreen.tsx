import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Platform,
  StatusBar,
  Dimensions,
} from 'react-native';
import { 
  RtcSurfaceView, 
  VideoCanvasMode, 
  RenderModeType 
} from 'react-native-agora';
import Icon from 'react-native-vector-icons/Ionicons';
import { useCall } from '../hooks/useCall';
import { useTheme } from '../../../shared/theme/ThemeProvider';
import { scale, verticalScale } from '../../../shared/utils/scaling';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const CallScreen = ({ route, navigation }: any) => {
  const { colors } = useTheme();
  const { callState, endCall } = useCall();
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(!callState.hasVideo);
  const [remoteUid, setRemoteUid] = useState<number[]>([]);

  // Since useCall handles the engine lifecycle, we just need to listen for user joined
  // In a real app, you might want to expose the engine via useCall or handle events here
  // For simplicity, we'll assume the engine is already join and we just render

  const handleEndCall = async () => {
    await endCall();
    navigation.goBack();
  };

  const toggleMute = () => {
    // Engine call would go here
    setIsMuted(!isMuted);
  };

  const toggleCamera = () => {
    // Engine call would go here
    setIsCameraOff(!isCameraOff);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />
      
      {/* Remote Video (Full Screen) */}
      <View style={styles.remoteView}>
        {callState.hasVideo ? (
          <RtcSurfaceView
            style={styles.fullScreenVideo}
            canvas={{
              uid: 0, // 0 for remote if only one, or use specific uid from events
              setupMode: VideoCanvasMode.VideoCanvasModeAdd,
              renderMode: RenderModeType.RenderModeHidden,
            }}
          />
        ) : (
          <View style={styles.placeholder}>
             <Icon name="person" size={100} color={colors.textSecondary} />
             <Text style={[styles.callingText, { color: colors.white }]}>
               {callState.otherUser?.displayName || 'User'}
             </Text>
             <Text style={[styles.statusText, { color: colors.textSecondary }]}>
               Calling...
             </Text>
          </View>
        )}
      </View>

      {/* Local Video (Floating Window) */}
      {callState.hasVideo && !isCameraOff && (
        <View style={styles.localView}>
          <RtcSurfaceView
            style={styles.floatingVideo}
            canvas={{
              uid: 0, // 0 for local
              setupMode: VideoCanvasMode.VideoCanvasModeAdd,
            }}
            zOrderMediaOverlay={true}
          />
        </View>
      )}

      {/* Controls Overlay */}
      <SafeAreaView style={styles.controlsContainer}>
        <View style={styles.topInfo}>
           <Text style={[styles.userName, { color: colors.white }]}>
             {callState.otherUser?.displayName}
           </Text>
        </View>

        <View style={styles.bottomControls}>
          <TouchableOpacity 
            style={[styles.controlButton, { backgroundColor: isMuted ? colors.white : 'rgba(255,255,255,0.2)' }]} 
            onPress={toggleMute}
          >
            <Icon name={isMuted ? "mic-off" : "mic"} size={28} color={isMuted ? colors.black : colors.white} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.controlButton, { backgroundColor: colors.error }]} 
            onPress={handleEndCall}
          >
            <Icon name="call" size={28} color={colors.white} style={{ transform: [{ rotate: '135deg' }] }} />
          </TouchableOpacity>

          {callState.hasVideo && (
            <TouchableOpacity 
              style={[styles.controlButton, { backgroundColor: isCameraOff ? colors.white : 'rgba(255,255,255,0.2)' }]} 
              onPress={toggleCamera}
            >
              <Icon name={isCameraOff ? "videocam-off" : "videocam"} size={28} color={isCameraOff ? colors.black : colors.white} />
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  remoteView: {
    flex: 1,
    backgroundColor: '#000',
  },
  fullScreenVideo: {
    flex: 1,
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  localView: {
    position: 'absolute',
    top: 60,
    right: 20,
    width: 120,
    height: 180,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: '#333',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  floatingVideo: {
    flex: 1,
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 40,
    alignItems: 'center',
  },
  topInfo: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  callingText: {
    fontSize: 22,
    marginTop: 20,
    fontWeight: '600',
  },
  statusText: {
    fontSize: 16,
    marginTop: 5,
  },
  bottomControls: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    width: '100%',
    paddingHorizontal: 20,
  },
  controlButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
