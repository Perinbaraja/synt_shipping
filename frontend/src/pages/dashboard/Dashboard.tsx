import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../components/layout/Navbar';
import { Sidebar } from '../../components/layout/Sidebar';
import { useAuth } from '../../hooks/useAuth';
import { useTenant } from '../../hooks/useTenant';

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const { tenant } = useTenant();
  const navigate = useNavigate();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async (): Promise<void> => {
    if (isLoggingOut) {
      return;
    }
    setIsLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-synt-card">
      <Navbar
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
        userName={user?.name}
      />

      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl rounded-2xl border border-gray-200/80 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-2 text-synt-primary">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Authenticated Workspace
              </span>
            </div>

            <h1 className="mt-2 text-xl font-bold text-gray-900">
              Welcome to {tenant?.name ?? 'SYNT SHIPPING'} Dashboard
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              White-labeled workspace powered by TanStack Query, Zustand, and
              dynamic tenant branding.
            </p>

            {user ? (
              <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-gray-100 pt-6 sm:grid-cols-3">
                <div className="rounded-xl bg-slate-50 p-4">
                  <dt className="text-xs font-medium text-gray-500">Name</dt>
                  <dd className="mt-1 text-sm font-semibold text-gray-800">
                    {user.name}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <dt className="text-xs font-medium text-gray-500">Email</dt>
                  <dd className="mt-1 text-sm font-semibold text-gray-800">
                    {user.email}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-4">
                  <dt className="text-xs font-medium text-gray-500">Role</dt>
                  <dd className="mt-1 text-sm font-semibold text-synt-primary">
                    {user.role}
                  </dd>
                </div>
              </dl>
            ) : null}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
