import React, { useState, useRef, useEffect } from 'react';
import {
  Heart,
  Search,
  Bookmark,
  Moon,
  Sun,
  Wand2,
  PiggyBank,
  SlidersHorizontal,
  Menu,
  X,
} from 'lucide-react';
import {
  BudgetMode,
  CurrencyCode,
  SavedTripPlan,
} from '../types';
import { formatMoney } from '../utils/format';

export type AppMode = 'discover' | 'post' | 'planner';

interface SearchHeaderProps {
  appMode: AppMode;
  onChangeMode: (mode: AppMode) => void;
  deckCount: number;
  onOpenCommandPalette: () => void;
  onOpenAutoPlan: () => void;
  budgetMode: BudgetMode;
  onChangeBudgetMode: (mode: BudgetMode) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  savedTrips: SavedTripPlan[];
  onLoadSavedTrip: (plan: SavedTripPlan) => void;
  onDeleteSavedTrip: (id: string) => void;
}

export const SearchHeader: React.FC<SearchHeaderProps> = ({
  appMode,
  onChangeMode,
  deckCount,
  onOpenCommandPalette,
  onOpenAutoPlan,
  budgetMode,
  onChangeBudgetMode,
  darkMode,
  onToggleDarkMode,
  currency,
  onChangeCurrency,
  savedTrips,
  onLoadSavedTrip,
  onDeleteSavedTrip,
}) => {
  const [savedOpen, setSavedOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const savedRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (savedRef.current && !savedRef.current.contains(e.target as Node)) {
        setSavedOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSavedOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 px-3 pt-2.5 sm:px-6 sm:pt-3">
      <div className="mx-auto flex h-13 max-w-6xl items-center justify-between gap-4 rounded-full border border-pink-200/80 bg-white/88 px-3.5 shadow-[0_8px_28px_rgba(225,29,72,0.08)] backdrop-blur-xl dark:border-rose-900/60 dark:bg-[#29101D]/90 sm:h-14 sm:px-5">
        {/* 1. Left: Clean Brand */}
        <button
          type="button"
          onClick={() => onChangeMode('discover')}
          className="flex cursor-pointer items-center gap-2.5 text-left"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-rose-500 to-pink-600 text-white shadow-xs">
            <Heart className="animate-heartbeat h-3.5 w-3.5 fill-current" aria-hidden="true" />
          </span>
          <span className="font-editorial text-lg font-bold tracking-tight text-ink sm:text-xl">
            DuoVoyage
          </span>
        </button>

        {/* 2. Center: Clean Editorial Underline/Text Navigation (Desktop) */}
        <nav
          aria-label="Primary sections"
          className="hidden items-center gap-1 md:flex"
        >
          {(
            [
              { id: 'discover', label: 'Swipe Trips', count: deckCount },
              { id: 'post', label: 'Post Card' },
              { id: 'planner', label: 'Trip Planner' },
            ] as { id: AppMode; label: string; count?: number }[]
          ).map((item) => {
            const active = appMode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onChangeMode(item.id)}
                className={`relative cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-pink-50 text-rose-700'
                    : 'text-muted hover:bg-pink-50/40 hover:text-ink'
                }`}
              >
                <span>{item.label}</span>
                {item.count !== undefined && (
                  <span className="ml-1.5 font-mono text-[10px] text-rose-500">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* 3. Right: Just 2 Clean Controls (Saved + Preferences Menu) */}
        <div className="flex items-center gap-1.5">
          {/* Saved Trips */}
          <div className="relative" ref={savedRef}>
            <button
              type="button"
              aria-expanded={savedOpen}
              aria-haspopup="true"
              aria-label="Saved trips"
              onClick={() => {
                setMenuOpen(false);
                setSavedOpen((o) => !o);
              }}
              className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-ink transition hover:bg-pink-50"
            >
              <Bookmark className="h-4 w-4 text-rose-600" aria-hidden="true" />
              <span className="hidden sm:inline">Saved</span>
              {savedTrips.length > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] text-white">
                  {savedTrips.length}
                </span>
              )}
            </button>

            {savedOpen && (
              <div
                role="region"
                aria-label="Saved couple trips"
                className="absolute right-0 z-50 mt-3 w-72 rounded-2xl border border-rose-200 bg-white p-4 shadow-2xl sm:w-80"
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <h2 className="font-editorial text-sm font-bold text-ink">
                    Saved Love Trips
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSavedOpen(false)}
                    className="cursor-pointer rounded-md px-1.5 py-0.5 text-xs text-subtle hover:text-rose-700"
                  >
                    Close
                  </button>
                </div>
                {savedTrips.length === 0 ? (
                  <p className="py-4 text-center text-xs text-subtle">
                    No saved trips yet. Save a custom plan from Trip Planner.
                  </p>
                ) : (
                  <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                    {savedTrips.map((plan) => (
                      <div
                        key={plan.id}
                        className="rounded-xl border border-rose-100 bg-rose-50/30 p-3 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-semibold text-ink">
                              {plan.destinationName} ({plan.nights}N)
                            </div>
                            <div className="text-[11px] text-subtle">{plan.stayName}</div>
                            <div className="mt-1 font-mono text-[11px] font-semibold text-rose-700">
                              {formatMoney(plan.totalCostINR, currency)}
                            </div>
                          </div>
                          <div className="flex flex-col gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onLoadSavedTrip(plan);
                                setSavedOpen(false);
                              }}
                              className="cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
                            >
                              Open
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteSavedTrip(plan.id)}
                              className="cursor-pointer text-[10px] text-subtle hover:text-red-600"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Clean Tools & Preferences Popover */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-haspopup="true"
              aria-label="Trip tools and settings"
              onClick={() => {
                setSavedOpen(false);
                setMenuOpen((o) => !o);
              }}
              className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition ${
                budgetMode === 'pocket'
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                  : 'border-pink-200 bg-pink-50/50 text-ink hover:bg-pink-100'
              }`}
            >
              {menuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {budgetMode === 'pocket' ? 'Pocket On' : 'Menu'}
              </span>
            </button>

            {menuOpen && (
              <div
                role="region"
                aria-label="Trip preferences and quick tools"
                className="absolute right-0 z-50 mt-3 w-72 space-y-2 rounded-2xl border border-pink-200 bg-white p-3.5 shadow-2xl"
              >
                <div className="px-1 text-[10px] font-bold uppercase tracking-wider text-subtle">
                  Quick Tools
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onOpenAutoPlan();
                    setMenuOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700"
                >
                  <span className="flex items-center gap-2">
                    <Wand2 className="h-4 w-4" aria-hidden="true" />
                    Smart Auto-Plan
                  </span>
                  <span className="text-[10px] text-pink-100">Under Budget</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onOpenCommandPalette();
                    setMenuOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-pink-100 px-3 py-2 text-xs font-semibold text-ink hover:bg-pink-50"
                >
                  <span className="flex items-center gap-2">
                    <Search className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                    Quick Jump
                  </span>
                  <kbd className="font-mono text-[10px] text-subtle">⌘K</kbd>
                </button>

                <div className="my-1 border-t border-pink-100 pt-2">
                  <div className="mb-1.5 px-1 text-[10px] font-bold uppercase tracking-wider text-subtle">
                    Preferences
                  </div>

                  {/* Low Budget Switch */}
                  <button
                    type="button"
                    aria-pressed={budgetMode === 'pocket'}
                    onClick={() =>
                      onChangeBudgetMode(budgetMode === 'pocket' ? 'standard' : 'pocket')
                    }
                    className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-ink hover:bg-pink-50"
                  >
                    <span className="flex items-center gap-2">
                      <PiggyBank className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      Low-Budget Mode
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        budgetMode === 'pocket'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-pink-100 text-muted'
                      }`}
                    >
                      {budgetMode === 'pocket' ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  {/* Candlelight Dark Mode */}
                  <button
                    type="button"
                    aria-pressed={darkMode}
                    onClick={onToggleDarkMode}
                    className="flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-ink hover:bg-pink-50"
                  >
                    <span className="flex items-center gap-2">
                      {darkMode ? (
                        <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                      ) : (
                        <Moon className="h-4 w-4 text-rose-600" aria-hidden="true" />
                      )}
                      Candlelight Mode
                    </span>
                    <span className="text-[11px] text-subtle">
                      {darkMode ? 'Dark' : 'Light'}
                    </span>
                  </button>

                  {/* Currency Toggle */}
                  <div className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-ink">
                    <span className="flex items-center gap-2">
                      <SlidersHorizontal className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                      Currency
                    </span>
                    <div
                      role="group"
                      aria-label="Display currency"
                      className="flex rounded-full border border-pink-200 bg-pink-50/40 p-0.5"
                    >
                      {(['INR', 'USD'] as CurrencyCode[]).map((code) => (
                        <button
                          key={code}
                          type="button"
                          aria-pressed={currency === code}
                          onClick={() => onChangeCurrency(code)}
                          className={`cursor-pointer rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                            currency === code ? 'bg-plum-950 text-white' : 'text-muted'
                          }`}
                        >
                          {code}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
