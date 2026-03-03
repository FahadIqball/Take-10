import React, { useEffect, useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    SafeAreaView,
    FlatList,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { BackButton } from '../../../shared/components/BackButton';
import { PageTitle } from '../../../shared/components/Typography';
import { ChatBubble } from '../../support/components/ChatBubble';
import { chatService, Message } from '../../../shared/services/ChatService';

import { Alert } from 'react-native';

export const AdminChatDetailScreen = ({ route, navigation }: any) => {
    const { userId, userName } = route.params;
    const [inputText, setInputText] = useState('');
    const [messages, setMessages] = useState<any[]>([]);
    const [editingMessage, setEditingMessage] = useState<any>(null);
    const flatListRef = useRef<FlatList>(null);
    const inputRef = useRef<TextInput>(null);

    useEffect(() => {
        const adminId = require('../../../shared/services/AuthService').authService.getCurrentUser()?.uid;
        if (adminId) {
            chatService.trackActiveChat(adminId, userId);
        }
        const unsubscribe = chatService.subscribeToMessages(userId, (updatedMessages) => {
            setMessages(updatedMessages);
            chatService.markAsRead(userId, 'admin');
        });
        return () => {
            unsubscribe();
            if (adminId) {
                chatService.untrackActiveChat(adminId);
            }
        };
    }, [userId]);

    const handleSend = () => {
        if (!inputText.trim()) return;

        if (editingMessage) {
            chatService.editMessage(userId, editingMessage.id, inputText.trim());
            setEditingMessage(null);
        } else {
            chatService.sendMessage(userId, inputText.trim(), 'admin', userName);
        }
        setInputText('');
    };

    const handleLongPress = (item: any) => {
        if (item.sender !== 'admin') return;

        Alert.alert(
            'Message Options',
            'What would you like to do?',
            [
                { text: 'Edit', onPress: () => startEditing(item) },
                { text: 'Delete', onPress: () => confirmDelete(item), style: 'destructive' },
                { text: 'Cancel', style: 'cancel' }
            ]
        );
    };

    const startEditing = (item: any) => {
        setEditingMessage(item);
        setInputText(item.text);
        inputRef.current?.focus();
    };

    const confirmDelete = (item: any) => {
        Alert.alert(
            'Delete Message',
            'Are you sure you want to delete this response?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', onPress: () => chatService.deleteMessage(userId, item.id), style: 'destructive' }
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <BackButton />

            {/* Header */}
            <View style={styles.header}>
                <PageTitle style={styles.titleOverride}>{userName || 'User'}</PageTitle>
            </View>

            {/* Chat List */}
            <FlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <ChatBubble
                        message={item.text}
                        isUser={item.sender === 'admin'}
                        timestamp={item.timestamp ? new Date(item.timestamp as number).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        edited={item.edited}
                        onLongPress={() => handleLongPress(item)}
                    />
                )}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
                ListEmptyComponent={
                    <View style={{ alignItems: 'center', marginTop: verticalScale(20) }}>
                        <Text style={{ color: 'rgba(255,255,255,0.4)' }}>No messages yet.</Text>
                    </View>
                }
            />

            {/* Input Area */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                {editingMessage && (
                    <View style={styles.editingBanner}>
                        <Text style={styles.editingText}>Editing reply...</Text>
                        <TouchableOpacity onPress={() => { setEditingMessage(null); setInputText(''); }}>
                            <Icon name="close-circle" size={20} color="#FF4D4D" />
                        </TouchableOpacity>
                    </View>
                )}
                <View style={styles.inputArea}>
                    <View style={styles.inputContainer}>
                        <TouchableOpacity style={styles.attachButton}>
                            <Icon name="attach" size={scale(24)} color="rgba(0,0,0,0.3)" />
                        </TouchableOpacity>
                        <TextInput
                            ref={inputRef}
                            style={styles.input}
                            placeholder="Reply to user..."
                            placeholderTextColor="rgba(0,0,0,0.3)"
                            value={inputText}
                            onChangeText={setInputText}
                        />
                    </View>
                    <TouchableOpacity
                        style={[styles.sendButton, editingMessage && { backgroundColor: '#7B61FF' }]}
                        activeOpacity={0.8}
                        onPress={handleSend}
                    >
                        <Icon name={editingMessage ? "checkmark" : "paper-plane"} size={scale(20)} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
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
    },
    titleOverride: {
        marginBottom: verticalScale(30),
        fontSize: scale(28),
    },
    listContent: {
        paddingHorizontal: scale(25),
        paddingBottom: verticalScale(20),
    },
    inputArea: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: scale(20),
        paddingBottom: verticalScale(15),
        backgroundColor: 'transparent',
    },
    inputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: scale(30),
        paddingHorizontal: scale(15),
        height: verticalScale(50),
        marginRight: scale(10),
    },
    attachButton: {
        marginRight: scale(10),
    },
    input: {
        flex: 1,
        fontSize: scale(16),
        fontWeight: '600',
        color: '#333',
    },
    sendButton: {
        width: scale(50),
        height: scale(50),
        borderRadius: scale(25),
        backgroundColor: '#26D46C',
        justifyContent: 'center',
        alignItems: 'center',
    },
    editingBanner: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'rgba(123, 97, 255, 0.1)',
        paddingHorizontal: scale(20),
        paddingVertical: verticalScale(8),
        borderTopWidth: 1,
        borderTopColor: 'rgba(123, 97, 255, 0.2)',
    },
    editingText: {
        color: '#7B61FF',
        fontSize: scale(14),
        fontWeight: 'bold',
    },
});
