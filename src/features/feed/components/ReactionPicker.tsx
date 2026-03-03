import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Text,
  Dimensions,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { ReactionType } from '../models/FeedModels';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const reactions: { type: ReactionType; icon: string; lib: 'ionic' | 'material'; color: string; label: string }[] = [
  { type: 'like', icon: 'thumbs-up', lib: 'ionic', color: '#1877F2', label: 'Like' },
  { type: 'love', icon: 'heart', lib: 'ionic', color: '#F3425E', label: 'Love' },
  { type: 'care', icon: 'heart', lib: 'ionic', color: '#FAD64D', label: 'Care' },
  { type: 'haha', icon: 'emoticon-happy', lib: 'material', color: '#FAD64D', label: 'Haha' },
  { type: 'wow', icon: 'emoticon-neutral', lib: 'material', color: '#FAD64D', label: 'Wow' },
  { type: 'sad', icon: 'emoticon-sad', lib: 'material', color: '#FAD64D', label: 'Sad' },
  { type: 'angry', icon: 'emoticon-angry', lib: 'material', color: '#E9710F', label: 'Angry' },
];

interface ReactionPickerProps {
  onSelect: (type: ReactionType) => void;
  onClose: () => void;
  isVisible: boolean;
  anchorY: number;
}

export const ReactionPicker: React.FC<ReactionPickerProps> = ({ onSelect, onClose, isVisible, anchorY }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    if (isVisible) {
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
    } else {
      fadeAnim.setValue(0);
      slideAnim.setValue(20);
    }
  }, [isVisible]);

  const handleSelect = (type: ReactionType) => {
    onSelect(type);
    onClose();
  };

  const pickerHeight = verticalScale(100);
  const isTooHigh = anchorY < pickerHeight + 60; // Not enough space above
  const topPosition = isTooHigh ? anchorY + 40 : anchorY - pickerHeight + 10;

  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback>
            <Animated.View 
              style={[
                styles.pickerCard,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                  top: topPosition,
                }
              ]}
            >
              <View style={styles.reactionsRow}>
                {reactions.map((reaction) => (
                  <TouchableOpacity
                    key={reaction.type}
                    style={styles.reactionItem}
                    onPress={() => handleSelect(reaction.type)}
                    activeOpacity={0.7}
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
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  pickerCard: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: Colors.white,
    borderRadius: scale(40),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(10),
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    alignItems: 'center',
    width: SCREEN_WIDTH * 0.9,
  },
  reactionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
  },
  reactionItem: {
    alignItems: 'center',
  },
  iconContainer: {
    width: scale(45),
    height: scale(45),
    justifyContent: 'center',
    alignItems: 'center',
  },
  helperText: {
    fontSize: scale(12),
    color: Colors.textSecondary,
    fontWeight: '600',
    marginTop: verticalScale(2),
  },
});
