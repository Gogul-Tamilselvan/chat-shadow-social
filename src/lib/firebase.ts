
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { getDatabase } from "firebase/database";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDxwq8egjCfV61KW6SRR0MqmR_AZ05nYDY",
  authDomain: "chatting-ap-ca044.firebaseapp.com",
  databaseURL: "https://chatting-ap-ca044-default-rtdb.firebaseio.com",
  projectId: "chatting-ap-ca044",
  storageBucket: "chatting-ap-ca044.firebasestorage.app",
  messagingSenderId: "449176777801",
  appId: "1:449176777801:web:cc804c82a6388abe14fb98",
  measurementId: "G-4Z64KPSS8X"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getDatabase(app); // Realtime Database for messages
export const storage = getStorage(app);
export const firestore = getFirestore(app); // Firestore for user info, rooms, friend requests
export { signInWithPopup };

export default app;
