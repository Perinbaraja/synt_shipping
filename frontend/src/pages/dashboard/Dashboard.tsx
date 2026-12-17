import React, { useState } from 'react';
import { LogOut, Package, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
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
    <div className="min-h-screen bg-synt-card">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-gradient-to-br from-synt-primary to-synt-secondary text-white">
              <Package className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-lg font-extrabold tracking-wide">
              <span className="text-synt-primary">SYNT</span>{' '}
              <span className="text-synt-grey">SHIPPING</span>
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="inline-flex items-center gap-2 rounded bg-synt-navy px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-synt-navy-hover disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            {isLoggingOut ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="rounded-md bg-white p-6 shadow-card sm:p-8">
          <div className="flex items-center gap-2 text-synt-primary">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider">
              Authenticated Workspace
            </span>
          </div>

          <h1 className="mt-2 text-xl font-bold text-synt-grey">
            Welcome to SYNT SHIPPING Dashboard
          </h1>
          {/* <p className="mt-1 text-sm text-gray-500">
            Phase 1 &amp; 2 authentication placeholder. Logistics and shipment
            modules will be mounted here in upcoming phases.
          </p> */}

          {user ? (
            <dl className="mt-6 grid grid-cols-1 gap-4 border-t border-gray-100 pt-6 sm:grid-cols-3">
              <div className="rounded bg-synt-card p-4">
                <dt className="text-xs font-medium text-gray-500">Name</dt>
                <dd className="mt-1 text-sm font-semibold text-synt-grey">
                  {user.name}
                </dd>
              </div>
              <div className="rounded bg-synt-card p-4">
                <dt className="text-xs font-medium text-gray-500">Email</dt>
                <dd className="mt-1 text-sm font-semibold text-synt-grey">
                  {user.email}
                </dd>
              </div>
              <div className="rounded bg-synt-card p-4">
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
  );
};

export default Dashboard;
