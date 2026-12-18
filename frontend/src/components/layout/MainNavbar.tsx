import React, { useState } from 'react';
import { ChevronDown, ChevronRight, X } from 'lucide-react';
import { MAIN_MENU_CONFIG, MenuItemNode } from '../../config/menuConfig';
import { useTabStore } from '../../stores/useTabStore';
import { useThemeStore } from '../../stores/useThemeStore';

interface RecursiveMenuProps {
  items: MenuItemNode[];
  onSelectLeaf: (item: MenuItemNode) => void;
  depth?: number;
}

const HorizontalSubMenu: React.FC<RecursiveMenuProps> = ({
  items,
  onSelectLeaf,
  depth = 0,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <ul
      className={`min-w-[230px] rounded-xl border border-slate-200/90 bg-white p-1.5 text-slate-800 shadow-xl shadow-slate-200/70 ${
        depth === 0
          ? 'absolute left-0 top-full z-40 mt-1'
          : 'absolute left-full top-0 z-50 ml-1'
      }`}
    >
      {items.map((item) => {
        const hasChildren = Boolean(item.children?.length);
        const isHovered = hoveredId === item.id;

        return (
          <li
            key={item.id}
            className="relative"
            onMouseEnter={() => setHoveredId(item.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            <button
              type="button"
              onClick={() => {
                if (!hasChildren) {
                  onSelectLeaf(item);
                }
              }}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950"
            >
              <span>{item.label}</span>
              {hasChildren ? (
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              ) : null}
            </button>

            {hasChildren && isHovered && item.children ? (
              <HorizontalSubMenu
                items={item.children}
                onSelectLeaf={onSelectLeaf}
                depth={depth + 1}
              />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
};

const OverlayTreeList: React.FC<{
  items: MenuItemNode[];
  onSelectLeaf: (item: MenuItemNode) => void;
  depth?: number;
}> = ({ items, onSelectLeaf, depth = 0 }) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  return (
    <ul className="space-y-0.5">
      {items.map((item) => {
        const hasChildren = Boolean(item.children?.length);
        const isOpen = Boolean(expanded[item.id]);

        return (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => {
                if (hasChildren) {
                  setExpanded((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
                } else {
                  onSelectLeaf(item);
                }
              }}
              style={{ paddingLeft: `${12 + depth * 14}px` }}
              className="flex w-full items-center justify-between rounded-lg py-2 pr-3 text-left text-xs font-medium text-white/90 transition-colors hover:bg-white/10"
            >
              <span>{item.label}</span>
              {hasChildren ? (
                isOpen ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" />
                )
              ) : null}
            </button>

            {hasChildren && isOpen && item.children ? (
              <OverlayTreeList
                items={item.children}
                onSelectLeaf={onSelectLeaf}
                depth={depth + 1}
              />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
};

export const MainNavbar: React.FC = () => {
  const navMode = useThemeStore((s) => s.navMode);
  const skin = useThemeStore((s) => s.getActiveSkin());
  const isOverlayOpen = useThemeStore((s) => s.isOverlaySidebarOpen);
  const setOverlayOpen = useThemeStore((s) => s.setOverlaySidebarOpen);
  const openTab = useTabStore((s) => s.openTab);

  const [activeRootId, setActiveRootId] = useState<string | null>(null);

  const handleSelectLeaf = (item: MenuItemNode): void => {
    const moduleKey = item.moduleKey ?? item.id.toUpperCase();
    openTab({
      id: `module-${moduleKey}`,
      title: item.label,
      moduleKey,
    });
    setActiveRootId(null);
    setOverlayOpen(false);
  };

  if (navMode === 'overlay') {
    return (
      <>
        {isOverlayOpen ? (
          <div className="fixed inset-0 z-50 flex">
            <div
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
              onClick={() => setOverlayOpen(false)}
            />
            <aside
              style={{ backgroundColor: skin.bannerBg }}
              className="relative z-10 flex h-full w-72 flex-col text-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
                <span className="text-xs font-bold tracking-wider text-white/90">
                  NAVIGATION
                </span>
                <button
                  type="button"
                  onClick={() => setOverlayOpen(false)}
                  aria-label="Close sidebar"
                  className="rounded-lg p-1 hover:bg-white/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-2.5">
                <OverlayTreeList
                  items={MAIN_MENU_CONFIG}
                  onSelectLeaf={handleSelectLeaf}
                />
              </div>
            </aside>
          </div>
        ) : null}
      </>
    );
  }

  return (
    <nav
      aria-label="Primary navigation"
      style={{ backgroundColor: skin.navbarBg }}
      className="relative z-30 flex flex-wrap items-center gap-1 px-4 py-1.5 text-white shadow-sm sm:px-6"
    >
      {MAIN_MENU_CONFIG.map((category) => {
        const isOpen = activeRootId === category.id;
        return (
          <div
            key={category.id}
            className="relative"
            onMouseEnter={() => setActiveRootId(category.id)}
            onMouseLeave={() => setActiveRootId(null)}
          >
            <button
              type="button"
              onClick={() =>
                setActiveRootId((prev) =>
                  prev === category.id ? null : category.id
                )
              }
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold tracking-wide transition-colors ${
                isOpen ? 'bg-white/20 text-white' : 'text-white/90 hover:bg-white/15 hover:text-white'
              }`}
            >
              <span>{category.label}</span>
              <ChevronDown className="h-3.5 w-3.5 opacity-80" />
            </button>

            {isOpen && category.children ? (
              <HorizontalSubMenu
                items={category.children}
                onSelectLeaf={handleSelectLeaf}
              />
            ) : null}
          </div>
        );
      })}
    </nav>
  );
};
