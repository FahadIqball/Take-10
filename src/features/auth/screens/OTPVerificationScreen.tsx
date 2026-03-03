import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TextInput,
    TouchableOpacity,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/navigation';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { BackButton } from '../../../shared/components/BackButton';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { PageTitle, LargeDescription } from '../../../shared/components/Typography';

type OTPRouteProp = RouteProp<RootStackParamList, 'OTPVerification'>;

export const OTPVerificationScreen: React.FC = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const route = useRoute<OTPRouteProp>();
    const { phoneNumber } = route.params;

    const [otp, setOtp] = useState('');
    const [timer, setTimer] = useState(47);
    const inputRef = React.useRef<TextInput>(null);

    useEffect(() => {
        const interval = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleResend = () => {
        if (timer === 0) {
            setTimer(47);
            // Add resend logic here
        }
    };

    const renderOtpBoxes = () => {
        const boxes = [];
        for (let i = 0; i < 4; i++) {
            boxes.push(
                <View key={i} style={styles.otpBox}>
                    <Text style={styles.otpText}>{otp[i] || ''}</Text>
                    <View style={styles.underline} />
                </View>
            );
        }
        return boxes;
    };

    return (
        <SafeAreaView style={styles.container}>
            <BackButton />

            <View style={styles.content}>
                <PageTitle style={styles.titleOverride}>Phone Verification</PageTitle>

                <LargeDescription style={styles.descriptionOverride}>
                    Enter the 4 digit code sent to your mobile phone sent to {phoneNumber}:
                </LargeDescription>

                {/* OTP Input Container */}
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => inputRef.current?.focus()}
                    style={styles.otpOuterContainer}
                >
                    <View style={styles.otpContainer}>
                        {renderOtpBoxes()}
                    </View>
                    <TextInput
                        ref={inputRef}
                        style={styles.hiddenInput}
                        value={otp}
                        onChangeText={(text) => text.length <= 4 && setOtp(text)}
                        keyboardType="number-pad"
                        maxLength={4}
                        autoFocus={true}
                    />
                </TouchableOpacity>

                {/* Bottom Action Section */}
                <View style={styles.actionSection}>
                    <PrimaryButton
                        title="Continue"
                        onPress={() => navigation.navigate('Loading')}
                        style={styles.continueButton}
                    />

                    <TouchableOpacity
                        style={styles.resendContainer}
                        onPress={handleResend}
                        disabled={timer > 0}
                    >
                        <Text style={[
                            styles.resendText,
                            timer === 0 && styles.resendTextActive
                        ]}>
                            Resend Code
                        </Text>
                        {timer > 0 && (
                            <Text style={styles.timerText}>In {formatTime(timer)}</Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Footer Hint - Only visible when timer is 0 */}
                {timer === 0 && (
                    <View style={styles.footerHint}>
                        <Text style={styles.hintText}>
                            If you didn't get any code, Click on resend and wait a little.
                        </Text>
                    </View>
                )}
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
    otpOuterContainer: {
        width: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: scale(30),
        height: verticalScale(85),
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: verticalScale(80),
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        width: '80%',
    },
    hiddenInput: {
        position: 'absolute',
        width: 1,
        height: 1,
        opacity: 0,
    },
    otpBox: {
        alignItems: 'center',
        marginHorizontal: scale(10),
        width: scale(40),
    },
    otpText: {
        fontSize: scale(28),
        fontWeight: '900',
        color: '#666',
        marginBottom: verticalScale(5),
    },
    underline: {
        width: '100%',
        height: 2,
        backgroundColor: '#666',
        opacity: 0.5,
    },
    actionSection: {
        width: '100%',
        alignItems: 'center',
    },
    continueButton: {
        width: '100%',
        backgroundColor: '#26D46C',
        marginBottom: verticalScale(20),
    },
    resendContainer: {
        alignItems: 'center',
        minHeight: verticalScale(50),
    },
    resendText: {
        fontSize: scale(18),
        color: '#8A8DBE', // Muted purple while timer active
        fontWeight: '900',
        marginBottom: verticalScale(5),
    },
    resendTextActive: {
        color: '#FFFFFF', // High-legibility white when active
    },
    timerText: {
        fontSize: scale(16),
        color: '#8A8DBE',
        fontWeight: '900',
    },
    footerHint: {
        position: 'absolute',
        bottom: verticalScale(40),
        paddingHorizontal: scale(25),
    },
    hintText: {
        fontSize: scale(14),
        color: '#FFFFFF',
        fontWeight: '900',
        textAlign: 'left',
        lineHeight: scale(20),
    },
});
