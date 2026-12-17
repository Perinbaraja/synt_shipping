import React from 'react';
import { LogOut, Menu } from 'lucide-react';
import { SyntBrandLogo } from '../../assets/SyntBrandLogo';
import { useUiStore } from '../../stores/uiStore';

interface NavbarProps {
  onLogout: () => void;
  isLoggingOut: boolean;
  userName?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onLogout,
  isLoggingOut,
  userName,
}) => {
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);

  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Toggle sidebar"
            className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <SyntBrandLogo compact />
        </div>

        <div className="flex items-center gap-4">
          {userName ? (
            <span className="hidden text-xs font-medium text-gray-600 sm:inline">
              {userName}
            </span>
          ) : null}

          <button
            type="button"
            onClick={onLogout}
            disabled={isLoggingOut}
            className="inline-flex items-center gap-2 rounded-lg bg-synt-primary px-3.5 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            {isLoggingOut ? 'Signing out...' : 'Sign out'}
          </button>
        </div>
      </div>
    </header>
  );
};
