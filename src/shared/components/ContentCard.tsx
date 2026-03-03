import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { scale, verticalScale } from '../utils/scaling';

interface ContentCardProps {
    children: React.ReactNode;
    style?: ViewStyle;
}

export const ContentCard: React.FC<ContentCardProps> = ({ children, style }) => {
    return (
        <View style={[styles.card, style]}>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        flex: 1,
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: scale(30),
        padding: scale(25),
        marginBottom: verticalScale(40),
        // Shadow for premium feel
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        elevation: 10,
    },
});
