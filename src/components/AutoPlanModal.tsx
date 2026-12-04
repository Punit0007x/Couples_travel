import React, { useEffect, useState } from 'react';
import { Sparkles, X, Check } from 'lucide-react';
import {
  CoupleVibe,
  CurrencyCode,
  DepartureCity,
  Destination,
} from '../types';
import { COUPLE_VIBES } from '../data/destinations';
import { formatMoney } from '../utils/format';
import { AutoPlanResult, generateAutoPlan } from '../utils/tripTools';

interface AutoPlanModalProps {
  open: boolean;
  onClose: () => void;
  destination: Destination;
  departureCity: DepartureCity;
  nights: number;
  initialVibe: CoupleVibe;
  seasonFactor: number;
  currency: CurrencyCode;
  onApply: (result: AutoPlanResult, vibe: CoupleVibe) => void;
}

export const AutoPlanModal: React.FC<AutoPlanModalProps> = ({
  open,
  onClose,
  destination,
  departureCity,
  nights,
  initialVibe,
  seasonFactor,
  currency,
  onApply,
}) => {
  const defaultBudget = destination.isInternational ? 220000 : 85000;
  const minBudget = destination.isInternational ? 70000 : 20000;
  const maxBudget = destination.isInternational ? 550000 : 250000;

  const presets = destination.isInternational
    ? [
        { label: 'Pocket (₹85k)', value: 85000 },
        { label: 'Balanced (₹1.8L)', value: 180000 },
        { label: 'Luxury (₹3.5L)', value: 350000 },
      ]
    : [
        { label: 'Tight Budget (₹25k)', value: 25000 },
        { label: 'Balanced (₹65k)', value: 65000 },
        { label: 'Luxury (₹1.4L)', value: 140000 },
      ];

  const [budgetINR, setBudgetINR] = useState(defaultBudget);
  const [vibe, setVibe] = useState<CoupleVibe>(initialVibe);

  useEffect(() => {
    setBudgetINR(destination.isInternational ? 240000 : 95000);
    setVibe(initialVibe);
  }, [destination.id, destination.isInternational, initialVibe]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const preview = generateAutoPlan({
    destination,
    departureCity,
    nights,
    maxBudgetINR: budgetINR,
    vibe,
    seasonFactor,
  });

  const stay = destination.stays.find((s) => s.id === preview.stayId) ?? destination.stays[0];
  const activityCount = Object.keys(preview.activityDays).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="autoplan-title"
        className="w-full max-w-md rounded-3xl border border-pink-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-romance text-lg leading-none text-rose-600">
              effortless magic
            </p>
            <h2 id="autoplan-title" className="font-editorial text-xl font-bold text-ink">
              Smart Auto-Plan for {destination.name}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close auto-plan dialog"
            onClick={onClose}
            className="cursor-pointer rounded-full p-1.5 text-subtle hover:bg-pink-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-1 text-xs text-subtle">
          Set your budget for {nights} nights from {departureCity.split(' ')[0]} and we’ll pick the best stay, flight & balanced date ideas.
        </p>

        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setBudgetINR(p.value)}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                  budgetINR === p.value
                    ? 'bg-plum-950 text-white'
                    : 'border border-pink-200 bg-pink-50/40 text-muted hover:bg-pink-100'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-ink">
              <label htmlFor="autoplan-budget">Target Budget (for 2)</label>
              <span className="font-mono text-rose-700">
                {formatMoney(budgetINR, currency)}
              </span>
            </div>
            <input
              id="autoplan-budget"
              type="range"
              min={minBudget}
              max={maxBudget}
              step={5000}
              value={budgetINR}
              onChange={(e) => setBudgetINR(Number(e.target.value))}
              className="mt-2 w-full cursor-pointer accent-rose-600"
            />
          </div>

          <div>
            <label htmlFor="autoplan-vibe" className="block text-xs font-semibold text-ink">
              Preferred Couple Mood
            </label>
            <select
              id="autoplan-vibe"
              value={vibe}
              onChange={(e) => setVibe(e.target.value as CoupleVibe)}
              className="mt-1 w-full cursor-pointer rounded-xl border border-pink-200 bg-pink-50/30 px-3 py-2 text-xs font-bold text-ink"
            >
              {COUPLE_VIBES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl border border-pink-100 bg-pink-50/50 p-4 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-rose-700">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Suggested Match
            </div>
            <p className="mt-1.5 text-ink">
              <strong>Stay:</strong> {stay.name} ({stay.tier})
            </p>
            <p className="mt-0.5 text-ink">
              <strong>Dates & Experiences:</strong> {activityCount} curated activities across {nights + 1} days
            </p>
            <p className="mt-1 font-mono text-sm font-bold text-rose-700">
              Est. Total: {formatMoney(preview.estimatedTotalINR, currency)}
            </p>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-pink-200 px-4 py-2 text-xs font-semibold text-muted hover:bg-pink-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(preview, vibe);
              onClose();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            Apply Auto-Plan
          </button>
        </div>
      </div>
    </div>
  );
};
