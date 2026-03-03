import React from 'react';
import { Text, StyleSheet, TextStyle } from 'react-native';
import { scale, verticalScale } from '../utils/scaling';

interface TextProps {
    children: React.ReactNode;
    style?: TextStyle;
}

export const SectionHeading: React.FC<TextProps> = ({ children, style }) => {
    return (
        <Text style={[styles.heading, style]}>
            {children}
        </Text>
    );
};

export const SectionText: React.FC<TextProps> = ({ children, style }) => {
    return (
        <Text style={[styles.text, style]}>
            {children}
        </Text>
    );
};

export const PageTitle: React.FC<TextProps> = ({ children, style }) => {
    return (
        <Text style={[styles.title, style]}>
            {children}
        </Text>
    );
};

export const LargeDescription: React.FC<TextProps> = ({ children, style }) => {
    return (
        <Text style={[styles.largeDescription, style]}>
            {children}
        </Text>
    );
};

export const Typography: React.FC<TextProps & { variant?: 'title' | 'heading' | 'text' | 'largeDescription' | 'h3' | 'h4' | 'body1' | 'body2', color?: string, numberOfLines?: number }> = ({ 
    children, 
    style, 
    variant = 'text', 
    color,
    numberOfLines
}) => {
    const getStyle = (): TextStyle => {
        switch (variant) {
            case 'title': return styles.title;
            case 'heading': return styles.heading;
            case 'h3': return { fontSize: scale(18), fontWeight: '800' as const };
            case 'h4': return { fontSize: scale(16), fontWeight: '700' as const };
            case 'body1': return { fontSize: scale(16), fontWeight: '500' as const };
            case 'body2': return { fontSize: scale(14), fontWeight: '400' as const };
            case 'largeDescription': return styles.largeDescription;
            default: return styles.text;
        }
    };

    return (
        <Text 
            style={[getStyle(), color ? { color } : {}, style]} 
            numberOfLines={numberOfLines}
        >
            {children}
        </Text>
    );
};

const styles = StyleSheet.create({
    title: {
        fontSize: scale(32),
        fontWeight: '800',
        color: '#8E7597',
        marginBottom: verticalScale(30),
        letterSpacing: 0.5,
        textAlign: 'center',
    },
    heading: {
        fontSize: scale(20),
        fontWeight: '900',
        color: '#666',
        marginBottom: verticalScale(15),
    },
    text: {
        fontSize: scale(16),
        color: '#8E9AAF',
        lineHeight: scale(24),
        fontWeight: '600',
        marginBottom: verticalScale(25),
    },
    largeDescription: {
        fontSize: scale(18),
        color: '#666',
        textAlign: 'center',
        lineHeight: scale(24),
        fontWeight: '900',
        marginBottom: verticalScale(30),
        width: '100%',
    },
});
