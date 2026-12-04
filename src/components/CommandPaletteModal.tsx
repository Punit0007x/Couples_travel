import React, { useEffect, useRef, useState } from 'react';
import {
  Search,
  MapPin,
  Sparkles,
  CalendarPlus,
  Printer,
  Moon,
  Sun,
  Compass,
} from 'lucide-react';
import { Destination } from '../types';
import { MainTab } from '../hooks/useTripPlanner';

interface CommandPaletteModalProps {
  open: boolean;
  onClose: () => void;
  destinations: Destination[];
  onSelectDestination: (id: string) => void;
  onSelectTab: (tab: MainTab) => void;
  onOpenAutoPlan: () => void;
  onExportIcs: () => void;
  onPrintPdf: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  open,
  onClose,
  destinations,
  onSelectDestination,
  onSelectTab,
  onOpenAutoPlan,
  onExportIcs,
  onPrintPdf,
  darkMode,
  onToggleDarkMode,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setTimeout(() => inputRef.current?.focus(), 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();

  const actions = [
    {
      id: 'act-auto',
      label: 'Smart Auto-Plan Under Budget',
      hint: 'Action',
      Icon: Sparkles,
      run: () => {
        onClose();
        onOpenAutoPlan();
      },
    },
    {
      id: 'act-ics',
      label: 'Export Trip to Calendar (.ics)',
      hint: 'Export',
      Icon: CalendarPlus,
      run: () => {
        onExportIcs();
        onClose();
      },
    },
    {
      id: 'act-pdf',
      label: 'Print / Save PDF Itinerary',
      hint: 'Export',
      Icon: Printer,
      run: () => {
        onClose();
        onPrintPdf();
      },
    },
    {
      id: 'act-theme',
      label: darkMode ? 'Switch to Rosewater Day Mode' : 'Switch to Candlelight Dark Mode',
      hint: 'Theme',
      Icon: darkMode ? Sun : Moon,
      run: () => {
        onToggleDarkMode();
        onClose();
      },
    },
    ...(
      [
        { id: 'itinerary', label: 'Go to Our Story (Itinerary)' },
        { id: 'couples', label: 'Go to Couples Joining' },
        { id: 'activities', label: 'Go to Date Ideas' },
        { id: 'stays', label: 'Go to Romantic Stays & Flights' },
        { id: 'essentials', label: 'Go to Dining & Packing' },
      ] as { id: MainTab; label: string }[]
    ).map((t) => ({
      id: `tab-${t.id}`,
      label: t.label,
      hint: 'Tab',
      Icon: Compass,
      run: () => {
        onSelectTab(t.id);
        onClose();
      },
    })),
    ...destinations.map((d) => ({
      id: `dest-${d.id}`,
      label: `${d.name}, ${d.country}`,
      hint: `${d.romanceScore}% Romance`,
      Icon: MapPin,
      run: () => {
        onSelectDestination(d.id);
        onClose();
      },
    })),
  ].filter((item) => !q || item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q));

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 p-4 pt-20 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick command palette"
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-pink-200 bg-white shadow-2xl dark:border-rose-900 dark:bg-[#220B17]"
      >
        <div className="flex items-center gap-2.5 border-b border-pink-100 px-4 py-3 dark:border-rose-900">
          <Search className="h-4 w-4 text-rose-600" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to Udaipur, Santorini, Auto-Plan, .ics, Dark mode..."
            aria-label="Command palette search"
            className="w-full bg-transparent text-sm text-ink placeholder-hint focus:outline-none dark:text-rose-50"
          />
          <kbd className="rounded-md border border-pink-200 px-1.5 py-0.5 font-mono text-[10px] text-subtle">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 space-y-1 overflow-y-auto p-2">
          {actions.length === 0 ? (
            <p className="py-6 text-center text-xs text-subtle">No matching commands.</p>
          ) : (
            actions.map((item) => {
              const Icon = item.Icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.run}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition hover:bg-pink-50 dark:hover:bg-rose-950/60"
                >
                  <span className="flex items-center gap-2.5 font-semibold text-ink dark:text-rose-50">
                    <Icon className="h-4 w-4 text-rose-600" aria-hidden="true" />
                    {item.label}
                  </span>
                  <span className="font-mono text-[10px] text-subtle">{item.hint}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
