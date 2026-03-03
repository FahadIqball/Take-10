import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Text,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { ReactionType } from '../models/FeedModels';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const reactions: { type: ReactionType; icon: string; lib: 'ionic' | 'material'; color: string; label: string }[] = [
  { type: 'like', icon: 'thumbs-up', lib: 'ionic', color: '#1877F2', label: 'Like' },
  { type: 'love', icon: 'heart', lib: 'ionic', color: '#F3425E', label: 'Love' },
  { type: 'care', icon: 'heart-half-full', lib: 'material', color: '#FAD64D', label: 'Care' },
  { type: 'haha', icon: 'emoticon-happy', lib: 'material', color: '#FAD64D', label: 'Haha' },
  { type: 'wow', icon: 'emoticon-surprised', lib: 'material', color: '#FAD64D', label: 'Wow' },
  { type: 'sad', icon: 'emoticon-sad', lib: 'material', color: '#FAD64D', label: 'Sad' },
  { type: 'angry', icon: 'emoticon-angry', lib: 'material', color: '#E9710F', label: 'Angry' },
];

interface ReactionPickerProps {
  onSelect: (type: ReactionType) => void;
  onClose: () => void;
}

export const ReactionPicker: React.FC<ReactionPickerProps> = ({ onSelect, onClose }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleSelect = (type: ReactionType) => {
    onSelect(type);
    onClose();
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={StyleSheet.absoluteFill} 
        activeOpacity={1} 
        onPress={onClose} 
      />
      <Animated.View 
        style={[
          styles.pickerCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }
        ]}
      >
        <View style={styles.reactionsRow}>
          {reactions.map((reaction, index) => (
            <TouchableOpacity
              key={reaction.type}
              style={styles.reactionItem}
              onPress={() => handleSelect(reaction.type)}
            >
              <Animated.View style={styles.iconContainer}>
                {reaction.lib === 'ionic' ? (
                  <Icon name={reaction.icon} size={scale(28)} color={reaction.color} />
                ) : (
                  <MaterialIcon name={reaction.icon} size={scale(28)} color={reaction.color} />
                )}
              </Animated.View>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.helperText}>Slide finger across</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: verticalScale(100), // Adjusted to appear above the Like button
  },
  pickerCard: {
    backgroundColor: Colors.white,
    borderRadius: scale(40),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(8),
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    alignItems: 'center',
  },
  reactionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reactionItem: {
    paddingHorizontal: scale(6),
    alignItems: 'center',
  },
  iconContainer: {
    width: scale(40),
    height: scale(40),
    justifyContent: 'center',
    alignItems: 'center',
  },
  helperText: {
    fontSize: scale(12),
    color: Colors.textSecondary,
    fontWeight: '600',
    marginTop: verticalScale(4),
  },
});
