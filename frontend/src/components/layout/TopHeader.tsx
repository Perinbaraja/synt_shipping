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

  const displayEmail = (user?.email ?? 'ADMIN@SJAGLOBAL.COM').toLowerCase();
  const initials = (user?.name ?? 'AD')
    .split(/\s+/)
    .map((p) => p[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header className="relative z-40 bg-white">
        {/* Top Accent Strip */}
        <div
          className="h-[3px] w-full"
          style={{
            background: `linear-gradient(90deg, ${skin.bannerBg}, ${skin.accentBg})`,
          }}
        />

        <div className="flex h-14 items-center justify-between gap-2 border-b border-slate-200/80 px-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {navMode === 'overlay' ? (
              <button
                type="button"
                onClick={() => setOverlaySidebarOpen(!isOverlaySidebarOpen)}
                aria-label="Toggle navigation menu"
                className="rounded-xl p-2 text-slate-600 transition-colors hover:bg-slate-100"
              >
                <Menu className="h-5 w-5" />
              </button>
            ) : null}
            <SyntBrandLogo compact className="min-w-0 max-w-[180px] sm:max-w-none" />
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {refreshToast ? (
              <span className="hidden rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200 sm:inline">
                Master caches refreshed
              </span>
            ) : null}

            {/* Mobile/Tablet Quick Search Icon */}
            <button
              type="button"
              onClick={() => setQuickSearchOpen(true)}
              aria-label="Open Quick Search"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-white lg:hidden"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* Desktop Quick Search Pill */}
            <button
              type="button"
              onClick={() => setQuickSearchOpen(true)}
              className="hidden items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50/90 px-3.5 py-1.5 text-xs text-slate-500 transition-all hover:border-slate-300 hover:bg-white hover:shadow-xs lg:flex"
            >
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <span className="pr-2">Quick Search...</span>
              <kbd className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500 ring-1 ring-slate-200">
                Ctrl K
              </kbd>
            </button>

            {/* Language Selector Pill */}
            <div className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50/90 px-3 py-1.5 sm:flex">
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

            {/* Live Clock Pill */}
            <div className="hidden items-center gap-1.5 rounded-full border border-slate-200/80 bg-slate-50/80 px-3 py-1.5 text-[11px] font-medium text-slate-600 xl:flex">
              <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>{formatLiveTimestamp(now)}</span>
            </div>

            {/* Profile Avatar Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2.5 shadow-xs transition-all hover:border-slate-300 hover:shadow-sm"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <span className="relative">
                  <span
                    style={{ backgroundColor: skin.accentBg }}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold text-white"
                  >
                    {initials}
                  </span>
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                </span>
                <span className="hidden max-w-[140px] truncate text-xs font-semibold text-slate-700 md:inline">
                  {user?.name ?? 'Admin'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {menuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-slate-200/90 bg-white p-2 shadow-xl shadow-slate-200/70"
                >
                  <div className="mb-1.5 rounded-xl bg-slate-50 px-3.5 py-2.5">
                    <div className="text-xs font-extrabold text-slate-900">
                      {tenant?.name ?? 'synt SHIPPING'}
                    </div>
                    <div className="truncate text-[11px] text-slate-500">
                      {displayEmail}
                    </div>
                  </div>

                  {/* Mobile Language Selector */}
                  <div className="mb-1.5 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 sm:hidden">
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                      <Globe className="h-3.5 w-3.5" />
                      Language
                    </span>
                    <select
                      aria-label="Mobile Language Selector"
                      value={language}
                      onChange={(e) =>
                        setLanguage(e.target.value as SupportedLanguage)
                      }
                      className="bg-transparent text-[11px] font-bold text-slate-800 focus:outline-none"
                    >
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setProfileOpen(true);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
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
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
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
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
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
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <KeyRound className="h-3.5 w-3.5 text-slate-500" />
                    CHANGE PASSWORD
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleRefreshMasters()}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <RefreshCw className="h-3.5 w-3.5 text-slate-500" />
                    REFRESH MASTERS
                  </button>

                  <div className="my-1.5 border-t border-slate-100" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleLogout()}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5 text-red-600" />
                    LOG OUT
                  </button>
                </div>
              ) : null}
            </div>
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
