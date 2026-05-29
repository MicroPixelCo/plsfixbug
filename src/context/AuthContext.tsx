import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  onAuthStateChanged,
  signIn,
  signUp,
  logOut,
  sendVerification,
  refreshIdToken,
  User,
  isDisposableEmail,
} from '../utils/firebase';

// ---------------------------------------------------------------------------
//  Auth Context
// ---------------------------------------------------------------------------
export interface AuthUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  displayName?: string;
  photoURL?: string;
}

export interface AuthContextProps {
  user: AuthUser | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  verifyEmail: () => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextProps>({
  user: null,
  loading: true,
  error: null,
  login: async () => {},
  signup: async () => {},
  verifyEmail: async () => {},
  logout: async () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged((firebaseUser: User | null) => {
      if (firebaseUser) {
        if (firebaseUser.emailVerified) {
          setUser(firebaseUser);
          setError(null);
        } else {
          setError('Email not verified. Please check your inbox for the verification link.');
        }
      } else {
        setUser(null);
        setError(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const userCredential = await signIn(email, password);
      const firebaseUser = userCredential.user;
      if (!firebaseUser.emailVerified) {
        setError('Email not verified. Please check your inbox for the verification link.');
      } else {
        setUser(firebaseUser);
        setError(null);
      }
    } catch (err: any) {
      setError(err.message ?? 'Login failed');
    }
  };

  const signup = async (email: string, password: string) => {
    try {
      if (isDisposableEmail(email)) {
        setError('Disposable email addresses are not allowed.');
        return;
      }
      const userCredential = await signUp(email, password);
      const firebaseUser = userCredential.user;
      await sendVerification(firebaseUser);
      setError('Verification email sent. Please check your inbox.');
      setUser(firebaseUser);
    } catch (err: any) {
      setError(err.message ?? 'Signup failed');
    }
  };

  const verifyEmail = async () => {
    if (!user) return;
    try {
      await refreshIdToken(user);
      await sendVerification(user);
      setError('Verification email resent. Please check your inbox.');
    } catch (err) {
      setError('Failed to resend verification email.');
    }
  };

  const logout = async () => {
    try {
      await logOut();
      setUser(null);
      setError(null);
    } catch (err) {
      setError('Logout failed');
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, error, login, signup, verifyEmail, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};