import React from 'react';
import { View, Image, StyleSheet, ViewStyle, ImageStyle, Text } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { scale } from '../utils/scaling';
import { Typography } from './Typography';

interface AvatarProps {
  uri?: string | null;
  size?: number;
  style?: ViewStyle | ImageStyle;
  hasRing?: boolean;
  ringColor?: string;
  showActiveIndicator?: boolean;
  statusBadge?: {
    status: 'online' | 'offline';
    timeText?: string;
  };
}

export const Avatar: React.FC<AvatarProps> = ({ 
  uri, 
  size = 40, 
  style, 
  hasRing = false, 
  ringColor = '#1877F2',
  showActiveIndicator = false,
  statusBadge
}) => {
  const scaledSize = scale(size);
  const ringPadding = hasRing ? scale(4) : 0;
  const innerSize = scaledSize - (ringPadding * 2);

  return (
    <View style={[
      styles.container, 
      { width: scaledSize, height: scaledSize },
      hasRing && { 
        borderRadius: scaledSize / 2, 
        borderWidth: scale(2.5), 
        borderColor: ringColor,
        justifyContent: 'center',
        alignItems: 'center',
      },
      style as ViewStyle
    ]}>
      {uri ? (
        <Image 
          source={{ uri }} 
          style={[
            styles.image, 
            { 
              width: innerSize, 
              height: innerSize, 
              borderRadius: innerSize / 2 
            }
          ]} 
        />
      ) : (
        <View style={[
          styles.placeholder, 
          { 
            width: innerSize, 
            height: innerSize, 
            borderRadius: innerSize / 2 
          }
        ]}>
          <Icon 
            name="person" 
            size={innerSize * 0.7} 
            color="#65676B" 
          />
        </View>
      )}
      
      {showActiveIndicator && (
        <View style={[
          styles.activeIndicator,
          { 
            width: scaledSize * 0.25, 
            height: scaledSize * 0.25, 
            borderRadius: (scaledSize * 0.25) / 2,
            bottom: scaledSize * 0.05,
            right: scaledSize * 0.05,
          }
        ]} />
      )}

      {statusBadge && statusBadge.status === 'online' && (
        <View style={[
          styles.onlineIndicator,
          { 
            width: scaledSize * 0.28, 
            height: scaledSize * 0.28, 
            borderRadius: (scaledSize * 0.28) / 2,
            bottom: -scale(1),
            right: -scale(1),
          }
        ]} />
      )}

      {statusBadge && statusBadge.status === 'offline' && statusBadge.timeText && (
        <View style={[
          styles.offlineBadge,
          { 
            bottom: -scale(2),
            right: -scale(4),
          }
        ]}>
          <Text style={styles.offlineText}>{statusBadge.timeText}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  image: {
    backgroundColor: '#F0F2F5',
  },
  placeholder: {
    backgroundColor: '#F0F2F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeIndicator: {
    position: 'absolute',
    backgroundColor: '#31A24C',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  onlineIndicator: {
    position: 'absolute',
    backgroundColor: '#31A24C',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  offlineBadge: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: scale(6),
    paddingVertical: scale(2),
    borderRadius: scale(20),
    borderWidth: 1.5,
    borderColor: '#E4E6EB',
    minWidth: scale(24),
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 2,
  },
  offlineText: {
    fontSize: scale(10),
    fontWeight: '700',
    color: '#31A24C',
    lineHeight: scale(12),
    textAlign: 'center',
  }
});
