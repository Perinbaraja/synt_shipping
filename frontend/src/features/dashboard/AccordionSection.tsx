import React from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useThemeStore } from '../../stores/useThemeStore';

interface AccordionSectionProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  level?: 1 | 2 | 3 | 4;
  children: React.ReactNode;
}

export const AccordionSection: React.FC<AccordionSectionProps> = ({
  title,
  isOpen,
  onToggle,
  level = 1,
  children,
}) => {
  const skin = useThemeStore((s) => s.getActiveSkin());

  if (level === 1) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          className="flex w-full items-center justify-between bg-slate-50/70 px-5 py-3.5 text-left transition-colors hover:bg-slate-100/70"
        >
          <span className="flex items-center gap-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-900">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: skin.accentBg }}
            />
            {title}
          </span>
          <span className="rounded-lg bg-white p-1 text-slate-500 ring-1 ring-slate-200">
            {isOpen ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </span>
        </button>

        {isOpen ? (
          <div className="border-t border-slate-100 p-4 sm:p-5">{children}</div>
        ) : null}
      </div>
    );
  }

  const levelBg =
    level === 2
      ? 'bg-slate-50 hover:bg-slate-100/80 text-slate-800'
      : level === 3
        ? 'bg-white hover:bg-slate-50 text-slate-700'
        : 'bg-slate-50/50 hover:bg-slate-100/60 text-slate-700';

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-xs font-bold tracking-wide transition-colors ${levelBg}`}
      >
        <span className="flex items-center gap-2">
          <span
            className="h-1.5 w-1.5 rounded-full opacity-75"
            style={{ backgroundColor: skin.accentBg }}
          />
          {title}
        </span>
        {isOpen ? (
          <ChevronDown
            className="h-4 w-4 shrink-0"
            style={{ color: skin.accentBg }}
          />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
        )}
      </button>

      {isOpen ? (
        <div className="border-t border-slate-100 p-3 sm:p-4">{children}</div>
      ) : null}
    </div>
  );
};
