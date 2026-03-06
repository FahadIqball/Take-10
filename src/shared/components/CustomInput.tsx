import React from 'react';
import {
    View,
    TextInput,
    StyleSheet,
    TextInputProps,
} from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

interface CustomInputProps extends TextInputProps {
    placeholder: string;
    containerStyle?: any;
    inputStyle?: any;
}

export const CustomInput: React.FC<CustomInputProps> = ({
    placeholder,
    containerStyle,
    inputStyle,
    ...props
}) => {
    const { colors } = useTheme();

    return (
        <View style={[styles.container, { backgroundColor: colors.inputBackground }, containerStyle]}>
            <TextInput
                style={[
                    styles.input,
                    { color: colors.inputText },
                    props.multiline && { height: '100%', textAlignVertical: 'top' },
                    inputStyle
                ]}
                placeholder={placeholder}
                placeholderTextColor={colors.inputPlaceholder}
                {...props}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        borderRadius: 25,
        paddingHorizontal: 20,
        paddingVertical: 12,
        marginVertical: 8,
        width: '100%',
    },
    input: {
        fontSize: 16,
        paddingVertical: 0,
    },
});
