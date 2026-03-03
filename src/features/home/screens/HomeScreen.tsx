import React from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView, Text } from 'react-native';
import { Colors } from '../../../shared/theme/colors';
import { GlobalHeader } from '../../../shared/components/GlobalHeader';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { PageTitle } from '../../../shared/components/Typography';

export const HomeScreen: React.FC = () => {
    return (
        <SafeAreaView style={styles.container}>
            <GlobalHeader coins="25K" powerups="8/10" />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.headerArea}>
                    <PageTitle style={styles.title}>Select Category</PageTitle>
                    <Text style={styles.subtitle}>Swipe & Select The Category You Want To Play</Text>
                </View>
                {/* We will add Category Cards here shortly */}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        paddingHorizontal: scale(20),
        paddingBottom: verticalScale(40),
    },
    headerArea: {
        marginTop: verticalScale(20),
        alignItems: 'center',
    },
    title: {
        fontSize: scale(28), // making it slightly smaller for mobile
        color: '#4A4C8D', // dark purple heading color
    },
    subtitle: {
        fontSize: scale(14),
        color: '#8A8DBE',
        fontWeight: 'bold',
        marginTop: verticalScale(5),
    },
});
