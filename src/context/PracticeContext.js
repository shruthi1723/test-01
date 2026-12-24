import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  computePracticeStats,
  createPracticeSession,
  createSampleSessionsForUser,
} from '../utils/sampleSessions';
import { useAuth } from './AuthContext';

/**
 * Per-User Practice Sessions Context (Prompts 7, 9, 10)
 * Uses React Context + useReducer and scopes AsyncStorage keys by userId
 * so each user only accesses their own practice history.
 */

const PracticeContext = createContext(null);

function getStorageKey(userId) {
  return `@fluentsteps:sessions:${userId}`;
}

const initialState = {
  sessions: [],
  isLoading: false,
  error: null,
};

function practiceReducer(state, action) {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, isLoading: true, error: null };
    case 'LOAD_SUCCESS':
      return { ...state, sessions: action.payload, isLoading: false, error: null };
    case 'LOAD_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    case 'ADD_SESSION':
      return { ...state, sessions: [action.payload, ...state.sessions] };
    case 'DELETE_SESSION':
      return {
        ...state,
        sessions: state.sessions.filter((s) => s.id !== action.payload),
      };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

export function PracticeProvider({ children }) {
  const { user } = useAuth();
  const [state, dispatch] = useReducer(practiceReducer, initialState);

  useEffect(() => {
    let isMounted = true;

    async function loadUserSessions() {
      if (!user?.id) {
        if (isMounted) dispatch({ type: 'RESET' });
        return;
      }

      dispatch({ type: 'LOAD_START' });
      try {
        const key = getStorageKey(user.id);
        const raw = await AsyncStorage.getItem(key);

        if (raw) {
          const parsed = JSON.parse(raw);
          const ownSessions = Array.isArray(parsed)
            ? parsed.filter((s) => s.userId === user.id)
            : [];
          if (isMounted) {
            dispatch({ type: 'LOAD_SUCCESS', payload: ownSessions });
          }
        } else {
          // Seed welcoming sample sessions for a brand-new user account
          const seeded = createSampleSessionsForUser(user.id);
          await AsyncStorage.setItem(key, JSON.stringify(seeded));
          if (isMounted) {
            dispatch({ type: 'LOAD_SUCCESS', payload: seeded });
          }
        }
      } catch (_err) {
        if (isMounted) {
          dispatch({
            type: 'LOAD_ERROR',
            payload: 'Could not load your saved practice sessions.',
          });
        }
      }
    }

    loadUserSessions();
    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  const addSession = async (sessionInput) => {
    if (!user?.id) return null;

    const newSession = createPracticeSession({
      ...sessionInput,
      userId: user.id,
    });

    dispatch({ type: 'ADD_SESSION', payload: newSession });

    try {
      const updated = [newSession, ...state.sessions];
      await AsyncStorage.setItem(getStorageKey(user.id), JSON.stringify(updated));
    } catch (_err) {
      // Keep UI responsive even if persistence briefly fails
    }

    return newSession;
  };

  const deleteSession = async (sessionId) => {
    if (!user?.id) return;

    dispatch({ type: 'DELETE_SESSION', payload: sessionId });
    try {
      const updated = state.sessions.filter((s) => s.id !== sessionId);
      await AsyncStorage.setItem(getStorageKey(user.id), JSON.stringify(updated));
    } catch (_err) {
      // Ignore storage error
    }
  };

  const stats = useMemo(() => computePracticeStats(state.sessions), [state.sessions]);

  return (
    <PracticeContext.Provider
      value={{
        ...state,
        stats,
        addSession,
        deleteSession,
      }}
    >
      {children}
    </PracticeContext.Provider>
  );
}

export function usePractice() {
  const ctx = useContext(PracticeContext);
  if (!ctx) {
    throw new Error('usePractice must be used inside a PracticeProvider');
  }
  return ctx;
}
