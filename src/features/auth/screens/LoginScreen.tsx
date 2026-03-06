import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    Image,
} from 'react-native';
import { SocialButton } from '../../../shared/components/SocialButton';
import { CustomInput } from '../../../shared/components/CustomInput';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Images } from '../../../assets/images';
import { authService } from '../../../shared/services/AuthService';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/navigation';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useTheme } from '../../../shared/theme/ThemeProvider';

export const LoginScreen: React.FC = () => {
    const { colors } = useTheme();
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');

    const handleGoogleSignIn = async () => {
        try {
            await authService.signInWithGoogle();
            navigation.navigate('Loading');
        } catch (error) {
            console.error('Login Error:', error);
        }
    };

    const handleEmailSignIn = async () => {
        if (!email || !password) return;
        try {
            await authService.signInWithEmail(email, password);
            navigation.navigate('Loading');
        } catch (error) {
            console.error('Email Login Error:', error);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <KeyboardAwareScrollView
                contentContainerStyle={styles.scrollContent}
                enableOnAndroid={true}
                extraScrollHeight={verticalScale(20)}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                bounces={false}
            >
                {/* Header Container */}
                <View style={styles.topContainer}>
                    <TouchableOpacity style={[styles.helpButton, { borderColor: colors.textSecondary + '80' }]} onPress={() => navigation.navigate('Help')}>
                        <Text style={[styles.helpIcon, { color: colors.textTitle }]}>?</Text>
                    </TouchableOpacity>

                    <View style={styles.logoContainer}>
                        <Image
                            source={Images.logo}
                            style={styles.logo}
                            resizeMode="contain"
                        />
                        <Text style={[styles.tagline, { color: colors.textSecondary }]}>PLAY AND WIN 10,000$ Trivia</Text>
                    </View>
                </View>

                {/* Middle Content Container */}
                <View style={styles.middleContainer}>
                    {/* Social Buttons */}
                    <View style={styles.socialContainer}>
                        <SocialButton
                            type="apple"
                            title="Sign in with Apple"
                            onPress={() => { }}
                            style={styles.socialButtonStyle}
                        />
                        <SocialButton
                            type="facebook"
                            title="Sign In With Facebook"
                            onPress={() => { }}
                            style={styles.socialButtonStyle}
                        />
                        <SocialButton
                            type="google"
                            title="Sign in with Google"
                            onPress={handleGoogleSignIn}
                            style={styles.socialButtonStyle}
                        />
                    </View>

                    {/* Divider */}
                    <View style={[styles.dividerLine, { borderColor: colors.textTitle + '80' }]} />

                    {/* Form Input Section */}
                    <View style={styles.formContainer}>
                        <CustomInput
                            placeholder="Email"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            containerStyle={styles.textInputStyle}
                            value={email}
                            onChangeText={setEmail}
                        />
                        <CustomInput
                            placeholder="Password"
                            secureTextEntry
                            containerStyle={styles.textInputStyle}
                            value={password}
                            onChangeText={setPassword}
                        />
                    </View>

                    {/* Action Section */}
                    <View style={styles.actionContainer}>
                        <PrimaryButton
                            title="SIGN IN"
                            onPress={handleEmailSignIn}
                            style={styles.signInButton}
                        />

                        <View style={styles.footerLinks}>
                            <TouchableOpacity onPress={() => navigation.navigate('Help')}>
                                <Text style={[styles.linkText, { color: colors.textTitle }]}>Need Help?</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
                                <Text style={[styles.createAccountText, { color: colors.primary }]}>Create New Account</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Bottom Section */}
                <View style={styles.bottomContainer}>
                    <TouchableOpacity style={styles.guestLinkContainer}>
                        <Text style={[styles.guestLinkText, { color: colors.primary }]}>Continue as a Guest</Text>
                    </TouchableOpacity>
                    <Text style={[styles.versionText, { color: colors.textSecondary }]}>Version 1.3.0</Text>
                </View>
            </KeyboardAwareScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: scale(25),
        paddingBottom: verticalScale(10),
        justifyContent: 'space-between',
    },
    topContainer: {
        marginTop: verticalScale(40),
        alignItems: 'flex-start',
    },
    helpButton: {
        width: scale(36),
        height: scale(36),
        borderRadius: scale(18),
        borderWidth: 2,
        justifyContent: 'center',
        alignItems: 'center',
    },
    helpIcon: {
        fontSize: scale(20),
        fontWeight: 'bold',
    },
    logoContainer: {
        width: '100%',
        alignItems: 'center',
        marginTop: verticalScale(10),
    },
    logo: {
        width: scale(220),
        height: verticalScale(140),
    },
    tagline: {
        fontSize: scale(15),
        fontWeight: '900',
        marginTop: verticalScale(5),
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    middleContainer: {
        flex: 1,
        justifyContent: 'center',
        marginVertical: verticalScale(20),
    },
    socialContainer: {
        width: '100%',
    },
    socialButtonStyle: {
        height: verticalScale(52),
        width: '100%',
        marginVertical: verticalScale(6),
    },
    dividerLine: {
        width: '100%',
        height: 1,
        marginVertical: verticalScale(25),
        borderWidth: 1,
        borderStyle: 'dashed',
        borderRadius: 1,
    },
    formContainer: {
        width: '100%',
    },
    textInputStyle: {
        width: '100%',
        height: verticalScale(50),
        marginVertical: verticalScale(4),
    },
    actionContainer: {
        width: '100%',
        marginTop: verticalScale(10),
    },
    signInButton: {
        width: '100%',
        height: verticalScale(52),
        marginHorizontal: 0,
    },
    footerLinks: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: verticalScale(12),
    },
    linkText: {
        fontSize: scale(14),
        fontWeight: 'bold',
    },
    createAccountText: {
        fontSize: scale(14),
        fontWeight: 'bold',
    },
    bottomContainer: {
        alignItems: 'center',
        paddingBottom: verticalScale(10),
    },
    guestLinkContainer: {
        marginBottom: verticalScale(15),
    },
    guestLinkText: {
        fontSize: scale(16),
        fontWeight: 'bold',
        textDecorationLine: 'underline',
    },
    versionText: {
        fontSize: scale(12),
        width: '100%',
        textAlign: 'right',
        paddingRight: scale(5),
    },
});
