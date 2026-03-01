import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBnAYh4MrqwN2TOB7pdLIYRVQoXWc2ab8E",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "suvidha-kiosk-app.firebaseapp.com",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "suvidha-kiosk-app",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "suvidha-kiosk-app.firebasestorage.app",
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1033265879285",
    appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1033265879285:web:5e477af59718ddb3ffcdbc",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;
