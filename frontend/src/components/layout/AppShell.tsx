import React, { useEffect } from 'react';
import { MainNavbar } from './MainNavbar';
import { QuickSearchModal } from './QuickSearchModal';
import { ThemeSwitcher } from './ThemeSwitcher';
import { TopHeader } from './TopHeader';
import { WorkspaceTabs } from './WorkspaceTabs';
import { ToastContainer } from '../ui/ToastContainer';
import { useThemeStore } from '../../stores/useThemeStore';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const skin = useThemeStore((s) => s.getActiveSkin());

  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty('--skin-banner', skin.bannerBg);
    root.setProperty('--skin-navbar', skin.navbarBg);
    root.setProperty('--skin-accent', skin.accentBg);
  }, [skin]);
  return (
    <div className="flex min-h-screen flex-col bg-slate-50/80 text-slate-800">
      <TopHeader />
      <MainNavbar />
      <WorkspaceTabs />
      <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-6">
        {children}
      </main>
      <ThemeSwitcher />
      <QuickSearchModal />
      <ToastContainer />
    </div>
  );
};
