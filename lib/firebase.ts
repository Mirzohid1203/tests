import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Check if variables are still placeholders
const isConfigured = firebaseConfig.apiKey && firebaseConfig.apiKey !== "your_api_key";

if (!isConfigured && typeof window !== 'undefined') {
  console.warn("⚠️ Firebase is not configured! Please update your .env.local file with real API keys.");
}

// Initialize Firebase only if keys are present (avoids crash on invalid placeholder keys)
const app = getApps().length > 0
  ? getApp()
  : (isConfigured ? initializeApp(firebaseConfig) : null);

export const auth = app ? getAuth(app) : null as any;
export const db = app ? getFirestore(app) : null as any;

// Initialize Analytics only if app exists and in browser
export const analytics = (typeof window !== "undefined" && app)
  ? isSupported().then(yes => yes ? getAnalytics(app) : null)
  : null;
