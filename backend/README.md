# TakeSio Notification Backend

This is a simple Node.js backend to send Firebase Push Notifications. It is designed to be hosted on **Vercel** for free.

## Deployment Steps

1. Install Vercel CLI: `npm i -g vercel`
2. Navigate to this folder: `cd backend`
3. Deploy: `vercel`
4. Go to your Vercel Dashboard and add the following **Environment Variables**:

| Variable                | Value                                                           |
| :---------------------- | :-------------------------------------------------------------- |
| `FIREBASE_PROJECT_ID`   | Your Firebase Project ID                                        |
| `FIREBASE_CLIENT_EMAIL` | The `client_email` from your Service Account JSON               |
| `FIREBASE_PRIVATE_KEY`  | The `private_key` from your Service Account JSON                |
| `FIREBASE_DATABASE_URL` | Your Realtime Database URL (e.g. `https://xxx.firebaseio.com/`) |

## How it works

- When a user logs into the app, it saves their FCM Token to `/users/{uid}/fcmTokens` in the database.
- When a message is sent, the app calls your Vercel URL `/api/notify`.
- This backend fetches the tokens for the target user and sends the notification via `firebase-admin`.
