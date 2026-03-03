import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, DrawerActions } from '@react-navigation/native';
import { Colors } from '../theme/colors';
import { scale, verticalScale } from '../utils/scaling';

interface GlobalHeaderProps {
    coins?: string;
    powerups?: string;
}

export const GlobalHeader: React.FC<GlobalHeaderProps> = ({
    coins = '25K',
    powerups = '8/10'
}) => {
    const navigation = useNavigation();

    return (
        <View style={styles.container}>
            {/* Hamburger Menu */}
            <TouchableOpacity
                style={styles.menuButton}
                onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
            >
                <Icon name="menu" size={scale(30)} color="#FFFFFF" />
            </TouchableOpacity>

            {/* Right Side Stats */}
            <View style={styles.statsContainer}>
                {/* Coins Badge */}
                <TouchableOpacity style={[styles.badge, styles.coinBadge]}>
                    <Icon name="star" size={scale(14)} color="#FFF" style={styles.iconSpaced} />
                    <Text style={styles.badgeText}>{coins}</Text>
                    <View style={styles.plusContainer}>
                        <Icon name="add" size={scale(12)} color={Colors.orange} />
                    </View>
                </TouchableOpacity>

                {/* Powerups Badge */}
                <TouchableOpacity style={[styles.badge, styles.powerupBadge]}>
                    <Icon name="flash" size={scale(14)} color="#FFF" style={styles.iconSpaced} />
                    <Text style={styles.badgeText}>{powerups}</Text>
                    <View style={styles.plusContainer}>
                        <Icon name="add" size={scale(12)} color={Colors.lightPurple} />
                    </View>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: scale(20),
        paddingTop: verticalScale(40), // SafeArea roughly
        paddingBottom: verticalScale(10),
        width: '100%',
        zIndex: 10,
    },
    menuButton: {
        padding: scale(5),
    },
    statsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: scale(15),
        paddingVertical: verticalScale(5),
        paddingHorizontal: scale(8),
        marginLeft: scale(8),
    },
    coinBadge: {
        backgroundColor: Colors.orange,
    },
    powerupBadge: {
        backgroundColor: Colors.lightPurple, // Or whatever the purple color is
    },
    iconSpaced: {
        marginRight: scale(4),
    },
    badgeText: {
        color: '#FFFFFF',
        fontSize: scale(14),
        fontWeight: '900',
        marginRight: scale(8),
    },
    plusContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: scale(10),
        width: scale(16),
        height: scale(16),
        justifyContent: 'center',
        alignItems: 'center',
    },
});
