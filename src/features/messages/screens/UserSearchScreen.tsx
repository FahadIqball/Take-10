import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, SafeAreaView, TextInput } from 'react-native';
import { chatService } from '../../../shared/services/ChatService';
import { authService } from '../../../shared/services/AuthService';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { BackButton } from '../../../shared/components/BackButton';
import { PageTitle } from '../../../shared/components/Typography';
import Icon from 'react-native-vector-icons/Ionicons';

export const UserSearchScreen = ({ navigation }: any) => {
    const [users, setUsers] = useState<any[]>([]);
    const [search, setSearch] = useState('');
    const currentUser = authService.getCurrentUser();

    useEffect(() => {
        const fetchUsers = async () => {
            const allUsers = await chatService.getAllUsers();
            // Filter out current user and admins
            setUsers(allUsers.filter(u => u.uid !== currentUser?.uid && u.role !== 'admin'));
        };
        fetchUsers();
    }, [currentUser]);

    const filteredUsers = users.filter(u =>
        u.displayName?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase())
    );

    const renderItem = ({ item }: any) => (
        <TouchableOpacity
            style={styles.userItem}
            onPress={() => navigation.navigate('DirectChat', {
                otherUserId: item.uid,
                otherUserName: item.displayName || 'User'
            })}
        >
            <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.displayName?.charAt(0).toUpperCase() || 'U'}</Text>
            </View>
            <View>
                <Text style={styles.userName}>{item.displayName || 'Anonymous'}</Text>
                <Text style={styles.emailText}>{item.email}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <BackButton />
            <View style={styles.header}>
                <PageTitle style={styles.titleOverride}>Find Players</PageTitle>
                <View style={styles.searchContainer}>
                    <Icon name="search" size={20} color={Colors.textSecondary} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search by name or email..."
                        placeholderTextColor={Colors.gray}
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
            </View>

            <FlatList
                data={filteredUsers}
                keyExtractor={(item) => item.uid}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No players found</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        paddingTop: verticalScale(100),
        alignItems: 'center',
        paddingHorizontal: scale(25),
    },
    titleOverride: {
        marginBottom: verticalScale(20),
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderRadius: scale(25),
        paddingHorizontal: scale(20),
        height: verticalScale(50),
        marginBottom: verticalScale(20),
        width: '100%',
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
    searchInput: {
        flex: 1,
        color: Colors.textTitle,
        fontSize: scale(16),
        marginLeft: scale(10),
    },
    listContent: {
        paddingHorizontal: scale(25),
    },
    userItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: verticalScale(15),
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    avatar: {
        width: scale(45),
        height: scale(45),
        borderRadius: scale(22.5),
        backgroundColor: Colors.darkPurple,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: scale(15),
    },
    avatarText: {
        color: '#FFFFFF',
        fontSize: scale(18),
        fontWeight: 'bold',
    },
    userName: {
        color: Colors.textTitle,
        fontSize: scale(17),
        fontWeight: 'bold',
    },
    emailText: {
        color: Colors.textSecondary,
        fontSize: scale(14),
    },
    emptyContainer: {
        marginTop: verticalScale(50),
        alignItems: 'center',
    },
    emptyText: {
        color: Colors.gray,
        fontSize: scale(16),
    }
});
