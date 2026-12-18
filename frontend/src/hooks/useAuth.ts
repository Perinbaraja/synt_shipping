import { useCallback } from 'react';
import { useLoginMutation, useLogoutMutation } from './useAuthQueries';
import { useAuthStore } from '../stores/authStore';
import { LoginCredentials, User } from '../types/auth.types';

export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitializing = useAuthStore((state) => state.isInitializing);

  const loginMutation = useLoginMutation();
  const logoutMutation = useLogoutMutation();

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<User> => {
      const session = await loginMutation.mutateAsync(credentials);
      return session.user;
    },
    [loginMutation]
  );

  const logout = useCallback(async (): Promise<void> => {
    await logoutMutation.mutateAsync();
  }, [logoutMutation]);

  return {
    user,
    isAuthenticated,
    isInitializing,
    login,
    logout,
  };
}
