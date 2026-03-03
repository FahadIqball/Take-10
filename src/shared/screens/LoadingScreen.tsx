import React, { useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    Image,
    Animated,
    Easing,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import { scale, verticalScale } from '../utils/scaling';
import { Images } from '../../assets/images';
import { authService } from '../services/AuthService';
import { PageTitle } from '../components/Typography';

export const LoadingScreen: React.FC = () => {
    const spinValue = new Animated.Value(0);
    const navigation = useNavigation<any>();

    useEffect(() => {
        Animated.loop(
            Animated.timing(spinValue, {
                toValue: 1,
                duration: 2000,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start();

        const checkAuthAndNavigate = async () => {
            const user = authService.getCurrentUser();
            if (user) {
                const role = await authService.getUserRole(user.uid);
                if (role === 'admin') {
                    navigation.replace('AdminApp');
                } else {
                    navigation.replace('MainApp');
                }
            } else {
                navigation.replace('Login');
            }
        };

        const timer = setTimeout(() => {
            checkAuthAndNavigate();
        }, 2000);

        return () => clearTimeout(timer);
    }, []);

    const spin = spinValue.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                {/* Top Section */}
                <View style={styles.header}>
                    <PageTitle style={styles.titleOverride}>Processing ...</PageTitle>
                    <Text style={styles.subTitle}>Please Wait</Text>
                </View>

                {/* Center Loading Indicator */}
                <View style={styles.centerContainer}>
                    <Animated.Image
                        source={Images.loadingprocess}
                        style={[styles.indicator, { transform: [{ rotate: spin }] }]}
                        resizeMode="contain"
                    />
                </View>

                {/* Bottom Section: Fun Facts */}
                <View style={styles.factContainer}>
                    <Text style={styles.factHeading}>Fun Facts:</Text>
                    <Text style={styles.factText}>
                        Did you know the longest recorded flight of a chicken was 13 seconds.
                    </Text>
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
        paddingHorizontal: scale(30),
        justifyContent: 'space-between',
        paddingVertical: verticalScale(60),
    },
    header: {
        alignItems: 'center',
        marginTop: verticalScale(40),
    },
    titleOverride: {
        marginBottom: verticalScale(5),
    },
    subTitle: {
        fontSize: scale(18),
        color: '#8E9AAF', // Muted purple/grey
        fontWeight: '900',
    },
    centerContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    indicator: {
        width: scale(180),
        height: scale(180),
    },
    factContainer: {
        width: '100%',
        marginBottom: verticalScale(40),
    },
    factHeading: {
        fontSize: scale(32),
        fontWeight: '900',
        color: '#FFFFFF',
        marginBottom: verticalScale(20),
    },
    factText: {
        fontSize: scale(20),
        fontWeight: '700',
        color: '#FFFFFF',
        lineHeight: scale(28),
    },
});
