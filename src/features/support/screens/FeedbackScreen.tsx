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
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/navigation';
import { PageTitle, LargeDescription } from '../../../shared/components/Typography';

export const FeedbackScreen: React.FC = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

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
                    <PageTitle style={styles.titleOverride}>Feedback Form</PageTitle>

                    <LargeDescription style={styles.descriptionOverride}>
                        Thank you for taking your time to give us your feedback so that we can serve you better.
                    </LargeDescription>

                    <View style={styles.formContainer}>
                        <CustomInput
                            placeholder="Full Name"
                            autoCapitalize="words"
                        />
                        <CustomInput
                            placeholder="Email"
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                        <CustomInput
                            placeholder="Your Feedback"
                            multiline
                            numberOfLines={6}
                            containerStyle={styles.feedbackInput}
                        />
                    </View>

                    {/* Submit Button */}
                    <View style={styles.footer}>
                        <PrimaryButton
                            title="Submit"
                            onPress={() => navigation.navigate('FeedbackSuccess')}
                            style={styles.submitButton}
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
        paddingHorizontal: scale(25),
        paddingBottom: verticalScale(40),
    },
    headerSpacer: {
        height: verticalScale(60),
    },
    content: {
        alignItems: 'center',
        paddingTop: verticalScale(20),
    },
    titleOverride: {
        marginBottom: verticalScale(50),
    },
    descriptionOverride: {
        textAlign: 'left',
    },
    formContainer: {
        width: '100%',
        marginBottom: verticalScale(20),
    },
    feedbackInput: {
        height: verticalScale(180),
        paddingTop: verticalScale(15),
        borderRadius: scale(25),
        textAlignVertical: 'top',
    },
    footer: {
        width: '100%',
        alignItems: 'center',
        marginTop: verticalScale(10),
    },
    submitButton: {
        width: '100%',
        marginHorizontal: 0,
        backgroundColor: '#26D46C',
    },
});
