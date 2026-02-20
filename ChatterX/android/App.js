// Android App Main Component - React Native
import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TextInput,
    TouchableOpacity,
    SafeAreaView,
    StatusBar,
    Image,
    Alert,
    Keyboard,
    ActivityIndicator,
    Dimensions,
} from 'react-native';
import firebase from '@react-native-firebase/app';
import database from '@react-native-firebase/database';
import storage from '@react-native-firebase/storage';
import messaging from '@react-native-firebase/messaging';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import DocumentPicker from 'react-native-document-picker';

const { width, height } = Dimensions.get('window');

const firebaseConfig = {
    apiKey: 'AIzaSyB-92RUPXgI2OWlXsSJT_HYgFk6Zz5uUPA',
    authDomain: 'canvas-3baf6.firebaseapp.com',
    databaseURL: 'https://canvas-3baf6-default-rtdb.firebaseio.com',
    projectId: 'canvas-3baf6',
    storageBucket: 'canvas-3baf6.firebasestorage.app',
    messagingSenderId: '339628289852',
    appId: '1:339628289852:web:10e7a381cec59b2f333839',
};

// Initialize Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const db = database();
const storageRef = storage();

export default function ChatterXApp() {
    const [messages, setMessages] = useState([]);
    const [roomId, setRoomId] = useState(null);
    const [userId, setUserId] = useState(null);
    const [userName, setUserName] = useState('');
    const [userEmoji, setUserEmoji] = useState('😊');
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [onlineUsers, setOnlineUsers] = useState(0);
    const [isConnected, setIsConnected] = useState(false);
    const flatListRef = useRef(null);

    const emojis = ['😊', '🚀', '🔥', '💎', '⚡', '🌟', '🎯', '💪', '🎨', '🌈'];

    useEffect(() => {
        initializeApp();
        setupNotifications();
        return cleanup;
    }, []);

    useEffect(() => {
        if (roomId && userId) {
            setupChatListeners();
        }
    }, [roomId, userId]);

    const initializeApp = async () => {
        try {
            // Get or create user
            const uid = Math.random().toString(36).slice(2, 10);
            setUserId(uid);

            // Generate random room or use existing
            const room = Math.random().toString(36).slice(2, 8);
            setRoomId(room);

            // Select random emoji
            const emoji = emojis[Math.floor(Math.random() * emojis.length)];
            setUserEmoji(emoji);

            setUserName('User_' + uid.slice(0, 6));
            setIsLoading(false);
        } catch (error) {
            Alert.alert('Error', 'Failed to initialize app');
            console.error(error);
        }
    };

    const setupChatListeners = () => {
        const msgsRef = db.ref(`rooms/${roomId}/msgs`);
        const presRef = db.ref(`rooms/${roomId}/pres`);
        const connRef = db.ref('.info/connected');

        // Connection status
        connRef.on('value', (snap) => {
            setIsConnected(snap.val() === true);
            if (snap.val()) {
                updatePresence();
            }
        });

        // Messages
        msgsRef.orderByChild('ts').limitToLast(50).on('child_added', (snap) => {
            setMessages((prev) => {
                const exists = prev.some((msg) => msg.id === snap.key);
                if (!exists) {
                    return [...prev, { ...snap.val(), id: snap.key }].sort(
                        (a, b) => a.ts - b.ts
                    );
                }
                return prev;
            });

            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        });

        // Online users
        presRef.on('value', (snap) => {
            const users = snap.val() || {};
            const count = Object.values(users).length;
            setOnlineUsers(Math.max(1, count));
        });
    };

    const updatePresence = () => {
        const presRef = db.ref(`rooms/${roomId}/pres/${userId}`);
        presRef.onDisconnect().remove();
        presRef.set({
            name: userName,
            emoji: userEmoji,
            state: 'active',
            ts: database.ServerValue.TIMESTAMP,
        });
    };

    const setupNotifications = async () => {
        try {
            const hasPermission = await messaging().hasPermission();
            if (hasPermission === messaging.AuthorizationStatus.AUTHORIZED) {
                const token = await messaging().getToken();
                console.log('FCM Token:', token);
            } else {
                await messaging().requestPermission();
            }
        } catch (error) {
            console.log('Notification setup error:', error);
        }
    };

    const sendMessage = async () => {
        if (!inputText.trim()) return;

        try {
            const newMsgRef = db.ref(`rooms/${roomId}/msgs`).push();
            await newMsgRef.set({
                uid: userId,
                name: userName,
                emoji: userEmoji,
                text: inputText,
                ts: database.ServerValue.TIMESTAMP,
                type: 'text',
            });

            setInputText('');
            Keyboard.dismiss();
        } catch (error) {
            Alert.alert('Error', 'Failed to send message');
            console.error(error);
        }
    };

    const pickImage = async () => {
        try {
            launchImageLibrary({ mediaType: 'photo' }, async (response) => {
                if (response.assets && response.assets.length > 0) {
                    await uploadMedia(response.assets[0], 'image');
                }
            });
        } catch (error) {
            console.error(error);
        }
    };

    const takePhoto = async () => {
        try {
            launchCamera({ mediaType: 'photo', cameraType: 'back' }, async (response) => {
                if (response.assets && response.assets.length > 0) {
                    await uploadMedia(response.assets[0], 'image');
                }
            });
        } catch (error) {
            console.error(error);
        }
    };

    const pickFile = async () => {
        try {
            const result = await DocumentPicker.pick({ type: [DocumentPicker.types.allFiles] });
            await uploadMedia(result, 'file');
        } catch (error) {
            if (!DocumentPicker.isCancel(error)) {
                console.error(error);
            }
        }
    };

    const uploadMedia = async (file, mediaType) => {
        try {
            const filename = `${Date.now()}_${file.name || 'file'}`;
            const uploadRef = storageRef.ref(`rooms/${roomId}/${filename}`);

            const task = uploadRef.putFile(file.uri);

            task.on('state_changed', (snapshot) => {
                const progress =
                    (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                console.log('Upload progress:', progress);
            });

            await task;
            const url = await uploadRef.getDownloadURL();

            // Save message with media
            const newMsgRef = db.ref(`rooms/${roomId}/msgs`).push();
            await newMsgRef.set({
                uid: userId,
                name: userName,
                emoji: userEmoji,
                text: file.name || 'Shared Media',
                mediaUrl: url,
                mediaType: mediaType,
                ts: database.ServerValue.TIMESTAMP,
                type: 'media',
            });

            Alert.alert('Success', 'Media uploaded');
        } catch (error) {
            Alert.alert('Error', 'Failed to upload media');
            console.error(error);
        }
    };

    const cleanup = () => {
        if (roomId && userId) {
            db.ref(`rooms/${roomId}/pres/${userId}`).remove();
        }
    };

    if (isLoading) {
        return (
            <SafeAreaView style={styles.container}>
                <ActivityIndicator size="large" color="#06b6d4" />
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#0f172a" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerLeft}>
                    <Text style={styles.emoji}>💬</Text>
                    <View>
                        <Text style={styles.roomName}>{roomId.toUpperCase()}</Text>
                        <Text style={styles.onlineStatus}>
                            🟢 {onlineUsers} Online
                        </Text>
                    </View>
                </View>
                <TouchableOpacity
                    onPress={() =>
                        Alert.alert('Info', `Room: ${roomId}\nUser: ${userEmoji} ${userName}`)
                    }
                >
                    <Text style={styles.infoBtn}>ℹ️</Text>
                </TouchableOpacity>
            </View>

            {/* Messages */}
            <FlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View
                        style={[
                            styles.messageRow,
                            item.uid === userId ? styles.messageRowMe : styles.messageRowOther,
                        ]}
                    >
                        <View
                            style={[
                                styles.messageBubble,
                                item.uid === userId
                                    ? styles.bubbleMe
                                    : styles.bubbleOther,
                            ]}
                        >
                            {item.uid !== userId && (
                                <Text style={styles.senderName}>
                                    {item.emoji} {item.name}
                                </Text>
                            )}

                            {item.type === 'media' && item.mediaType === 'image' ? (
                                <Image
                                    source={{ uri: item.mediaUrl }}
                                    style={styles.mediaImage}
                                />
                            ) : (
                                <Text style={styles.messageText}>{item.text}</Text>
                            )}

                            <Text style={styles.timestamp}>
                                {new Date(item.ts).toLocaleTimeString()}
                            </Text>
                        </View>
                    </View>
                )}
                onEndReachedThreshold={0.3}
            />

            {/* Input */}
            <View style={styles.inputContainer}>
                <TouchableOpacity style={styles.actionBtn} onPress={pickImage}>
                    <Text style={styles.actionBtnText}>🖼️</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionBtn} onPress={takePhoto}>
                    <Text style={styles.actionBtnText}>📷</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.actionBtn} onPress={pickFile}>
                    <Text style={styles.actionBtnText}>📎</Text>
                </TouchableOpacity>

                <TextInput
                    style={styles.input}
                    placeholder="Type message..."
                    placeholderTextColor="#cbd5e1"
                    value={inputText}
                    onChangeText={setInputText}
                    multiline
                />

                <TouchableOpacity
                    style={styles.sendBtn}
                    onPress={sendMessage}
                    disabled={!inputText.trim()}
                >
                    <Text style={styles.sendBtnText}>✈️</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f172a',
    },
    header: {
        backgroundColor: '#1e293b',
        borderBottomWidth: 1,
        borderBottomColor: '#334155',
        padding: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    emoji: {
        fontSize: 32,
    },
    roomName: {
        color: '#f1f5f9',
        fontWeight: '600',
        fontSize: 14,
    },
    onlineStatus: {
        color: '#cbd5e1',
        fontSize: 12,
    },
    infoBtn: {
        fontSize: 20,
        paddingHorizontal: 10,
    },
    messageRow: {
        flexDirection: 'row',
        marginVertical: 8,
        paddingHorizontal: 12,
    },
    messageRowMe: {
        justifyContent: 'flex-end',
    },
    messageRowOther: {
        justifyContent: 'flex-start',
    },
    messageBubble: {
        padding: 10,
        borderRadius: 12,
        maxWidth: '75%',
    },
    bubbleMe: {
        backgroundColor: '#06b6d4',
    },
    bubbleOther: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    senderName: {
        fontSize: 12,
        color: '#06b6d4',
        fontWeight: '600',
        marginBottom: 4,
    },
    messageText: {
        color: '#f1f5f9',
        fontSize: 14,
    },
    mediaImage: {
        width: 200,
        height: 200,
        borderRadius: 8,
        marginBottom: 4,
    },
    timestamp: {
        fontSize: 11,
        color: 'rgba(255, 255, 255, 0.6)',
        marginTop: 4,
    },
    inputContainer: {
        flexDirection: 'row',
        backgroundColor: '#1e293b',
        borderTopWidth: 1,
        borderTopColor: '#334155',
        padding: 10,
        gap: 8,
        alignItems: 'flex-end',
    },
    actionBtn: {
        width: 36,
        height: 36,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionBtnText: {
        fontSize: 18,
    },
    input: {
        flex: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        borderWidth: 1,
        borderColor: '#334155',
        borderRadius: 8,
        color: '#f1f5f9',
        paddingHorizontal: 10,
        paddingVertical: 8,
        maxHeight: 100,
    },
    sendBtn: {
        width: 36,
        height: 36,
        backgroundColor: '#06b6d4',
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendBtnText: {
        fontSize: 18,
    },
});
