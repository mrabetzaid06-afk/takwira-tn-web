import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isFirebaseConfigured,
  OperationType,
} from '../firebase';
import { DEMO_OWNER_PROFILE, DEMO_PLAYER_PROFILE } from '../data/demoSeed';
import type { UserProfile, UserRole } from '../types';

const DEMO_SESSION_KEY = 'takwira_tn_demo_session_v1';

interface PendingSignupProfile {
  displayName?: string;
  role: UserRole;
  city?: string;
  phone?: string;
  favoritePosition?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  firebaseUser: FirebaseUser | null;
  authReady: boolean;
  isDemoMode: boolean;
  firebaseAvailable: boolean;
  authError: string | null;
  clearAuthError: () => void;
  loginWithGoogle: (pendingSignup?: PendingSignupProfile) => Promise<void>;
  loginDemo: (role: UserRole, customProfile?: Partial<UserProfile>) => void;
  switchDemoRole: (role: UserRole) => void;
  updateProfileData: (updates: Partial<Pick<UserProfile, 'displayName' | 'phone' | 'city' | 'favoritePosition' | 'role' | 'photoURL'>>) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredDemoSession(): UserProfile | null {
  try {
    const raw = localStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    if (parsed && parsed.uid && parsed.role) return parsed;
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeStoredDemoSession(profile: UserProfile | null): void {
  try {
    if (!profile) {
      localStorage.removeItem(DEMO_SESSION_KEY);
    } else {
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(profile));
    }
  } catch {
    // ignore storage errors
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<UserProfile | null>(() => readStoredDemoSession());
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => Boolean(readStoredDemoSession()));
  const [authReady, setAuthReady] = useState<boolean>(!isFirebaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);
  const [asyncError, setAsyncError] = useState<Error | null>(null);
  const pendingSignupRef = useRef<PendingSignupProfile | null>(null);

  useEffect(() => {
    const firebaseAuth = auth;
    const firestoreDb = db;
    if (!firebaseAuth || !firestoreDb) {
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (!fbUser) {
        const storedDemo = readStoredDemoSession();
        if (storedDemo) {
          setUser(storedDemo);
          setIsDemoMode(true);
        } else {
          setUser(null);
          setIsDemoMode(false);
        }
        setAuthReady(true);
        return;
      }

      // Real Firebase authenticated session
      writeStoredDemoSession(null);
      setIsDemoMode(false);
      const userDocPath = `users/${fbUser.uid}`;
      const userRef = doc(firestoreDb, 'users', fbUser.uid);

      try {
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data();
          setUser({
            uid: fbUser.uid,
            displayName: data.displayName || fbUser.displayName || 'Joueur Takwira',
            email: data.email || fbUser.email || '',
            phone: data.phone || '',
            photoURL: data.photoURL || fbUser.photoURL || '',
            role: (data.role === 'owner' ? 'owner' : 'player') as UserRole,
            city: data.city || 'Tunis',
            favoritePosition: data.favoritePosition || 'Milieu',
            createdAt: typeof data.createdAt?.toDate === 'function' ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
            updatedAt: typeof data.updatedAt?.toDate === 'function' ? data.updatedAt.toDate().toISOString() : new Date().toISOString(),
          });
        } else {
          const pending = pendingSignupRef.current;
          const rawName = (pending?.displayName?.trim() || fbUser.displayName || 'Joueur Takwira').trim();
          const safeDisplayName = (rawName.length >= 2 ? rawName : 'Joueur Takwira').slice(0, 80);
          const newProfile = {
            uid: fbUser.uid,
            displayName: safeDisplayName,
            email: (fbUser.email || '').slice(0, 160),
            phone: (pending?.phone?.trim() || '').slice(0, 24),
            photoURL: (fbUser.photoURL || '').slice(0, 500),
            role: (pending?.role || 'player') as UserRole,
            city: (pending?.city || 'Tunis').slice(0, 60),
            favoritePosition: (pending?.favoritePosition || 'Milieu').slice(0, 40),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, newProfile);
          setUser({
            uid: newProfile.uid,
            displayName: newProfile.displayName,
            email: newProfile.email,
            phone: newProfile.phone,
            photoURL: newProfile.photoURL,
            role: newProfile.role,
            city: newProfile.city,
            favoritePosition: newProfile.favoritePosition,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
          pendingSignupRef.current = null;
        }
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.GET, userDocPath);
        } catch (wrapped) {
          setAsyncError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
        }
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async (pendingSignup?: PendingSignupProfile) => {
    setAuthError(null);
    if (!auth) {
      setAuthError('Firebase Auth non configuré dans cet environnement. Utilisez le mode démonstration.');
      return;
    }
    if (pendingSignup) {
      pendingSignupRef.current = pendingSignup;
    }
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Erreur lors de la connexion Google.';
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Connexion annulée : la fenêtre Google a été fermée.');
      } else {
        setAuthError(`Impossible de se connecter avec Google : ${msg}`);
      }
    }
  };

  const loginDemo = (role: UserRole, customProfile?: Partial<UserProfile>) => {
    setAuthError(null);
    const base = role === 'owner' ? DEMO_OWNER_PROFILE : DEMO_PLAYER_PROFILE;
    const profile: UserProfile = {
      ...base,
      ...customProfile,
      role,
      updatedAt: new Date().toISOString(),
    };
    writeStoredDemoSession(profile);
    setUser(profile);
    setIsDemoMode(true);
    setAuthReady(true);
  };

  const switchDemoRole = (role: UserRole) => {
    if (!isDemoMode) return;
    loginDemo(role);
  };

  const updateProfileData = async (
    updates: Partial<
      Pick<UserProfile, 'displayName' | 'phone' | 'city' | 'favoritePosition' | 'role' | 'photoURL'>
    >
  ) => {
    if (!user) return;
    if (isDemoMode || !db || !firebaseUser) {
      const updated: UserProfile = {
        ...user,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      writeStoredDemoSession(updated);
      setUser(updated);
      return;
    }

    const userDocPath = `users/${user.uid}`;
    try {
      const cleanPayload: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      if (updates.displayName !== undefined) cleanPayload.displayName = updates.displayName.trim().slice(0, 80);
      if (updates.phone !== undefined) cleanPayload.phone = updates.phone.trim().slice(0, 24);
      if (updates.city !== undefined) cleanPayload.city = updates.city.trim().slice(0, 60);
      if (updates.favoritePosition !== undefined) cleanPayload.favoritePosition = updates.favoritePosition.trim().slice(0, 40);
      if (updates.role !== undefined) cleanPayload.role = updates.role;
      if (updates.photoURL !== undefined) cleanPayload.photoURL = updates.photoURL.trim().slice(0, 500);

      await updateDoc(doc(db, 'users', user.uid), cleanPayload);
      setUser((prev) => (prev ? { ...prev, ...updates, updatedAt: new Date().toISOString() } : prev));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userDocPath);
    }
  };

  const logout = async () => {
    setAuthError(null);
    writeStoredDemoSession(null);
    setIsDemoMode(false);
    setUser(null);
    if (auth && firebaseUser) {
      await signOut(auth);
    }
  };

  if (asyncError) {
    throw asyncError;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        authReady,
        isDemoMode,
        firebaseAvailable: isFirebaseConfigured,
        authError,
        clearAuthError: () => setAuthError(null),
        loginWithGoogle,
        loginDemo,
        switchDemoRole,
        updateProfileData,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider');
  return ctx;
}
