import React, { useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  ChevronDown,
  ChevronRight,
  CircleDot,
  Menu,
  PlaneLanding,
  PlaneTakeoff,
  Settings2,
  Wallet,
  X,
} from 'lucide-react';
import { MAIN_MENU_CONFIG, MenuItemNode } from '../../config/menuConfig';
import { useTabStore } from '../../stores/useTabStore';
import { useThemeStore } from '../../stores/useThemeStore';

const CATEGORY_META: Record<
  string,
  {
    icon: React.ComponentType<{ className?: string }>;
    subtitle: string;
  }
> = {
  sales: {
    icon: Briefcase,
    subtitle: 'CRM leads, enquiries, quotes & rate contracts',
  },
  export: {
    icon: PlaneTakeoff,
    subtitle: 'Export bookings, shipping bills, BL/AWB & consolidation',
  },
  import: {
    icon: PlaneLanding,
    subtitle: 'Import bookings, bill of entry, manifest & billing',
  },
  accounts: {
    icon: Wallet,
    subtitle: 'Receivables, payables, vouchers, ledgers & Tally sync',
  },
  report: {
    icon: BarChart3,
    subtitle: 'Financial, GST/TDS, MIS & operational reports',
  },
  administrator: {
    icon: Settings2,
    subtitle: 'Company masters, charge types & admin tools',
  },
};

interface MegaGroup {
  groupTitle: string;
  items: MenuItemNode[];
}

function flattenToMegaGroups(category: MenuItemNode): MegaGroup[] {
  const children = category.children ?? [];
  const hasNested = children.some((c) => Boolean(c.children?.length));

  if (!hasNested) {
    if (children.length > 6) {
      const mid = Math.ceil(children.length / 2);
      return [
        { groupTitle: `${category.label} — CORE`, items: children.slice(0, mid) },
        { groupTitle: `${category.label} — LEDGERS & TOOLS`, items: children.slice(mid) },
      ];
    }
    return [{ groupTitle: category.label, items: children }];
  }

  const groups: MegaGroup[] = [];
  const directLeaves: MenuItemNode[] = [];

  for (const child of children) {
    if (!child.children?.length) {
      directLeaves.push(child);
      continue;
    }

    const leaves: MenuItemNode[] = [];
    const collectLeaves = (node: MenuItemNode): void => {
      if (!node.children?.length) {
        leaves.push(node);
      } else {
        node.children.forEach(collectLeaves);
      }
    };
    collectLeaves(child);
    groups.push({ groupTitle: child.label, items: leaves });
  }

  if (directLeaves.length > 0) {
    groups.push({ groupTitle: 'DOCUMENTS & BILLING', items: directLeaves });
  }

  return groups;
}

const OverlayTreeList: React.FC<{
  items: MenuItemNode[];
  onSelectLeaf: (item: MenuItemNode) => void;
  depth?: number;
  initialExpandedId?: string | null;
}> = ({ items, onSelectLeaf, depth = 0, initialExpandedId = null }) => {
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() =>
    initialExpandedId ? { [initialExpandedId]: true } : {}
  );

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileInitialCategory, setMobileInitialCategory] = useState<string | null>(null);
  const closeTimeoutRef = useRef<number | null>(null);

  const activeCategory = useMemo(
    () => MAIN_MENU_CONFIG.find((c) => c.id === activeRootId) ?? null,
    [activeRootId]
  );

  const megaGroups = useMemo(
    () => (activeCategory ? flattenToMegaGroups(activeCategory) : []),
    [activeCategory]
  );

  const handleOpenCategory = (id: string): void => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setActiveRootId(id);
  };

  const handleScheduleClose = (): void => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = window.setTimeout(() => {
      setActiveRootId(null);
    }, 120);
  };

  const handleSelectLeaf = (item: MenuItemNode): void => {
    const moduleKey = item.moduleKey ?? item.id.toUpperCase();
    openTab({
      id: `module-${moduleKey}`,
      title: item.label,
      moduleKey,
    });
    setActiveRootId(null);
    setOverlayOpen(false);
    setMobileMenuOpen(false);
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
    <>
      {/* Mobile Touch Navigation Bar (< 768px) */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3 py-2 md:hidden">
        <button
          type="button"
          onClick={() => {
            setMobileInitialCategory(null);
            setMobileMenuOpen(true);
          }}
          style={{ backgroundColor: skin.bannerBg }}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-white shadow-xs"
        >
          <Menu className="h-4 w-4" />
          <span>Menu</span>
        </button>

        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pl-2">
          {MAIN_MENU_CONFIG.slice(0, 4).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setMobileInitialCategory(cat.id);
                setMobileMenuOpen(true);
              }}
              className="shrink-0 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700"
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside
            style={{ backgroundColor: skin.bannerBg }}
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
              <span className="text-xs font-bold tracking-wider text-white/90">
                NAVIGATION
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close mobile menu"
                className="rounded-lg p-1 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-2.5">
              <OverlayTreeList
                key={mobileInitialCategory ?? 'all'}
                items={MAIN_MENU_CONFIG}
                onSelectLeaf={handleSelectLeaf}
                initialExpandedId={mobileInitialCategory}
              />
            </div>
          </aside>
        </div>
      ) : null}

      {/* Tablet & Desktop Horizontal Mega Menu (>= 768px) */}
      <nav
        aria-label="Primary navigation"
        onMouseLeave={handleScheduleClose}
        className="relative z-30 hidden border-b border-slate-200 bg-white px-4 sm:px-6 md:block"
      >
      <div className="flex flex-wrap items-center gap-1 py-1.5">
        {MAIN_MENU_CONFIG.map((category) => {
          const isOpen = activeRootId === category.id;
          const meta = CATEGORY_META[category.id];
          const Icon = meta?.icon ?? Briefcase;

          return (
            <button
              key={category.id}
              type="button"
              onMouseEnter={() => handleOpenCategory(category.id)}
              onClick={() =>
                setActiveRootId((prev) =>
                  prev === category.id ? null : category.id
                )
              }
              style={
                isOpen
                  ? {
                      backgroundColor: skin.bannerBg,
                      color: '#ffffff',
                    }
                  : undefined
              }
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold tracking-wide transition-all ${
                isOpen
                  ? 'shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{category.label}</span>
              <ChevronDown
                className={`h-3 w-3 transition-transform ${
                  isOpen ? 'rotate-180 opacity-90' : 'opacity-60'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Modern Multi-Column Mega Menu Panel */}
      {activeCategory ? (
        <div
          onMouseEnter={() => handleOpenCategory(activeCategory.id)}
          className="absolute left-4 right-4 top-full z-40 mt-1 max-w-5xl rounded-2xl border border-slate-200/90 bg-white/95 p-5 shadow-2xl shadow-slate-300/60 backdrop-blur-md sm:left-6"
        >
          {/* Mega Menu Header */}
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div
                style={{ backgroundColor: skin.bannerBg }}
                className="flex h-8 w-8 items-center justify-center rounded-xl text-white"
              >
                {(() => {
                  const Icon = CATEGORY_META[activeCategory.id]?.icon ?? Briefcase;
                  return <Icon className="h-4 w-4" />;
                })()}
              </div>
              <div>
                <h3 className="text-xs font-extrabold tracking-wider text-slate-900">
                  {activeCategory.label}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {CATEGORY_META[activeCategory.id]?.subtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveRootId(null)}
              aria-label="Close mega menu"
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Grouped Multi-Column Links */}
          <div
            className={`grid grid-cols-1 gap-5 ${
              megaGroups.length === 1
                ? 'sm:grid-cols-2 lg:grid-cols-3'
                : megaGroups.length === 2
                  ? 'sm:grid-cols-2'
                  : 'sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {megaGroups.length === 1
              ? megaGroups[0]?.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectLeaf(item)}
                    className="group flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-left transition-all hover:border-slate-200 hover:bg-white hover:shadow-sm"
                  >
                    <CircleDot
                      className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:scale-110"
                      style={{ color: skin.accentBg }}
                    />
                    <span className="text-xs font-semibold text-slate-700 group-hover:text-slate-950">
                      {item.label}
                    </span>
                  </button>
                ))
              : megaGroups.map((group) => (
                  <div
                    key={group.groupTitle}
                    className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5"
                  >
                    <div
                      style={{ color: skin.accentBg }}
                      className="mb-2.5 text-[10px] font-extrabold uppercase tracking-widest"
                    >
                      {group.groupTitle}
                    </div>
                    <ul className="space-y-1">
                      {group.items.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => handleSelectLeaf(item)}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-white hover:font-semibold hover:text-slate-950 hover:shadow-2xs"
                          >
                            <span>{item.label}</span>
                            <ChevronRight className="h-3 w-3 text-slate-300" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
          </div>
        </div>
      ) : null}
      </nav>
    </>
  );
};
