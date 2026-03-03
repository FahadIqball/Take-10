import React from 'react';
import {
    View,
    TextInput,
    StyleSheet,
    TextInputProps,
} from 'react-native';
import { Colors } from '../theme/colors';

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
    return (
        <View style={[styles.container, containerStyle]}>
            <TextInput
                style={[
                    styles.input,
                    props.multiline && { height: '100%', textAlignVertical: 'top' },
                    inputStyle
                ]}
                placeholder={placeholder}
                placeholderTextColor={Colors.inputPlaceholder}
                {...props}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.inputBackground,
        borderRadius: 25,
        paddingHorizontal: 20,
        paddingVertical: 12,
        marginVertical: 8,
        width: '100%',
    },
    input: {
        color: Colors.inputText,
        fontSize: 16,
        paddingVertical: 0,
    },
});
