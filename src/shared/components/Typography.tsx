import React from 'react';
import { Text, StyleSheet, TextStyle, StyleProp } from 'react-native';
import { scale, verticalScale } from '../utils/scaling';
import { useTheme } from '../theme/ThemeProvider';

interface TextProps {
    children: React.ReactNode;
    style?: StyleProp<TextStyle>;
    color?: string;
}

export const Typography: React.FC<TextProps & { variant?: 'title' | 'heading' | 'text' | 'largeDescription' | 'h2' | 'h3' | 'h4' | 'body1' | 'body2', numberOfLines?: number }> = ({ 
    children, 
    style, 
    variant = 'text', 
    color,
    numberOfLines
}) => {
    const { colors } = useTheme();

    const getBaseStyle = (): TextStyle => {
        switch (variant) {
            case 'title': return styles.title;
            case 'heading': return styles.heading;
            case 'h2': return { fontSize: scale(24), fontWeight: '900' };
            case 'h3': return { fontSize: scale(18), fontWeight: '800' };
            case 'h4': return { fontSize: scale(16), fontWeight: '700' };
            case 'body1': return { fontSize: scale(16), fontWeight: '500' };
            case 'body2': return { fontSize: scale(14), fontWeight: '400' };
            case 'largeDescription': return styles.largeDescription;
            default: return styles.text;
        }
    };

    const defaultColor = (): string => {
        switch (variant) {
            case 'title': return colors.darkPurple;
            case 'heading': return colors.textTitle;
            case 'h2': 
            case 'h3':
            case 'h4':
            case 'body1': return colors.textTitle;
            case 'body2': 
            case 'text':
            case 'largeDescription': return colors.textSecondary;
            default: return colors.textSecondary;
        }
    };

    return (
        <Text 
            style={[getBaseStyle(), { color: color || defaultColor() }, style]} 
            numberOfLines={numberOfLines}
        >
            {children}
        </Text>
    );
};

export const SectionHeading: React.FC<TextProps> = ({ children, style, color }) => (
    <Typography variant="heading" style={style} color={color}>{children}</Typography>
);

export const SectionText: React.FC<TextProps> = ({ children, style, color }) => (
    <Typography variant="text" style={style} color={color}>{children}</Typography>
);

export const PageTitle: React.FC<TextProps> = ({ children, style, color }) => (
    <Typography variant="title" style={style} color={color}>{children}</Typography>
);

export const LargeDescription: React.FC<TextProps> = ({ children, style, color }) => (
    <Typography variant="largeDescription" style={style} color={color}>{children}</Typography>
);

const styles = StyleSheet.create({
    title: {
        fontSize: scale(32),
        fontWeight: '800',
        marginBottom: verticalScale(30),
        letterSpacing: 0.5,
        textAlign: 'center',
    },
    heading: {
        fontSize: scale(20),
        fontWeight: '900',
        marginBottom: verticalScale(15),
    },
    text: {
        fontSize: scale(16),
        lineHeight: scale(24),
        fontWeight: '600',
        marginBottom: verticalScale(25),
    },
    largeDescription: {
        fontSize: scale(18),
        textAlign: 'center',
        lineHeight: scale(24),
        fontWeight: '900',
        marginBottom: verticalScale(30),
        width: '100%',
    },
});
