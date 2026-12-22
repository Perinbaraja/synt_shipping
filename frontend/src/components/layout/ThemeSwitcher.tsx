import React from 'react';
import { Check, Settings, X } from 'lucide-react';
import {
  NavMode,
  THEME_SKINS,
  ThemeSkinId,
} from '../../config/themeConfig';
import { useThemeStore } from '../../stores/useThemeStore';

const SKIN_LIST = Object.values(THEME_SKINS);

export const ThemeSwitcher: React.FC = () => {
  const isOpen = useThemeStore((s) => s.isSettingsOpen);
  const setOpen = useThemeStore((s) => s.setSettingsOpen);
  const navMode = useThemeStore((s) => s.navMode);
  const setNavMode = useThemeStore((s) => s.setNavMode);
  const skinId = useThemeStore((s) => s.skinId);
  const setSkinId = useThemeStore((s) => s.setSkinId);

  return (
    <>
      {/* Floating Settings Gear Button (hidden) */}
      <button
        type="button"
        onClick={() => setOpen(!isOpen)}
        aria-label="Open theme and navigation settings"
        className="fixed bottom-5 right-3 z-40 hidden h-10 w-10 items-center justify-center rounded-full bg-[#e91e63] text-white shadow-lg transition-transform hover:scale-105 md:bottom-auto md:right-0 md:top-[36%] md:h-9 md:w-9 md:rounded-l-md md:rounded-r-none"
      >
        <Settings className="h-4 w-4 animate-[spin_8s_linear_infinite]" />
      </button>

      {/* Settings Drawer */}
      {isOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 bg-[var(--skin-banner)] px-4 py-3 text-white">
              <span className="text-xs font-bold tracking-wider">
                UI SETTINGS
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close settings drawer"
                className="rounded p-1 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 p-4">
              {/* Navigation Mode */}
              <div>
                <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-gray-600">
                  Navigation Mode
                </h4>
                <div className="grid grid-cols-2 gap-2">
                  {(['horizontal', 'overlay'] as NavMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setNavMode(mode)}
                      className={`rounded border px-3 py-2 text-xs font-semibold capitalize transition-colors ${
                        navMode === mode
                          ? 'border-[var(--skin-banner)] bg-[var(--skin-banner)] text-white'
                          : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Skins */}
              <div>
                <h4 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-gray-600">
                  Color Skin
                </h4>
                <div className="space-y-2">
                  {SKIN_LIST.map((skin) => {
                    const selected = skin.id === skinId;
                    return (
                      <button
                        key={skin.id}
                        type="button"
                        onClick={() => setSkinId(skin.id as ThemeSkinId)}
                        className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                          selected
                            ? 'border-[var(--skin-banner)] bg-slate-50 text-gray-900'
                            : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="flex items-center -space-x-1">
                            <span
                              className="h-4 w-4 rounded-full border border-white shadow-xs"
                              style={{ backgroundColor: skin.bannerBg }}
                            />
                            <span
                              className="h-4 w-4 rounded-full border border-white shadow-xs"
                              style={{ backgroundColor: skin.navbarBg }}
                            />
                            <span
                              className="h-4 w-4 rounded-full border border-white shadow-xs"
                              style={{ backgroundColor: skin.accentBg }}
                            />
                          </span>
                          {skin.label}
                        </span>
                        {selected ? (
                          <Check className="h-4 w-4 text-[var(--skin-banner)]" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
};
