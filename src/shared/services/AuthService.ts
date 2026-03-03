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

    async signInWithGoogle() {
        try {
            // Check if your device supports Google Play
            await GoogleSignin.hasPlayServices();
            // Get the users ID token
            const response = await GoogleSignin.signIn();
            const idToken = response.data?.idToken;

            if (!idToken) throw new Error('No ID Token found');
            // Create a Google credential with the token
            const googleCredential = auth.GoogleAuthProvider.credential(idToken);
            // Sign-in the user with the credential
            const userCredential = await auth().signInWithCredential(googleCredential);

            // After sign in, ensure the user exists in the database with a default role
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
            // After sign up, ensure the user exists in the database with a default role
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
            // Ensure public profile is synced even if user exists
            await database().ref(`/public_profiles/${user.uid}`).update({
                displayName: profileData.displayName,
                email: profileData.email,
                photoURL: profileData.photoURL,
            });
        }
    }

    /**
     * One-time migration tool to populate public_profiles
     */
    async syncExistingUsers() {
        const user = this.getCurrentUser();
        if (!user) {
            console.log('[Sync] No user logged in');
            return;
        }
        console.log('[Sync] Starting migration for user:', user.uid);

        try {
            const snapshot = await database().ref('/users').once('value');
            const users = snapshot.val() || {};
            console.log(`[Sync] Found ${Object.keys(users).length} users to sync`);
            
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
                console.log('[Sync] Public profiles updated successfully');
            } else {
                console.log('[Sync] No updates needed');
            }
        } catch (error: any) {
            console.error('[Sync] Migration Error:', error.message);
            if (error.message.includes('permission_denied')) {
                console.error('[Sync] Rule Violation: Ensure you are marked as admin in /users/UID/role and rules allow admin read.');
            }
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
            // Ignore error if not signed with Google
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
            }
            callback(user);
        });
    }
}

export const authService = new AuthService();
