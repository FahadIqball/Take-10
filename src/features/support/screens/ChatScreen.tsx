import React, { useState, useEffect, useRef } from 'react';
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
import { ChatBubble } from '../components/ChatBubble';
import { chatService, Message } from '../../../shared/services/ChatService';
import { authService } from '../../../shared/services/AuthService';

import { Alert } from 'react-native';

export const ChatScreen: React.FC = () => {
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<any[]>([]);
    const [editingMessage, setEditingMessage] = useState<any>(null);
    const currentUser = authService.getCurrentUser();
    const flatListRef = useRef<FlatList>(null);
    const inputRef = useRef<TextInput>(null);

    useEffect(() => {
        if (currentUser) {
            chatService.trackActiveChat(currentUser.uid, currentUser.uid);
            const unsubscribe = chatService.subscribeToMessages(currentUser.uid, (updatedMessages) => {
                setMessages(updatedMessages);
                chatService.markAsRead(currentUser.uid, 'user');
            });
            return () => {
                unsubscribe();
                chatService.untrackActiveChat(currentUser.uid);
            };
        }
    }, [currentUser]);

    const handleSend = () => {
        if (!message.trim() || !currentUser) return;

        if (editingMessage) {
            chatService.editMessage(currentUser.uid, editingMessage.id, message.trim());
            setEditingMessage(null);
        } else {
            chatService.sendMessage(
                currentUser.uid,
                message.trim(),
                'user',
                currentUser.displayName || currentUser.email || 'User'
            );
        }
        setMessage('');
    };

    const handleLongPress = (item: any) => {
        if (item.sender !== 'user') return; // Only allow editing/deleting own messages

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
        setMessage(item.text);
        inputRef.current?.focus();
    };

    const confirmDelete = (item: any) => {
        if (!currentUser) return;
        Alert.alert(
            'Delete Message',
            'Are you sure you want to delete this message?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', onPress: () => chatService.deleteMessage(currentUser.uid, item.id), style: 'destructive' }
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <BackButton />

            {/* Header */}
            <View style={styles.header}>
                <PageTitle style={styles.titleOverride}>Talk to Us</PageTitle>
            </View>

            {/* Chat List */}
            <FlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <ChatBubble
                        message={item.text}
                        isUser={item.sender === 'user'}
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
                        <Text style={{ color: 'rgba(255,255,255,0.4)' }}>No messages yet. Say hi!</Text>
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
                        <Text style={styles.editingText}>Editing message...</Text>
                        <TouchableOpacity onPress={() => { setEditingMessage(null); setMessage(''); }}>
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
                            placeholder="Type a message here..."
                            placeholderTextColor="rgba(0,0,0,0.3)"
                            value={message}
                            onChangeText={setMessage}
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
