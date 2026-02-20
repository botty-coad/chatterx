// Firebase Cloud Functions
const functions = require('firebase-functions');
const admin = require('firebase-admin');
const cors = require('cors')({ origin: true });

admin.initializeApp();

// ===== MESSAGE SENDING WITH VALIDATION =====
exports.sendMessage = functions.https.onCall(async (data, context) => {
    try {
        const { roomId, message } = data;

        if (!roomId || !message) {
            throw new functions.https.HttpsError('invalid-argument', 'Missing required fields');
        }

        const db = admin.database();
        const msgRef = db.ref(`rooms/${roomId}/msgs`).push();

        await msgRef.set({
            ...message,
            ts: admin.database.ServerValue.TIMESTAMP,
            validated: true
        });

        return { success: true, messageId: msgRef.key };
    } catch (error) {
        console.error('Error sending message:', error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});

// ===== DELETE MESSAGE FOR EVERYONE =====
exports.deleteMessageEveryone = functions.https.onCall(async (data, context) => {
    try {
        const { roomId, messageId, userId } = data;

        const db = admin.database();
        const msgRef = db.ref(`rooms/${roomId}/msgs/${messageId}`);
        const snapshot = await msgRef.once('value');
        const message = snapshot.val();

        // Only allow deletion by message sender
        if (message.uid !== userId) {
            throw new functions.https.HttpsError('permission-denied', 'Not authorized to delete');
        }

        await msgRef.update({
            deletedForEveryone: true,
            text: '',
            deletedAt: admin.database.ServerValue.TIMESTAMP
        });

        return { success: true };
    } catch (error) {
        console.error('Error deleting message:', error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});

// ===== SEND PUSH NOTIFICATION =====
exports.sendNotification = functions.https.onCall(async (data, context) => {
    try {
        const { userId, title, body, data: notifData } = data;

        const userRef = admin.database().ref(`users/${userId}`);
        const userSnapshot = await userRef.once('value');
        const user = userSnapshot.val();

        if (!user || !user.fcmToken) {
            throw new functions.https.HttpsError('not-found', 'User FCM token not found');
        }

        const message = {
            notification: {
                title: title,
                body: body
            },
            data: notifData || {},
            webpush: {
                fcmOptions: {
                    link: notifData?.roomId ? `/#${notifData.roomId}` : '/'
                }
            }
        };

        await admin.messaging().send({
            ...message,
            token: user.fcmToken
        });

        return { success: true };
    } catch (error) {
        console.error('Error sending notification:', error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});

// ===== CLEANUP INACTIVE ROOMS =====
exports.cleanupInactiveRooms = functions.pubsub.schedule('every 24 hours').onRun(async (context) => {
    try {
        const db = admin.database();
        const roomsRef = db.ref('rooms');
        const snapshot = await roomsRef.once('value');
        const rooms = snapshot.val() || {};

        const now = Date.now();
        const INACTIVITY_THRESHOLD = 24 * 60 * 60 * 1000; // 24 hours

        for (const [roomId, roomData] of Object.entries(rooms)) {
            const lastUpdate = roomData.updated || roomData.created || 0;
            
            if (now - lastUpdate > INACTIVITY_THRESHOLD && roomId.length < 10) {
                // Delete old temporary rooms
                await db.ref(`rooms/${roomId}`).remove();
                console.log(`Deleted inactive room: ${roomId}`);
            }
        }

        return null;
    } catch (error) {
        console.error('Cleanup error:', error);
    }
});

// ===== UPDATE ROOM LAST ACTIVITY =====
exports.updateRoomActivity = functions.database
    .ref('rooms/{roomId}/msgs/{messageId}')
    .onCreate(async (snapshot, context) => {
        try {
            const { roomId } = context.params;
            const db = admin.database();

            await db.ref(`rooms/${roomId}`).update({
                updated: admin.database.ServerValue.TIMESTAMP
            });

            return null;
        } catch (error) {
            console.error('Error updating room activity:', error);
        }
    });

// ===== BULK MESSAGE UPLOAD =====
exports.bulkUploadMessages = functions.https.onCall(async (data, context) => {
    try {
        const { roomId, messages } = data;

        if (!roomId || !Array.isArray(messages)) {
            throw new functions.https.HttpsError('invalid-argument', 'Invalid data');
        }

        const db = admin.database();
        const updates = {};

        messages.forEach((msg) => {
            const msgRef = db.ref(`rooms/${roomId}/msgs`).push();
            updates[`rooms/${roomId}/msgs/${msgRef.key}`] = {
                ...msg,
                ts: admin.database.ServerValue.TIMESTAMP
            };
        });

        await db.ref().update(updates);

        return { success: true, count: messages.length };
    } catch (error) {
        console.error('Bulk upload error:', error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});

// ===== GET ROOM STATS =====
exports.getRoomStats = functions.https.onCall(async (data, context) => {
    try {
        const { roomId } = data;
        const db = admin.database();

        const msgsSnapshot = await db.ref(`rooms/${roomId}/msgs`).once('value');
        const presSnapshot = await db.ref(`rooms/${roomId}/pres`).once('value');

        const messages = msgsSnapshot.val() || {};
        const presence = presSnapshot.val() || {};

        return {
            messageCount: Object.keys(messages).length,
            userCount: Object.keys(presence).length,
            createdAt: (await db.ref(`rooms/${roomId}/created`).once('value')).val()
        };
    } catch (error) {
        console.error('Error getting room stats:', error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});

// ===== EXPORT ROOM CHAT HISTORY =====
exports.exportChatHistory = functions.https.onCall(async (data, context) => {
    try {
        const { roomId } = data;
        const db = admin.database();

        const snapshot = await db.ref(`rooms/${roomId}/msgs`).once('value');
        const messages = snapshot.val() || {};

        const exportData = {
            roomId,
            exportDate: new Date().toISOString(),
            messageCount: Object.keys(messages).length,
            messages: Object.entries(messages).map(([id, msg]) => ({
                id,
                ...msg,
                timestamp: new Date(msg.ts).toISOString()
            }))
        };

        return exportData;
    } catch (error) {
        console.error('Export error:', error);
        throw new functions.https.HttpsError('internal', error.message);
    }
});
