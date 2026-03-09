import auth from '@react-native-firebase/auth';
import database from '@react-native-firebase/database';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

export type UserRole = 'user' | 'admin';

class AuthService {
    constructor() {
        // Initial configuration for Google Sign-In
        GoogleSignin.configure({
            webClientId: '952012775106-2snuh5mji93gdluqi9b0s24ggfgebq25.apps.googleusercontent.com',
        });
    }

    async setupPresence(uid: string) {
        const statusRef = database().ref(`/users/${uid}/presence/status`);
        const lastSeenRef = database().ref(`/users/${uid}/presence/lastSeen`);

        database().ref('.info/connected').on('value', async (snapshot) => {
            if (snapshot.val() === false) return;

            // When user disconnects, set status to offline
            await statusRef.onDisconnect().set('offline');
            await lastSeenRef.onDisconnect().set(database.ServerValue.TIMESTAMP);

            // When user is connected, set status to online
            await statusRef.set('online');
            await lastSeenRef.set(database.ServerValue.TIMESTAMP);
        });
    }

    async signInWithGoogle() {
        try {
            await GoogleSignin.hasPlayServices();
            const response = await GoogleSignin.signIn();
            const idToken = response.data?.idToken;

            if (!idToken) throw new Error('No ID Token found');
            const googleCredential = auth.GoogleAuthProvider.credential(idToken);
            const userCredential = await auth().signInWithCredential(googleCredential);

            await this.ensureUserInDatabase(userCredential.user);
            return userCredential.user;
        } catch (error) {
            console.error('Google Sign-In Error:', error);
            throw error;
        }
    }

    async signInWithEmail(email: string, password: string) {
        try {
            const userCredential = await auth().signInWithEmailAndPassword(email, password);
            return userCredential.user;
        } catch (error) {
            console.error('Email Sign-In Error:', error);
            throw error;
        }
    }

    async signUpWithEmail(email: string, password: string, displayName?: string) {
        try {
            const userCredential = await auth().createUserWithEmailAndPassword(email, password);
            await this.ensureUserInDatabase(userCredential.user, displayName);
            return userCredential.user;
        } catch (error) {
            console.error('Email Sign-Up Error:', error);
            throw error;
        }
    }

    async ensureUserInDatabase(user: any, displayNameOverride?: string) {
        const userRef = database().ref(`/users/${user.uid}`);
        const snapshot = await userRef.once('value');

        const profileData = {
            displayName: displayNameOverride || user.displayName || 'User',
            email: user.email,
            photoURL: user.photoURL || '',
            role: 'user' as const,
        };

        if (!snapshot.exists()) {
            const updates: any = {};
            updates[`/users/${user.uid}`] = {
                ...profileData,
                createdAt: database.ServerValue.TIMESTAMP,
            };
            updates[`/public_profiles/${user.uid}`] = {
                displayName: profileData.displayName,
                email: profileData.email,
                photoURL: profileData.photoURL,
            };
            await database().ref().update(updates);
        } else {
            await database().ref(`/public_profiles/${user.uid}`).update({
                displayName: profileData.displayName,
                email: profileData.email,
                photoURL: profileData.photoURL,
            });
        }
    }

    async syncExistingUsers() {
        const user = this.getCurrentUser();
        if (!user) return;

        try {
            const snapshot = await database().ref('/users').once('value');
            const users = snapshot.val() || {};
            const updates: any = {};
            Object.entries(users).forEach(([uid, data]: [string, any]) => {
                let name = data.displayName || data.name || data.fullName;
                if (!name || name === 'User') {
                    name = data.email ? data.email.split('@')[0] : 'User';
                }
                updates[`/public_profiles/${uid}`] = {
                    displayName: name,
                    email: data.email || '',
                    photoURL: data.photoURL || '',
                };
            });
            if (Object.keys(updates).length > 0) {
                await database().ref().update(updates);
            }
        } catch (error: any) {
            console.error('[Sync] Migration Error:', error.message);
        }
    }

    async getUserRole(uid: string): Promise<UserRole> {
        const snapshot = await database().ref(`/users/${uid}/role`).once('value');
        return snapshot.val() || 'user';
    }

    async signOut() {
        try {
            const { messagingService } = require('./MessagingService');
            await messagingService.removeTokenFromDatabase();
            await GoogleSignin.signOut();
        } catch (e) {
        }
        await auth().signOut();
    }

    getCurrentUser() {
        return auth().currentUser;
    }

    onAuthStateChanged(callback: (user: any) => void) {
        return auth().onAuthStateChanged(async (user) => {
            if (user) {
                const { messagingService } = require('./MessagingService');
                const token = await require('@react-native-firebase/messaging').default().getToken();
                if (token) {
                    await messagingService.saveTokenToDatabase(token);
                }
                this.setupPresence(user.uid);
            }
            callback(user);
        });
    }
    async updateProfile(updates: { displayName?: string, photoURL?: string }) {
        const user = auth().currentUser;
        if (!user) throw new Error('User not logged in');
        await user.updateProfile(updates);
    }
}

export const authService = new AuthService();
