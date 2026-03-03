import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    View,
    ViewStyle,
} from 'react-native';
import { Colors } from '../theme/colors';
import Icon from 'react-native-vector-icons/Ionicons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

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
    const getButtonStyle = (): ViewStyle => {
        let backgroundColor = Colors.apple;
        switch (type) {
            case 'apple':
                backgroundColor = Colors.apple;
                break;
            case 'facebook':
                backgroundColor = Colors.facebook;
                break;
            case 'google':
                backgroundColor = Colors.google;
                break;
        }
        return { ...styles.button, backgroundColor, ...style };
    };

    const renderIcon = () => {
        switch (type) {
            case 'apple':
                return <Icon name="logo-apple" size={20} color="#FFF" />;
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
            <Text style={styles.title}>{title}</Text>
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
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
        flex: 1,
        textAlign: 'center',
        marginRight: 40, // To balance the icon width
    },
});

