import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { Images } from '../../../assets/images';
import { BackButton } from '../../../shared/components/BackButton';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { RootStackParamList } from '../../../navigation/navigation';
import { PageTitle, LargeDescription } from '../../../shared/components/Typography';

export const FeedbackSuccessScreen: React.FC = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    return (
        <SafeAreaView style={styles.container}>
            <BackButton />

            <View style={styles.content}>
                <PageTitle style={styles.titleOverride}>Thank You So Much</PageTitle>

                <LargeDescription style={styles.descriptionOverride}>
                    We recieved your worthy, valuable feedback, We will contact you if we need more information or if you need to take any action.
                </LargeDescription>

                <View style={styles.iconContainer}>
                    <Image
                        source={Images.heartshape}
                        style={styles.heartImage}
                        resizeMode="contain"
                    />
                </View>

                {/* Bottom Action */}
                <View style={styles.footer}>
                    <PrimaryButton
                        title="Back To Login"
                        onPress={() => navigation.navigate('Login')}
                        style={styles.loginButton}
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
        paddingTop: verticalScale(120), // Pushed down from the top
    },
    titleOverride: {
        marginBottom: verticalScale(30),
    },
    descriptionOverride: {
        marginBottom: verticalScale(40),
        paddingHorizontal: scale(10),
    },
    iconContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: verticalScale(20),
    },
    heartImage: {
        width: scale(180),
        height: scale(180),
    },
    footer: {
        width: '100%',
        alignItems: 'center',
        paddingBottom: verticalScale(80), // Lifted up from the bottom
    },
    loginButton: {
        width: '100%',
        backgroundColor: '#26D46C',
    },
});
