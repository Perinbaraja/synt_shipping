import React, { useEffect } from 'react';
import { useTenant } from '../hooks/useTenant';
import { queryClient } from '../lib/queryClient';
import { registerSessionExpiredHandler } from '../services/apiClient';
import { authService } from '../services/authService';
import { useAuthStore } from '../stores/authStore';

/**
 * Bootstraps initial session restoration via the HttpOnly refresh cookie
 * and enforces that the authenticated user belongs to the active tenant.
 */
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { tenant } = useTenant();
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
    if (!tenant) {
      return;
    }

    let isMounted = true;

    const restoreSession = async (): Promise<void> => {
      try {
        const session = await authService.refresh();
        if (isMounted) {
          if (session.user.tenantId !== tenant.id) {
            await authService.logout();
            clearSession();
          } else {
            setSession(session.user, session.accessToken);
          }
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
  }, [tenant, setSession, clearSession, setInitializing]);

  return <>{children}</>;
};
