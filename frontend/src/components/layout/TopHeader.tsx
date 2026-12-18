import React, { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  ChevronDown,
  ClipboardList,
  Clock,
  Globe,
  Home,
  KeyRound,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  User as UserIcon,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SyntBrandLogo } from '../../assets/SyntBrandLogo';
import {
  SUPPORTED_LANGUAGES,
  SupportedLanguage,
} from '../../config/themeConfig';
import { useAuth } from '../../hooks/useAuth';
import { useTenant } from '../../hooks/useTenant';
import { useTabStore } from '../../stores/useTabStore';
import { useThemeStore } from '../../stores/useThemeStore';
import {
  ChangePasswordModal,
  MyProfileModal,
  TasksModal,
} from './ProfileModals';

function formatLiveTimestamp(date: Date): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export const TopHeader: React.FC = () => {
  const { user, logout } = useAuth();
  const { tenant } = useTenant();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const language = useThemeStore((s) => s.language);
  const setLanguage = useThemeStore((s) => s.setLanguage);
  const navMode = useThemeStore((s) => s.navMode);
  const isOverlaySidebarOpen = useThemeStore((s) => s.isOverlaySidebarOpen);
  const setOverlaySidebarOpen = useThemeStore((s) => s.setOverlaySidebarOpen);
  const setQuickSearchOpen = useThemeStore((s) => s.setQuickSearchOpen);
  const skin = useThemeStore((s) => s.getActiveSkin());
  const setActiveTab = useTabStore((s) => s.setActiveTab);

  const [now, setNow] = useState<Date>(() => new Date());
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [tasksOpen, setTasksOpen] = useState(false);
  const [changePwdOpen, setChangePwdOpen] = useState(false);
  const [refreshToast, setRefreshToast] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent): void => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRefreshMasters = async (): Promise<void> => {
    setMenuOpen(false);
    await queryClient.invalidateQueries();
    setRefreshToast(true);
    window.setTimeout(() => setRefreshToast(false), 2500);
  };

  const handleLogout = async (): Promise<void> => {
    setMenuOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  const displayEmail = (user?.email ?? 'ADMIN@SJAGLOBAL.COM').toUpperCase();
  const initials = (user?.name ?? 'AD')
    .split(/\s+/)
    .map((p) => p[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header className="flex h-14 items-center justify-between border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
        <div className="flex items-center gap-3">
          {navMode === 'overlay' ? (
            <button
              type="button"
              onClick={() => setOverlaySidebarOpen(!isOverlaySidebarOpen)}
              aria-label="Toggle navigation menu"
              className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
          ) : null}
          <SyntBrandLogo compact />
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3.5">
          {refreshToast ? (
            <span className="hidden rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200 sm:inline">
              Master caches refreshed
            </span>
          ) : null}

          {/* Quick Search Trigger Pill */}
          <button
            type="button"
            onClick={() => setQuickSearchOpen(true)}
            className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-100 lg:flex"
          >
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <span>Quick Search...</span>
            <kbd className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">
              Ctrl K
            </kbd>
          </button>

          {/* Language Selector */}
          <div className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 sm:flex">
            <Globe className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <select
              aria-label="Language Selector"
              value={language}
              onChange={(e) => setLanguage(e.target.value as SupportedLanguage)}
              className="bg-transparent text-[11px] font-semibold text-slate-700 focus:outline-none"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          {/* User Email & Live Clock */}
          <div className="hidden items-center gap-2 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3 py-1 text-right leading-tight md:flex">
            <div>
              <div className="text-[11px] font-bold text-slate-700">
                {displayEmail}
              </div>
              <div className="flex items-center justify-end gap-1 text-[10px] text-slate-500">
                <Clock className="h-3 w-3" aria-hidden="true" />
                <span>{formatLiveTimestamp(now)}</span>
              </div>
            </div>
          </div>

          {/* Profile Avatar Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2.5 shadow-sm transition-colors hover:bg-slate-50"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              <span
                style={{ backgroundColor: skin.accentBg }}
                className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white"
              >
                {initials}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            </button>

            {menuOpen ? (
              <div
                role="menu"
                className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-slate-200/90 bg-white p-1.5 shadow-xl shadow-slate-200/70"
              >
                <div className="mb-1 rounded-lg bg-slate-50 px-3 py-2">
                  <div className="text-xs font-extrabold text-slate-900">
                    {tenant?.name ?? 'synt SHIPPING'}
                  </div>
                  <div className="truncate text-[11px] text-slate-500">
                    {user?.email}
                  </div>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setProfileOpen(true);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <UserIcon className="h-3.5 w-3.5 text-slate-500" />
                  MY PROFILE
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setActiveTab('dashboard');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Home className="h-3.5 w-3.5 text-slate-500" />
                  HOME
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setTasksOpen(true);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <ClipboardList className="h-3.5 w-3.5 text-slate-500" />
                  TASKS
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setChangePwdOpen(true);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <KeyRound className="h-3.5 w-3.5 text-slate-500" />
                  CHANGE PASSWORD
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => void handleRefreshMasters()}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
                  REFRESH MASTERS
                </button>

                <div className="my-1 border-t border-slate-100" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => void handleLogout()}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-3.5 w-3.5 text-red-600" />
                  LOG OUT
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <MyProfileModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
      />
      <TasksModal isOpen={tasksOpen} onClose={() => setTasksOpen(false)} />
      <ChangePasswordModal
        isOpen={changePwdOpen}
        onClose={() => setChangePwdOpen(false)}
      />
    </>
  );
};
