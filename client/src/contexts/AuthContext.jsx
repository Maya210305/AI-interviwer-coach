// client/src/contexts/AuthContext.jsx — JWT + Google OAuth Authentication context
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  BASE_URL,
  getAuthToken,
  setAuthToken,
  registerUser,
  loginUser,
  loginWithGooglePayload,
  getMe,
} from '../services/api';

const AuthContext = createContext();

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

/**
 * Ensures the Google Identity Services script is loaded before invoking OAuth.
 */
function waitForGoogleOAuth(timeoutMs = 5000) {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) {
      return resolve(window.google.accounts.oauth2);
    }

    const start = Date.now();
    const timer = setInterval(() => {
      if (window.google?.accounts?.oauth2) {
        clearInterval(timer);
        resolve(window.google.accounts.oauth2);
      } else if (Date.now() - start > timeoutMs) {
        clearInterval(timer);
        reject(new Error('Google Sign-In script failed to load. Check your connection or ad blocker.'));
      }
    }, 100);
  });
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadCurrentUser = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await getMe();
      setUser(res.user);
    } catch {
      setAuthToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  const login = async (email, password) => {
    const data = await loginUser({ email, password });
    setAuthToken(data.token);
    setUser(data.user);
    return data;
  };

  const register = async (email, password, displayName) => {
    const data = await registerUser({ email, password, displayName });
    setAuthToken(data.token);
    setUser(data.user);
    return data;
  };

  const completeTokenLogin = useCallback(async (token) => {
    setAuthToken(token);
    const res = await getMe();
    setUser(res.user);
    return res.user;
  }, []);

  /**
   * Opens the real Google OAuth 2.0 popup via Google Identity Services,
   * verifies the Google account on our Express backend, and stores the JWT session.
   */
  const loginWithGoogle = async () => {
    if (!GOOGLE_CLIENT_ID) {
      throw new Error('VITE_GOOGLE_CLIENT_ID is not configured in client/.env');
    }

    let oauth2;
    try {
      oauth2 = await waitForGoogleOAuth();
    } catch {
      // Fallback to server-side redirect flow if GIS script is blocked
      window.location.href = `${BASE_URL}/api/auth/google/redirect`;
      return;
    }

    const accessToken = await new Promise((resolve, reject) => {
      const client = oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'openid email profile',
        callback: (response) => {
          if (response.error) {
            reject(new Error(response.error_description || response.error || 'Google sign-in failed'));
            return;
          }
          if (!response.access_token) {
            reject(new Error('Google did not return an access token'));
            return;
          }
          resolve(response.access_token);
        },
        error_callback: (err) => {
          reject(new Error(err?.message || 'Google sign-in popup was closed or blocked'));
        },
      });
      client.requestAccessToken({ prompt: 'select_account' });
    });

    const data = await loginWithGooglePayload({ accessToken });
    setAuthToken(data.token);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    setAuthToken(null);
    setUser(null);
  };

  const getToken = async () => getAuthToken();

  const value = {
    user,
    loading,
    login,
    register,
    loginWithGoogle,
    completeTokenLogin,
    logout,
    getToken,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
