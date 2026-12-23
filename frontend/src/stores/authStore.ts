import { create } from 'zustand';
import { setAccessToken } from '../services/apiClient';
import { User } from '../types/auth.types';

interface AuthStoreState {
  user: User | null;
  isAuthenticated: boolean;
  isInitializing: boolean;
  setSession: (user: User, accessToken: string) => void;
  setUser: (user: User) => void;
  clearSession: () => void;
  setInitializing: (value: boolean) => void;
}

/**
 * Global client auth session store.
 * Keeps user session flags and syncs the in-memory Axios access token.
 */
export const useAuthStore = create<AuthStoreState>((set) => ({
  user: null,
  isAuthenticated: false,
  isInitializing: true,

  setSession: (user, accessToken) => {
    setAccessToken(accessToken);
    set({
      user,
      isAuthenticated: true,
      isInitializing: false,
    });
  },

  setUser: (user) => {
    set({ user });
  },

  clearSession: () => {
    setAccessToken(null);
    set({
      user: null,
      isAuthenticated: false,
      isInitializing: false,
    });
  },

  setInitializing: (value) => {
    set({ isInitializing: value });
  },
}));
