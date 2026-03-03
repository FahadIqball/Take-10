import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { BackButton } from '../../../shared/components/BackButton';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/navigation';
import { PageTitle } from '../../../shared/components/Typography';

export const HelpScreen: React.FC = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

    const helpOptions = [
        "I forgot my password",
        "I can't login to my account",
        "I have questions about this app",
        "I want to give a feedback",
        "Need to talk?",
    ];

    const handleOptionPress = (option: string) => {
        if (option === "I forgot my password") {
            navigation.navigate('ResetPassword');
        } else if (option === "I have questions about this app") {
            navigation.navigate('FAQ');
        } else if (option === "I can't login to my account") {
            navigation.navigate('Troubleshooting');
        } else if (option === "I want to give a feedback") {
            navigation.navigate('Feedback');
        } else if (option === "Need to talk?") {
            navigation.navigate('Chat');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <BackButton />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Space for the absolute BackButton */}
                <View style={styles.headerSpacer} />

                <PageTitle style={styles.titleOverride}>Need Help?</PageTitle>

                <View style={styles.optionsContainer}>
                    {helpOptions.map((option, index) => (
                        <TouchableOpacity
                            key={index}
                            style={styles.optionButton}
                            activeOpacity={0.8}
                            onPress={() => handleOptionPress(option)}
                        >
                            <Text style={styles.optionText}>{option}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <Text style={styles.versionText}>Version 1.3.0</Text>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    headerSpacer: {
        height: verticalScale(60),
    },
    scrollContent: {
        alignItems: 'center',
        paddingHorizontal: scale(25),
        paddingBottom: verticalScale(20),
    },
    titleOverride: {
        marginTop: verticalScale(20),
        marginBottom: verticalScale(50),
    },
    optionsContainer: {
        width: '100%',
    },
    optionButton: {
        backgroundColor: '#76C893', // Muted/Pastel green from image
        width: '100%',
        paddingVertical: verticalScale(16),
        borderRadius: scale(30),
        marginVertical: verticalScale(10),
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    optionText: {
        color: '#FFFFFF',
        fontSize: scale(18),
        fontWeight: 'bold',
    },
    footer: {
        paddingBottom: verticalScale(20),
        paddingHorizontal: scale(25),
        alignItems: 'flex-end',
    },
    versionText: {
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: scale(14),
        fontWeight: '600',
    },
});
