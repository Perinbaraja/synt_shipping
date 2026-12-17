import React, { useEffect } from 'react';
import { queryClient } from '../lib/queryClient';
import { registerSessionExpiredHandler } from '../services/apiClient';
import { authService } from '../services/authService';
import { useAuthStore } from '../stores/authStore';

/**
 * Bootstraps initial session restoration via the HttpOnly refresh cookie
 * and keeps Zustand auth state synced when tokens expire.
 */
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const setSession = useAuthStore((state) => state.setSession);
  const clearSession = useAuthStore((state) => state.clearSession);
  const setInitializing = useAuthStore((state) => state.setInitializing);

  useEffect(() => {
    registerSessionExpiredHandler(() => {
      clearSession();
      queryClient.clear();
    });
  }, [clearSession]);

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async (): Promise<void> => {
      try {
        const session = await authService.refresh();
        if (isMounted) {
          setSession(session.user, session.accessToken);
        }
      } catch {
        if (isMounted) {
          clearSession();
        }
      } finally {
        if (isMounted) {
          setInitializing(false);
        }
      }
    };

    void restoreSession();

    return () => {
      isMounted = false;
    };
  }, [setSession, clearSession, setInitializing]);

  return <>{children}</>;
};
