import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    Platform,
    KeyboardAvoidingView,
    ScrollView,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Colors } from '../../../shared/theme/colors';
import { CustomInput } from '../../../shared/components/CustomInput';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { BackButton } from '../../../shared/components/BackButton';
import { TermsModal } from '../components/TermsModal';
import { authService } from '../../../shared/services/AuthService';
import { PageTitle } from '../../../shared/components/Typography';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/navigation';

export const SignUpScreen: React.FC = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const [modalVisible, setModalVisible] = React.useState(false);
    const [userName, setUserName] = React.useState('');
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [confirmPassword, setConfirmPassword] = React.useState('');

    const handleSignUp = async () => {
        if (!email || !password || !userName) return;
        if (password !== confirmPassword) {
            console.error('Passwords do not match');
            return;
        }
        try {
            await authService.signUpWithEmail(email, password, userName);
            const user = authService.getCurrentUser();
            if (user) {
                await user.updateProfile({ displayName: userName });
            }
            navigation.navigate('Loading');
        } catch (error) {
            console.error('Sign-Up Error:', error);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAwareScrollView
                contentContainerStyle={styles.scrollContent}
                enableOnAndroid={true}
                extraScrollHeight={verticalScale(40)}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                bounces={false}
            >
                <BackButton />

                {/* Space for the absolute BackButton */}
                <View style={styles.headerSpacer} />

                {/* Main Content */}
                <View style={styles.content}>
                    <PageTitle>Create An Account</PageTitle>

                    <View style={styles.formContainer}>
                        <CustomInput
                            placeholder="User Name"
                            autoCapitalize="words"
                            value={userName}
                            onChangeText={setUserName}
                        />
                        <CustomInput
                            placeholder="Email"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            value={email}
                            onChangeText={setEmail}
                        />
                        <CustomInput
                            placeholder="Password"
                            secureTextEntry
                            value={password}
                            onChangeText={setPassword}
                        />
                        <CustomInput
                            placeholder="Confirm Password"
                            secureTextEntry
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                        />
                    </View>

                    <View style={styles.termsContainer}>
                        <Text style={styles.termsText}>
                            By Clicking On Sign Up Button I Accept the{' '}
                            <Text
                                style={styles.linkText}
                                onPress={() => setModalVisible(true)}
                            >
                                Terms
                            </Text> &{' '}
                            <Text
                                style={styles.linkText}
                                onPress={() => setModalVisible(true)}
                            >
                                Conditions.
                            </Text>
                        </Text>
                    </View>

                    {/* Bottom Action - Now inside ScrollView for natural alignment */}
                    <View style={styles.footer}>
                        <PrimaryButton
                            title="SIGN UP"
                            onPress={handleSignUp}
                            style={styles.signUpButton}
                        />
                    </View>
                </View>
            </KeyboardAwareScrollView>

            <TermsModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
            />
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
        paddingHorizontal: scale(25),
        paddingBottom: verticalScale(20),
        justifyContent: 'space-between',
    },
    headerSpacer: {
        height: verticalScale(60),
    },
    content: {
        flex: 1,
        alignItems: 'center',
        paddingTop: verticalScale(10),
    },
    formContainer: {
        width: '100%',
        marginBottom: verticalScale(15),
    },
    termsContainer: {
        width: '100%',
        paddingHorizontal: scale(5),
        marginBottom: verticalScale(30), // Increased spacing as per image
    },
    termsText: {
        fontSize: scale(13),
        color: '#8E9AAF',
        textAlign: 'left',
        lineHeight: scale(18),
        fontWeight: '500',
    },
    linkText: {
        color: '#26D46C',
        fontWeight: 'bold',
        textDecorationLine: 'underline',
    },
    footer: {
        width: '100%',
        alignItems: 'center',
        marginTop: verticalScale(30),
    },
    signUpButton: {
        width: '100%',
        height: verticalScale(52),
        marginHorizontal: 0,
        backgroundColor: '#26D46C',
    },
});
