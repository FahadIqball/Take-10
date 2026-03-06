import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator
} from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

interface PrimaryButtonProps {
    title: string;
    onPress: () => void;
    style?: any;
    loading?: boolean;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
    title,
    onPress,
    style,
    loading = false
}) => {
    const { colors } = useTheme();

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            style={[
                styles.button, 
                { backgroundColor: colors.primary, shadowColor: colors.primary },
                style, 
                loading && { opacity: 0.7 }
            ]}
            onPress={onPress}
            disabled={loading}
        >
            {loading ? (
                <ActivityIndicator color="#FFF" />
            ) : (
                <Text style={styles.title}>{title}</Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        borderRadius: 25,
        paddingVertical: 12,
        width: '100%',
        alignItems: 'center',
        marginVertical: 12,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5,
    },
    title: {
        color: '#FFF',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
});
