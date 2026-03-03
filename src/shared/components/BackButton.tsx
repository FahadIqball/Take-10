import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ViewStyle,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { scale, verticalScale } from '../utils/scaling';
import Icon from 'react-native-vector-icons/Ionicons';

interface BackButtonProps {
    style?: ViewStyle;
}

export const BackButton: React.FC<BackButtonProps> = ({ style }) => {
    const navigation = useNavigation();

    return (
        <TouchableOpacity
            style={[styles.container, style]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
        >
            <Icon
                name="chevron-back"
                size={scale(26)}
                color="#B09DB9"
                style={styles.icon}
            />
            <Text style={styles.text}>Back</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: verticalScale(40),
        left: scale(20),
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 10,
    },
    icon: {
        width: scale(14),
        height: verticalScale(26),
    },
    text: {
        fontFamily: 'MantiSansBlackDemo', // Fallback to bold if font not installed
        color: '#FFFFFF',
        fontWeight: '900',
        fontSize: scale(25),
        lineHeight: scale(25), // 100% leading
        marginLeft: scale(22), // 56px (Text left) - 20px (Icon left) - 14px (Icon width) = 22px
    },
});


