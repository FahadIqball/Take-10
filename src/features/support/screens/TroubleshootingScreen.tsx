import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { BackButton } from '../../../shared/components/BackButton';
import { ContentCard } from '../../../shared/components/ContentCard';
import { SectionHeading, SectionText, PageTitle } from '../../../shared/components/Typography';
import { PrimaryButton } from '../../../shared/components/PrimaryButton';
import { RootStackParamList } from '../../../navigation/navigation';

export const TroubleshootingScreen: React.FC = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    return (
        <SafeAreaView style={styles.container}>
            <BackButton />

            <View style={styles.mainContent}>
                <PageTitle style={styles.titleOverride}>Troubleshooting</PageTitle>

                <ContentCard style={styles.cardOverride}>
                    <ScrollView
                        showsVerticalScrollIndicator={true}
                        contentContainerStyle={styles.cardScrollContent}
                    >
                        <SectionHeading>1- Do you remember your email account correctly?</SectionHeading>
                        <SectionText>Double check your email account.</SectionText>

                        <SectionHeading>2- Did you test social logins and they not work?</SectionHeading>
                        <SectionText>
                            If your acconted linked to your social logins, check them if they works before anything.
                        </SectionText>

                        <SectionHeading>3- Do you enter your password correctly?</SectionHeading>
                        <SectionText>
                            if you don't remember your account reset your password using previeus page.
                        </SectionText>

                        <SectionHeading>4- If nothing works, Click on Clear User Data button and try again.</SectionHeading>

                        <SectionHeading>5- Need Support ?</SectionHeading>
                        <SectionText>
                            Contact our support and they will solve your problem as soon as they can.
                        </SectionText>
                    </ScrollView>
                </ContentCard>

                <View style={styles.footer}>
                    <PrimaryButton
                        title="Back to Support Section"
                        onPress={() => navigation.navigate('Help')}
                        style={styles.backButton}
                    />

                    <TouchableOpacity
                        style={styles.clearDataButton}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.clearDataText}>Clear User Data</Text>
                    </TouchableOpacity>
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
    mainContent: {
        flex: 1,
        alignItems: 'center',
        paddingHorizontal: scale(20),
        paddingTop: verticalScale(100),
    },
    titleOverride: {
        marginBottom: verticalScale(30),
    },
    cardOverride: {
        flex: 1, // Let it take available space
        marginBottom: verticalScale(20),
    },
    cardScrollContent: {
        paddingBottom: verticalScale(10),
    },
    footer: {
        width: '100%',
        alignItems: 'center',
        paddingBottom: verticalScale(20),
    },
    backButton: {
        width: '100%',
        backgroundColor: '#26D46C',
        marginBottom: verticalScale(20),
    },
    clearDataButton: {
        paddingVertical: verticalScale(10),
    },
    clearDataText: {
        color: '#FFFFFF',
        fontSize: scale(18),
        fontWeight: 'bold',
        textDecorationLine: 'none',
    },
});
