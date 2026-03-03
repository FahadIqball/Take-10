import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { authService } from '../../../shared/services/AuthService';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';

export const AdminDashboard = ({ navigation }: any) => {
    const user = authService.getCurrentUser();

    useEffect(() => {
        authService.syncExistingUsers();
    }, []);

    const handleSignOut = async () => {
        await authService.signOut();
        navigation.navigate('Login');
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Admin Panel</Text>
                <Text style={styles.adminEmail}>{user?.email}</Text>
            </View>

            <View style={styles.content}>
                <TouchableOpacity
                    style={styles.card}
                    onPress={() => navigation.navigate('AdminChatList')}
                >
                    <Text style={styles.cardTitle}>Support Chat</Text>
                    <Text style={styles.cardSubTitle}>Reply to user tickets</Text>
                </TouchableOpacity>

                {/* Add more admin features here later */}
                <View style={[styles.card, { opacity: 0.5 }]}>
                    <Text style={styles.cardTitle}>Manage Users (Coming Soon)</Text>
                </View>

                <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
                    <Text style={styles.signOutText}>Sign Out</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        padding: scale(30),
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: scale(28),
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    adminEmail: {
        fontSize: scale(14),
        color: 'rgba(255,255,255,0.6)',
        marginTop: verticalScale(5),
    },
    content: {
        flex: 1,
        padding: scale(20),
    },
    card: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        padding: scale(20),
        borderRadius: scale(15),
        marginBottom: verticalScale(15),
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    cardTitle: {
        fontSize: scale(18),
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    cardSubTitle: {
        fontSize: scale(14),
        color: 'rgba(255,255,255,0.5)',
        marginTop: verticalScale(5),
    },
    signOutButton: {
        marginTop: 'auto',
        backgroundColor: '#FF4D4D',
        padding: scale(15),
        borderRadius: scale(10),
        alignItems: 'center',
    },
    signOutText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: scale(16),
    },
});
