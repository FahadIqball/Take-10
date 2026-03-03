import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Colors } from '../../../shared/theme/colors';
import { CustomInput } from '../../../shared/components/CustomInput';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { BackButton } from '../../../shared/components/BackButton';
import { PageTitle } from '../../../shared/components/Typography';

export const ResetPasswordScreen: React.FC = () => {
    return (
        <SafeAreaView style={styles.container}>
            <BackButton />

            <KeyboardAwareScrollView
                contentContainerStyle={styles.scrollContent}
                enableOnAndroid={true}
                extraScrollHeight={verticalScale(40)}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                bounces={false}
            >
                {/* Space for the absolute BackButton */}
                <View style={styles.headerSpacer} />

                {/* Main Content */}
                <View style={styles.content}>
                    <PageTitle style={styles.titleOverride}>Reset Password</PageTitle>

                    <Text style={styles.description}>
                        Enter the email associated with your account and we'll send a email with instructions to reset your password.
                    </Text>

                    <View style={styles.formContainer}>
                        <CustomInput
                            placeholder="Email"
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>

                    {/* Bottom Action */}
                    <View style={styles.footer}>
                        <PrimaryButton
                            title="Send Instructions"
                            onPress={() => { }}
                            style={styles.sendButton}
                        />
                    </View>
                </View>
            </KeyboardAwareScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        flexGrow: 1,
    },
    headerSpacer: {
        height: verticalScale(60), // Space for BackButton at the top
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: scale(25),
        paddingBottom: verticalScale(60), // Balance the header spacer
    },
    titleOverride: {
        marginBottom: verticalScale(40),
    },
    description: {
        fontSize: scale(16),
        color: '#8E9AAF',
        textAlign: 'left',
        lineHeight: scale(22),
        fontWeight: 'bold',
        marginBottom: verticalScale(30),
        width: '100%',
    },
    formContainer: {
        width: '100%',
        marginBottom: verticalScale(40),
    },
    footer: {
        width: '100%',
        alignItems: 'center',
    },
    sendButton: {
        width: '100%',
        marginHorizontal: 0,
        backgroundColor: '#26D46C',
    },
});
