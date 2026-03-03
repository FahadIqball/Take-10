import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/navigation';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { BackButton } from '../../../shared/components/BackButton';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { CustomInput } from '../../../shared/components/CustomInput';
import { PageTitle, LargeDescription } from '../../../shared/components/Typography';

export const PhoneVerificationScreen: React.FC = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const [phone, setPhone] = useState('202-555-0108');

    return (
        <SafeAreaView style={styles.container}>
            <BackButton />

            <View style={styles.content}>
                <PageTitle style={styles.titleOverride}>Phone Verification</PageTitle>

                <LargeDescription style={styles.descriptionOverride}>
                    Enter your phone number to verify your account:
                </LargeDescription>

                <View style={styles.inputContainer}>
                    <View style={styles.phoneInputRow}>
                        <Text style={styles.flagIcon}>🇺🇸</Text>
                        <Text style={styles.prefixText}>(+1)</Text>
                        <CustomInput
                            placeholder="Phone Number"
                            value={phone}
                            onChangeText={setPhone}
                            keyboardType="phone-pad"
                            containerStyle={styles.phoneInput}
                            inputStyle={styles.inputStyle}
                        />
                    </View>
                </View>

                {/* Send Code Button */}
                <View style={styles.footer}>
                    <PrimaryButton
                        title="Send Code"
                        onPress={() => navigation.navigate('OTPVerification', { phoneNumber: `(+1) ${phone}` })}
                        style={styles.sendButton}
                    />
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: scale(25),
        paddingTop: verticalScale(120),
    },
    titleOverride: {
        marginBottom: verticalScale(80),
    },
    descriptionOverride: {
        textAlign: 'left',
        marginBottom: verticalScale(40),
    },
    inputContainer: {
        width: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: scale(30),
        paddingHorizontal: scale(20),
        height: verticalScale(60),
        justifyContent: 'center',
    },
    phoneInputRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    flagIcon: {
        fontSize: scale(24),
        marginRight: scale(10),
    },
    prefixText: {
        fontSize: scale(18),
        color: '#666',
        fontWeight: '900',
        marginRight: scale(5),
    },
    phoneInput: {
        flex: 1,
        backgroundColor: 'transparent',
        height: '100%',
        marginBottom: 0,
    },
    inputStyle: {
        fontSize: scale(18),
        fontWeight: '900',
        color: '#666',
    },
    footer: {
        width: '100%',
        marginTop: verticalScale(150),
    },
    sendButton: {
        width: '100%',
        backgroundColor: '#26D46C',
    },
});
