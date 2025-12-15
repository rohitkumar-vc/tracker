import { createContext, useContext, useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { format } from "date-fns";
import { auth, db } from "../firebase";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userDoc, setUserDoc] = useState(null);
  const [userLoading, setUserLoading] = useState(true);

  useEffect(() => {
    const ensureUserDocument = async (uid) => {
      const today = format(new Date(), "yyyy-MM-dd");
      const fallbackDoc = {
        stats: {
          level: 1,
          xp: 0,
          hp: 50,
          maxHp: 50,
          gold: 0
        },
        lastLoginDate: today,
        settings: {
          theme: "light",
          difficultyMultiplier: 1
        }
      };

      try {
        const userRef = doc(db, "users", uid);
        const snapshot = await getDoc(userRef);

        if (!snapshot.exists()) {
          const defaultDoc = {
            ...fallbackDoc,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          };

          await setDoc(userRef, defaultDoc);
          setUserDoc(defaultDoc);
          return;
        }

        const data = snapshot.data();
        const merged = {
          ...data,
          stats: {
            ...fallbackDoc.stats,
            ...(data.stats || {})
          },
          settings: {
            ...fallbackDoc.settings,
            ...(data.settings || {})
          },
          lastLoginDate: data.lastLoginDate || today
        };

        if (!data.stats || !data.settings || !data.lastLoginDate) {
          await setDoc(
            userRef,
            {
              ...merged,
              updatedAt: serverTimestamp()
            },
            { merge: true }
          );
        }

        setUserDoc(merged);
      } catch (error) {
        // If Firestore rules block access, fall back to local-only defaults
        console.error("Failed to load user document", error);
        setUserDoc(fallbackDoc);
      }
    };

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        // Create a local guest user ID so the app works without
        // configuring Firebase anonymous auth.
        const storageKey = "lifequest_guest_uid";
        let uid = null;

        try {
          uid = window.localStorage.getItem(storageKey);
        } catch {
          uid = null;
        }

        if (!uid) {
          uid = `guest-${Math.random().toString(36).slice(2, 11)}`;
          try {
            window.localStorage.setItem(storageKey, uid);
          } catch {
            // ignore storage errors, still use in-memory id
          }
        }

        const guestUser = { uid, isAnonymous: true };
        setUser(guestUser);
        await ensureUserDocument(uid);
        setUserLoading(false);
        return;
      }

      setUser(firebaseUser);
      await ensureUserDocument(firebaseUser.uid);
      setUserLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logout = () => signOut(auth);

  const value = {
    user,
    userDoc,
    userLoading,
    setUserDoc,
    loginWithGoogle,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
