import React from 'react';
import { View, Image, StyleSheet, ViewStyle, ImageStyle } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { scale } from '../utils/scaling';

interface AvatarProps {
  uri?: string | null;
  size?: number;
  style?: ViewStyle | ImageStyle;
  hasRing?: boolean;
  ringColor?: string;
  showActiveIndicator?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({ 
  uri, 
  size = 40, 
  style, 
  hasRing = false, 
  ringColor = '#1877F2',
  showActiveIndicator = false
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
  }
});
