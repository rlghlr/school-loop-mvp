"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { auth, isFirebaseConfigured } from "@/lib/firebase";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  /** Firebase 키가 세팅됐는지 — 아니면 로그인 기능은 비활성 */
  ready: boolean;
  signUp: (email: string, password: string, displayName?: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function assertAuth() {
  if (!auth) {
    throw new Error(
      "Firebase가 설정되지 않았습니다. .env.local 에 NEXT_PUBLIC_FIREBASE_* 값을 넣어주세요."
    );
  }
  return auth;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      ready: isFirebaseConfigured,
      async signUp(email, password, displayName) {
        const a = assertAuth();
        const cred = await createUserWithEmailAndPassword(a, email, password);
        if (displayName) {
          await updateProfile(cred.user, { displayName });
        }
      },
      async signIn(email, password) {
        await signInWithEmailAndPassword(assertAuth(), email, password);
      },
      async signInWithGoogle() {
        await signInWithPopup(assertAuth(), new GoogleAuthProvider());
      },
      async logout() {
        await signOut(assertAuth());
      },
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within <AuthProvider>");
  }
  return ctx;
}
