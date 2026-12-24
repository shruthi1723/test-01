import React, { createContext, useContext, useEffect, useReducer } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { validateEmail } from '../utils/validation';

/**
 * Local Authentication Context (Prompts 7 & 8)
 *
 * IMPORTANT DEVELOPMENT LIMITATIONS:
 * - This context stores user accounts and session state locally on-device using
 *   AsyncStorage. It is NOT production-grade server authentication.
 * - Passwords are encoded locally for basic demonstration only (no server, no
 *   bcrypt/Argon2, no password recovery email, no multi-device sync).
 * - Each registered user receives a unique `id` so practice data is strictly
 *   isolated per user account.
 */

const USERS_STORAGE_KEY = '@fluentsteps:users';
const SESSION_STORAGE_KEY = '@fluentsteps:currentUser';

const AuthContext = createContext(null);

const initialState = {
  user: null,
  isBootstrapping: true, // Prompt 8: loading indicator while checking AsyncStorage
  isSubmitting: false,
  error: null,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'BOOTSTRAP_DONE':
      return {
        ...state,
        user: action.payload,
        isBootstrapping: false,
        error: null,
      };
    case 'SET_SUBMITTING':
      return {
        ...state,
        isSubmitting: action.payload,
      };
    case 'AUTH_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isSubmitting: false,
        error: null,
      };
    case 'AUTH_ERROR':
      return {
        ...state,
        isSubmitting: false,
        error: action.payload,
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isSubmitting: false,
        error: null,
      };
    default:
      return state;
  }
}

// Lightweight local-only deterministic hash for demo storage (NOT cryptographic security)
function localDemoDigest(input) {
  let hash = 5381;
  const text = `fluentsteps::${input}`;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 33) ^ text.charCodeAt(i);
  }
  return `demo_${(hash >>> 0).toString(16)}`;
}

async function loadStoredUsers() {
  try {
    const raw = await AsyncStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_err) {
    return [];
  }
}

async function saveStoredUsers(users) {
  await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function toPublicUser(record) {
  return {
    id: record.id,
    fullName: record.fullName,
    email: record.email,
    createdAt: record.createdAt,
  };
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Prompt 8: Restore saved session on app start
  useEffect(() => {
    let isMounted = true;

    async function restoreSession() {
      try {
        const rawSession = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
        const restoredUser = rawSession ? JSON.parse(rawSession) : null;
        if (isMounted) {
          dispatch({ type: 'BOOTSTRAP_DONE', payload: restoredUser });
        }
      } catch (_err) {
        if (isMounted) {
          dispatch({ type: 'BOOTSTRAP_DONE', payload: null });
        }
      }
    }

    restoreSession();
    return () => {
      isMounted = false;
    };
  }, []);

  const clearError = () => dispatch({ type: 'CLEAR_ERROR' });

  const register = async ({ fullName, email, password }) => {
    const trimmedName = (fullName || '').trim();
    const normalizedEmail = (email || '').trim().toLowerCase();

    if (!trimmedName || !normalizedEmail || !password) {
      const message = 'Missing required information.';
      dispatch({ type: 'AUTH_ERROR', payload: message });
      return { success: false, error: message };
    }

    if (validateEmail(normalizedEmail)) {
      const message = 'Invalid email.';
      dispatch({ type: 'AUTH_ERROR', payload: message });
      return { success: false, error: message };
    }

    if (password.length < 6) {
      const message = 'Password must be at least 6 characters.';
      dispatch({ type: 'AUTH_ERROR', payload: message });
      return { success: false, error: message };
    }

    dispatch({ type: 'SET_SUBMITTING', payload: true });

    try {
      const users = await loadStoredUsers();
      const existing = users.find((u) => u.email === normalizedEmail);
      if (existing) {
        const message = 'Email already registered.';
        dispatch({ type: 'AUTH_ERROR', payload: message });
        return { success: false, error: message };
      }

      const newUserRecord = {
        id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        fullName: trimmedName,
        email: normalizedEmail,
        passwordDigest: localDemoDigest(password),
        createdAt: new Date().toISOString(),
      };

      const nextUsers = [...users, newUserRecord];
      await saveStoredUsers(nextUsers);

      const publicUser = toPublicUser(newUserRecord);
      await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(publicUser));

      dispatch({ type: 'AUTH_SUCCESS', payload: publicUser });
      return { success: true, user: publicUser };
    } catch (_err) {
      const message = 'Could not save your account locally. Please try again.';
      dispatch({ type: 'AUTH_ERROR', payload: message });
      return { success: false, error: message };
    }
  };

  const login = async ({ email, password }) => {
    const normalizedEmail = (email || '').trim().toLowerCase();

    if (!normalizedEmail || !password) {
      const message = 'Missing required information.';
      dispatch({ type: 'AUTH_ERROR', payload: message });
      return { success: false, error: message };
    }

    if (validateEmail(normalizedEmail)) {
      const message = 'Invalid email.';
      dispatch({ type: 'AUTH_ERROR', payload: message });
      return { success: false, error: message };
    }

    dispatch({ type: 'SET_SUBMITTING', payload: true });

    try {
      const users = await loadStoredUsers();
      const matched = users.find((u) => u.email === normalizedEmail);

      if (!matched) {
        const message = 'No local account found for this email.';
        dispatch({ type: 'AUTH_ERROR', payload: message });
        return { success: false, error: message };
      }

      if (matched.passwordDigest !== localDemoDigest(password)) {
        const message = 'Wrong password.';
        dispatch({ type: 'AUTH_ERROR', payload: message });
        return { success: false, error: message };
      }

      const publicUser = toPublicUser(matched);
      await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(publicUser));

      dispatch({ type: 'AUTH_SUCCESS', payload: publicUser });
      return { success: true, user: publicUser };
    } catch (_err) {
      const message = 'Could not sign in right now. Please try again.';
      dispatch({ type: 'AUTH_ERROR', payload: message });
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
    } finally {
      dispatch({ type: 'LOGOUT' });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        isAuthenticated: Boolean(state.user),
        register,
        login,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
