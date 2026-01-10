import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyDhC132rNm93hbZrEPeyuhs1XTq80ARY9A",
  authDomain: "carebridge-ai-116b0.firebaseapp.com",
  projectId: "carebridge-ai-116b0",
  storageBucket: "carebridge-ai-116b0.firebasestorage.app",
  messagingSenderId: "942569457812",
  appId: "1:942569457812:web:2be1efc71e80ae90664c81"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
