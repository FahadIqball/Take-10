const admin = require('firebase-admin');

// Initialize Firebase Admin
if (!admin.apps.length) {
  try {
    const requiredEnv = [
      'FIREBASE_PROJECT_ID',
      'FIREBASE_CLIENT_EMAIL',
      'FIREBASE_PRIVATE_KEY',
      'FIREBASE_DATABASE_URL'
    ];
    
    const missing = requiredEnv.filter(k => !process.env[k]);
    if (missing.length > 0) {
      console.error('CRITICAL: Missing Environment Variables:', missing.join(', '));
    } else {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
        databaseURL: process.env.FIREBASE_DATABASE_URL
      });
      console.log('Firebase Admin initialized successfully');
    }
  } catch (error) {
    console.error('Firebase admin initialization error:', error.message);
  }
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).send('Method Not Allowed');
  }

  let { targetUserId, groupId, senderId, title, body, data } = req.body;

  if (targetUserId) {
    targetUserId = String(targetUserId).trim();
  }

  if (!targetUserId && !groupId) {
    return res.status(400).send('Missing targetUserId or groupId');
  }

  console.log(`[Notify] Targeting UID: [${targetUserId}] Path: /users/${targetUserId}/fcmTokens`);

  try {
    const db = admin.database();
    let allTokens = [];
    let tokenMapping = []; // Keep track of which token belongs to which userId+tokenKey for cleanup

    if (groupId) {
      // Group Notification
      const membersSnapshot = await db.ref(`/groups/${groupId}/members`).once('value');
      if (!membersSnapshot.exists()) {
        return res.status(404).send('Group not found');
      }

      const members = membersSnapshot.val();
      const uids = Object.keys(members).filter(uid => uid !== senderId);

      for (const uid of uids) {
        const userTokensSnapshot = await db.ref(`/users/${uid}/fcmTokens`).once('value');
        if (userTokensSnapshot.exists()) {
          const userTokens = userTokensSnapshot.val();
          Object.entries(userTokens).forEach(([tokenKey, tokenValue]) => {
            allTokens.push(tokenValue);
            tokenMapping.push({ uid, tokenKey });
          });
        }
      }
    } else {
      // Direct Notification (Single User)
      const tokensSnapshot = await db.ref(`/users/${targetUserId}/fcmTokens`).once('value');
      if (tokensSnapshot.exists()) {
        const tokensMap = tokensSnapshot.val();
        Object.entries(tokensMap).forEach(([tokenKey, tokenValue]) => {
          allTokens.push(tokenValue);
          tokenMapping.push({ uid: targetUserId, tokenKey });
        });
      }
    }

    if (allTokens.length === 0) {
      console.log('No tokens found for notification targets.');
      return res.status(200).json({ success: false, message: 'No tokens found' });
    }

    const message = {
      data: data || {},
      tokens: allTokens,
      android: {
        priority: 'high',
        ttl: 0, // 0 means deliver immediately
      },
      apns: {
        payload: {
          aps: {
            contentAvailable: true,
          },
        },
        headers: {
          'apns-priority': '10',
          'apns-push-type': 'background',
        },
      },
    };

    // For calls, we only send data so we can handle it in the background with CallKeep
    // For other notifications, we include the notification object to show system notification
    if (data?.type !== 'CALL_INVITE' && data?.type !== 'CALL_ACCEPT') {
      message.notification = {
        title: title || 'New Notification',
        body: body || '',
      };
    }

    const response = await admin.messaging().sendEachForMulticast(message);
    
    console.log('Multicast response:', JSON.stringify(response, null, 2));

    // Cleanup invalid tokens
    if (response.failureCount > 0) {
      const cleanupUpdates = {};
      response.responses.forEach((resp, idx) => {
        if (!resp.success) {
          const errorCode = resp.error.code;
          if (errorCode === 'messaging/invalid-registration-token' || 
              errorCode === 'messaging/registration-token-not-registered') {
            const info = tokenMapping[idx];
            cleanupUpdates[`/users/${info.uid}/fcmTokens/${info.tokenKey}`] = null;
          }
        }
      });

      if (Object.keys(cleanupUpdates).length > 0) {
        await db.ref().update(cleanupUpdates);
        console.log(`Cleaned up ${Object.keys(cleanupUpdates).length} invalid tokens.`);
      }
    }

    return res.status(200).json({ success: true, response, targetedTokens: allTokens });
  } catch (error) {
    console.error('Error sending notification:', error);
    return res.status(500).json({ error: error.message });
  }
};
