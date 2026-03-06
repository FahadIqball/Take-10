import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    View,
    ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useTheme } from '../theme/ThemeProvider';

interface SocialButtonProps {
    title: string;
    onPress: () => void;
    type: 'apple' | 'facebook' | 'google';
    icon?: string;
}

export const SocialButton: React.FC<SocialButtonProps & { style?: ViewStyle }> = ({
    title,
    onPress,
    type,
    style,
}) => {
    const { colors } = useTheme();

    const getButtonStyle = (): ViewStyle => {
        let backgroundColor = colors.apple;
        switch (type) {
            case 'apple':
                backgroundColor = colors.apple;
                break;
            case 'facebook':
                backgroundColor = colors.facebook;
                break;
            case 'google':
                backgroundColor = colors.google;
                break;
        }
        return { ...styles.button, backgroundColor, ...style };
    };

    const renderIcon = () => {
        switch (type) {
            case 'apple':
                return <Icon name="logo-apple" size={20} color={type === 'apple' && colors.apple === '#FFFFFF' ? '#000' : '#FFF'} />;
            case 'facebook':
                return <FontAwesome name="facebook" size={20} color="#FFF" />;
            case 'google':
                return <FontAwesome name="google" size={20} color="#FFF" />;
            default:
                return null;
        }
    };

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            style={getButtonStyle()}
            onPress={onPress}>
            <View style={styles.iconContainer}>
                {renderIcon()}
            </View>
            <Text style={[styles.title, { color: type === 'apple' && colors.apple === '#FFFFFF' ? '#000' : '#FFF' }]}>{title}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderRadius: 25,
        marginVertical: 8,
        width: '100%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    iconContainer: {
        width: 30,
        height: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 20,
        marginRight: 10,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        flex: 1,
        textAlign: 'center',
        marginRight: 40, // To balance the icon width
    },
});
