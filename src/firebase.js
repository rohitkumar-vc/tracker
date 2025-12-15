import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyB-ox53UO2AKvdSREMsWy5pybs3FyjN5A0",
  authDomain: "tracker-a2765.firebaseapp.com",
  projectId: "tracker-a2765",
  storageBucket: "tracker-a2765.firebasestorage.app",
  messagingSenderId: "759304011772",
  appId: "1:759304011772:web:967c6ee12b96838dadfc79",
  measurementId: "G-PXK5EN942X"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
