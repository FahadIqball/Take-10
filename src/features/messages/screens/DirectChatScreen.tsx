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
    Alert,
    ActivityIndicator,
    PanResponder,
    Animated,
} from 'react-native';
import { useSoundRecorderWithStates, useSound } from 'react-native-nitro-sound';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '../../../shared/theme/colors';
import { scale, verticalScale } from '../../../shared/utils/scaling';
import { BackButton } from '../../../shared/components/BackButton';
import { PageTitle } from '../../../shared/components/Typography';
import { ChatBubble } from '../../support/components/ChatBubble';
import { chatService } from '../../../shared/services/ChatService';
import { authService } from '../../../shared/services/AuthService';
import { messagingService } from '../../../shared/services/MessagingService';
import { mediaService } from '../../../shared/services/MediaService';

export const DirectChatScreen = ({ route, navigation }: any) => {
    const { otherUserId, otherUserName } = route.params;
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<any[]>([]);
    const [editingMessage, setEditingMessage] = useState<any>(null);
    const [uploading, setUploading] = useState(false);
    
    // Recording States
    const [isLocked, setIsLocked] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [previewUri, setPreviewUri] = useState<string | null>(null);
    const [isCancelled, setIsCancelled] = useState(false);
    
    const lockAnim = useRef(new Animated.Value(0)).current;
    const cancelAnim = useRef(new Animated.Value(0)).current;
    
    const { 
        state: recordState, 
        startRecorder, 
        stopRecorder,
        pauseRecorder,
        resumeRecorder,
        mmssss 
    } = useSoundRecorderWithStates();

    // We manage playback position ourselves via onPlayback callback
    // because useSound's `state` does NOT update currentPosition during playback
    const [playbackPos, setPlaybackPos] = useState(0);   // ms
    const [playbackDur, setPlaybackDur] = useState(0);   // ms
    const [isPlayingPreview, setIsPlayingPreview] = useState(false);

    const {
        startPlayer: startPreview,
        stopPlayer: stopPreview,
        pausePlayer: pausePreview,
        resumePlayer: resumePreview,
    } = useSound({
        subscriptionDuration: 0.05, // update every 50ms for smooth playback
        onPlayback: (e) => {
            setPlaybackPos(e.currentPosition);
            if (e.duration > 0) setPlaybackDur(e.duration);
            if (e.ended) {
                setIsPlayingPreview(false);
                setPlaybackPos(0);
            }
        },
        onPlaybackEnd: (e) => {
            setIsPlayingPreview(false);
            setPlaybackPos(0);
            if (e.duration > 0) setPlaybackDur(e.duration);
        },
    });

    const isRecording = recordState.isRecording;
    const recordTime = mmssss(Math.floor(recordState.currentPosition));

    // Toggle between showing current position and remaining time (WhatsApp style)
    const [showRemaining, setShowRemaining] = useState(false);
    
    const safeDuration = playbackDur || 1;
    const previewProgress = playbackPos / safeDuration;
    
    const displayTime = showRemaining 
        ? `-${mmssss(Math.max(0, Math.floor(safeDuration - playbackPos)))}`
        : mmssss(Math.floor(playbackPos));
    
    const currentUser = authService.getCurrentUser();
    const flatListRef = useRef<FlatList>(null);
    const inputRef = useRef<TextInput>(null);
    const chatId = chatService.getChatId(currentUser?.uid || '', otherUserId);

    useEffect(() => {
        if (currentUser) {
            messagingService.setActiveConversation(otherUserId);
            chatService.trackActiveChat(currentUser.uid, chatId);
            const unsubscribe = chatService.subscribeToDirectMessages(chatId, (data) => {
                setMessages(data);
                chatService.markDirectChatAsRead(currentUser.uid, otherUserId);
            });
            return () => {
                unsubscribe();
                chatService.untrackActiveChat(currentUser.uid);
                messagingService.setActiveConversation(null);
            };
        }
    }, [currentUser, chatId, otherUserId]);

    const handleSend = async () => {
        if (!message.trim() || !currentUser) return;

        const originalMessage = message;
        setMessage(''); // Optimistic clear

        try {
            if (editingMessage) {
                await chatService.editDirectMessage(chatId, editingMessage.id, originalMessage.trim(), currentUser.uid, otherUserId);
                setEditingMessage(null);
            } else {
                await chatService.sendDirectMessage(
                    currentUser.uid,
                    otherUserId,
                    originalMessage.trim(),
                    currentUser.displayName || 'User',
                    otherUserName
                );
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to send message');
            setMessage(originalMessage); // Revert
        }
    };

    const handleMediaSend = async (mediaType: 'image' | 'video' | 'file') => {
        if (!currentUser) return;
        setUploading(true);
        try {
            let picked: any = null;
            if (mediaType === 'image') picked = await mediaService.pickImage();
            else if (mediaType === 'video') picked = await mediaService.pickVideo();
            else if (mediaType === 'file') picked = await mediaService.pickDocument();

            if (!picked) return; // user cancelled

            const url = await mediaService.uploadFile(picked.uri, picked.fileName, picked.type, picked.resourceType);
            
            await chatService.sendDirectMessage(
                currentUser.uid,
                otherUserId,
                picked.resourceType === 'raw' ? picked.fileName : '',
                currentUser.displayName || 'User',
                otherUserName,
                url,
                picked.resourceType === 'raw' ? 'file' : (picked.resourceType as any)
            );
        } catch (error: any) {
            Alert.alert('Upload Error', error.message || 'Failed to send media');
        } finally {
            setUploading(false);
        }
    };

    const showMediaOptions = () => {
        Alert.alert(
            'Send Media',
            'Select the type of media you want to send',
            [
                { text: 'Image', onPress: () => handleMediaSend('image') },
                { text: 'Video', onPress: () => handleMediaSend('video') },
                { text: 'Document', onPress: () => handleMediaSend('file') },
                { text: 'Cancel', style: 'cancel' }
            ]
        );
    };

    // All mutable gesture tracking state lives in a ref to avoid stale closures inside PanResponder
    const gestureRef = useRef({
        isLocked: false,
        isCancelled: false,
        isRecording: false,
        isRecorderReady: false, // true only AFTER startRecorder() resolves — prevents cancel race condition
    });

    // Keep gestureRef synced with React state on every render
    gestureRef.current.isLocked = isLocked;
    gestureRef.current.isCancelled = isCancelled;
    gestureRef.current.isRecording = isRecording;

    // Func refs so PanResponder can always call the latest version
    const cancelRef = useRef<() => void>(() => {});
    const stopRef = useRef<() => void>(() => {});

    const handleRecordStart = async () => {
        const hasPermission = await mediaService.requestAudioPermission();
        if (!hasPermission) return;

        // Reset all gesture tracking
        gestureRef.current.isLocked = false;
        gestureRef.current.isCancelled = false;

        setIsCancelled(false);
        setIsLocked(false);
        setIsPaused(false);
        setShowPreview(false);
        setPreviewUri(null);
        cancelAnim.setValue(0);
        lockAnim.setValue(0);

        gestureRef.current.isRecording = true;
        gestureRef.current.isRecorderReady = false;
        try {
            await startRecorder();
            // Only mark ready if not already cancelled during startup
            if (!gestureRef.current.isCancelled) {
                gestureRef.current.isRecorderReady = true;
            } else {
                // Was cancelled before recorder even started — stop it immediately
                try { await stopRecorder(); } catch { /* ignore */ }
                gestureRef.current.isRecording = false;
            }
        } catch (err) {
            gestureRef.current.isRecording = false;
            gestureRef.current.isRecorderReady = false;
            console.error('Failed to start recording', err);
        }
    };

    const handleRecordCancel = async () => {
        if (gestureRef.current.isCancelled) return;
        gestureRef.current.isCancelled = true;
        gestureRef.current.isRecording = false;
        // Only call stopRecorder if the recorder has actually started
        if (!gestureRef.current.isRecorderReady) return;
        gestureRef.current.isRecorderReady = false;
        try {
            await stopRecorder();
            setIsCancelled(true);
            setIsLocked(false);
        } catch (err) {
            console.error('Failed to cancel recording', err);
        }
    };
    
    // Update func refs so PanResponder closures always call the latest version
    cancelRef.current = handleRecordCancel;
    
    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: () => true,
            onPanResponderGrant: () => {
                console.log('[VoiceRecord] Gesture Grant: starting...');
                handleRecordStart();
            },
            onPanResponderMove: (_, gs) => {
                if (gestureRef.current.isLocked || gestureRef.current.isCancelled) return;

                // Drag Up to Lock — only trigger once
                if (gs.dy < -60) {
                    if (!gestureRef.current.isLocked) {
                        gestureRef.current.isLocked = true;
                        setIsLocked(true);
                        Animated.spring(lockAnim, { toValue: 1, useNativeDriver: true }).start();
                    }
                    return;
                }

                // Slide Left to Cancel — only trigger once
                if (gs.dx < -80) {
                    cancelRef.current();
                    return;
                }

                // Animate the "slide to cancel" label following the finger
                cancelAnim.setValue(Math.min(0, gs.dx));
            },
            onPanResponderRelease: () => {
                if (gestureRef.current.isLocked || gestureRef.current.isCancelled) return;
                stopRef.current();
            },
            onPanResponderTerminate: () => {
                if (gestureRef.current.isLocked || gestureRef.current.isCancelled) return;
                stopRef.current();
            },
        })
    ).current;


    const togglePauseResume = async () => {
        try {
            if (isPaused) {
                await resumeRecorder();
                setIsPaused(false);
            } else {
                await pauseRecorder();
                setIsPaused(true);
            }
        } catch (err) {
            console.error('Failed to toggle pause/resume', err);
        }
    };

    const handleStopToPreview = async () => {
        try {
            const result = await stopRecorder();
            if (result) {
                setPreviewUri(result);
                setShowPreview(true);
            }
        } catch (err) {
            console.error('Failed to stop to preview', err);
        }
    };

    const handleDeletePreview = () => {
        setShowPreview(false);
        setPreviewUri(null);
        setIsLocked(false);
    };

    const handleSendVoiceNote = async (uri: string) => {
        try {
            console.log('[VoiceRecord] Sending voice note:', uri);
            setUploading(true);
            const extension = uri.split('.').pop() || 'mp4';
            const fileName = `voice_${Date.now()}.${extension}`;
            
            const url = await mediaService.uploadFile(uri, fileName, 'audio/mpeg', 'video');
            await chatService.sendDirectMessage(
                currentUser!.uid,
                otherUserId,
                '',
                currentUser!.displayName || 'User',
                otherUserName,
                url,
                'voice'
            );
            
            // Clean up
            setShowPreview(false);
            setPreviewUri(null);
            setIsLocked(false);
        } catch (err) {
            console.error('Failed to upload/send voice note', err);
            Alert.alert('Error', 'Failed to send voice note');
        } finally {
            setUploading(false);
        }
    };

    const handleRecordStop = async () => {
        if (!gestureRef.current.isRecording || !gestureRef.current.isRecorderReady) return;
        gestureRef.current.isRecording = false;
        gestureRef.current.isRecorderReady = false;
        try {
            const result = await stopRecorder();
            if (!result || gestureRef.current.isCancelled) return;
            handleSendVoiceNote(result);
        } catch (err) {
            console.error('Failed to stop recording', err);
        }
    };

    // Keep stopRef up-to-date every render so PanResponder always calls the latest
    stopRef.current = handleRecordStop;

    const handleLongPress = (item: any) => {
        if (item.senderId !== currentUser?.uid) return;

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
                { text: 'Delete', onPress: () => chatService.deleteDirectMessage(chatId, item.id, currentUser.uid, otherUserId), style: 'destructive' }
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <BackButton />

            {/* Header */}
            <View style={styles.header}>
                <PageTitle style={styles.titleOverride}>{otherUserName || 'User'}</PageTitle>
            </View>

            {/* Chat List */}
            <FlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <ChatBubble
                        message={item.text || ''}
                        isUser={item.senderId === currentUser?.uid}
                        timestamp={item.timestamp ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        edited={item.edited}
                        onLongPress={() => handleLongPress(item)}
                        imageUrl={item.imageUrl}
                        messageType={item.type || 'text'}
                        fileName={item.type === 'file' ? item.text : undefined}
                        rawTimestamp={item.timestamp}
                        sharedPostData={item.sharedPostData}
                    />
                )}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
                ListEmptyComponent={
                    <View style={{ alignItems: 'center', marginTop: verticalScale(20) }}>
                        <Text style={{ color: Colors.gray }}>No messages yet. Say hi!</Text>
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
                
                {showPreview ? (
                    <View style={styles.recordPreviewBar}>
                        <TouchableOpacity onPress={handleDeletePreview} style={styles.trashCircle}>
                            <Icon name="trash-outline" size={24} color={Colors.gray} />
                        </TouchableOpacity>
                        <View style={styles.previewControls}>
                            <TouchableOpacity onPress={async () => {
                                if (isPlayingPreview) {
                                    await pausePreview();
                                    setIsPlayingPreview(false);
                                } else if (playbackPos > 0) {
                                    await resumePreview();
                                    setIsPlayingPreview(true);
                                } else {
                                    await startPreview(previewUri!);
                                    setIsPlayingPreview(true);
                                }
                            }}>
                                <Icon name={isPlayingPreview ? "pause" : "play"} size={30} color="#FF4D4D" />
                            </TouchableOpacity>
                            <View style={styles.waveformPlaceholder}>
                                <View style={[styles.progressLine, { width: `${previewProgress * 100}%` }]} />
                            </View>
                            <TouchableOpacity onPress={() => setShowRemaining(!showRemaining)}>
                                <Text style={styles.timerText}>{displayTime}</Text>
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity 
                            onPress={() => handleSendVoiceNote(previewUri!)} 
                            style={[styles.sendButton, { backgroundColor: '#26D46C' }]}
                            disabled={uploading}
                        >
                            {uploading ? <ActivityIndicator size="small" color="#FFF" /> : <Icon name="paper-plane" size={20} color="#FFF" />}
                        </TouchableOpacity>
                    </View>
                ) : isRecording ? (
                    <View style={styles.recordActiveBar}>
                        {!isLocked && (
                            <Animated.View style={[styles.cancelInstruction, { transform: [{ translateX: cancelAnim }] }]}>
                                <Icon name="chevron-back" size={16} color={Colors.gray} />
                                <Text style={styles.instructionText}>Slide to cancel</Text>
                            </Animated.View>
                        )}
                        
                        <View style={styles.recordInfo}>
                            <View style={styles.recordDot} />
                            <Text style={[styles.timerText, { color: '#FF4D4D' }]}>{recordTime}</Text>
                        </View>

                        {isLocked ? (
                            <View style={styles.lockedControls}>
                                <TouchableOpacity onPress={handleRecordCancel}>
                                    <Icon name="trash-outline" size={24} color={Colors.gray} />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={togglePauseResume} style={styles.pauseCircle}>
                                    <Icon name={isPaused ? "mic" : "pause"} size={26} color="#FF4D4D" />
                                </TouchableOpacity>
                                <TouchableOpacity onPress={handleStopToPreview} style={[styles.sendButton, { backgroundColor: '#26D46C' }]}>
                                    <Icon name="stop" size={22} color="#FFF" />
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <Animated.View style={[styles.lockInstruction, { opacity: lockAnim }]}>
                                <Icon name="lock-closed" size={16} color={Colors.gray} />
                            </Animated.View>
                        )}
                    </View>
                ) : null}

                <View style={[styles.inputArea, (isRecording || showPreview) && { height: 0, opacity: 0, overflow: 'hidden' }]}>
                    <View style={styles.inputContainer}>
                        <TouchableOpacity
                            style={styles.attachButton}
                            onPress={showMediaOptions}
                            disabled={uploading}
                        >
                            {uploading
                                ? <ActivityIndicator size="small" color={Colors.primary} />
                                : <Icon name="add-circle-outline" size={scale(24)} color="rgba(0,0,0,0.4)" />}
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
                    {message.trim().length > 0 || editingMessage ? (
                        <TouchableOpacity
                            style={[
                                styles.sendButton, 
                                editingMessage && { backgroundColor: '#7B61FF' }
                            ]}
                            activeOpacity={0.8}
                            onPress={handleSend}
                        >
                            <Icon 
                                name={editingMessage ? "checkmark" : "paper-plane"} 
                                size={scale(20)} 
                                color="#FFFFFF" 
                            />
                        </TouchableOpacity>
                    ) : (
                        <Animated.View
                            style={[
                                styles.sendButton, 
                                isRecording && !isLocked && { backgroundColor: '#FF4D4D', transform: [{ scale: 1.3 }] }
                            ]}
                            {...panResponder.panHandlers}
                        >
                            <Icon 
                                name={isRecording ? "mic" : "mic-outline"} 
                                size={scale(20)} 
                                color="#FFFFFF" 
                            />
                        </Animated.View>
                    )}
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
    recordDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#FF4D4D',
        marginRight: 8,
    },
    recordActiveBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: scale(20),
        paddingVertical: verticalScale(12),
        backgroundColor: '#FFF',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        borderTopColor: '#EEE',
    },
    recordInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    cancelInstruction: {
        flexDirection: 'row',
        alignItems: 'center',
        position: 'absolute',
        right: scale(80),
    },
    lockInstruction: {
        position: 'absolute',
        top: -verticalScale(60),
        right: scale(20),
        backgroundColor: '#FFF',
        padding: 8,
        borderRadius: 20,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    instructionText: {
        fontSize: scale(14),
        color: Colors.gray,
        marginLeft: 4,
    },
    lockedControls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        flex: 1,
    },
    pauseCircle: {
        padding: 10,
    },
    recordPreviewBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: scale(20),
        paddingVertical: verticalScale(10),
        backgroundColor: '#FFF',
        borderTopWidth: 1,
        borderTopColor: '#EEE',
    },
    trashCircle: {
        marginRight: 10,
    },
    previewControls: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 25,
        paddingHorizontal: 15,
        paddingVertical: 5,
        marginRight: 10,
    },
    waveformPlaceholder: {
        flex: 1,
        height: 4,
        backgroundColor: '#DDD',
        marginHorizontal: 10,
        borderRadius: 2,
        overflow: 'hidden',
    },
    progressLine: {
        height: '100%',
        backgroundColor: '#FF4D4D',
    },
    timerText: {
        fontSize: scale(14),
        fontWeight: '600',
        color: '#333',
        minWidth: scale(40),
    },
});
