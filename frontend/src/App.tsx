import React from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import { TenantProvider } from './contexts/TenantProvider';
import { queryClient } from './lib/queryClient';
import { AppRoutes } from './routes/AppRoutes';

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TenantProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </TenantProvider>
    </QueryClientProvider>
  );
};

export default App;
