
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB3U9uyUseBmrXqmqh9VH8Sl13b9qKK0qQ",
  authDomain: "bookstore01-fc513.firebaseapp.com",
  projectId: "interior-web-2026",
  storageBucket: "interior-web-2026.firebasestorage.app",
  messagingSenderId: "240611557514",
  appId: "1:240611557514:web:e3ee6a7898c24572606d73",
  measurementId: "G-S68SWWB1S9"
};

// Initialize Firebase
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Connect specific services
const storage = getStorage(app);

// Analytics (only on client side)
let analytics;
if (typeof window !== "undefined") {
  isSupported().then((yes) => {
    if (yes) {
      analytics = getAnalytics(app);
    }
  });
}

export { app, storage, analytics };
