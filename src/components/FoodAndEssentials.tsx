import React from 'react';
import {
  Utensils,
  Camera,
  CheckSquare,
  Square,
  Info,
  Sparkles,
  Sun,
  Plus,
} from 'lucide-react';
import { CurrencyCode, Destination } from '../types';
import { formatMoney } from '../utils/format';
import { PACKING_TEMPLATES } from '../data/stopoverExtensions';

interface FoodAndEssentialsProps {
  destination: Destination;
  currency: CurrencyCode;
  checkedPacking: Record<string, boolean>;
  onTogglePackItem: (item: string) => void;
  customPackingItems: string[];
  onApplyPackingTemplate: (items: string[]) => void;
}

export const FoodAndEssentials: React.FC<FoodAndEssentialsProps> = ({
  destination,
  currency,
  checkedPacking,
  onTogglePackItem,
  customPackingItems,
  onApplyPackingTemplate,
}) => {
  const allPackingItems = Array.from(
    new Set([...destination.packingEssentials, ...customPackingItems])
  );
  return (
    <div className="animate-panel-enter space-y-6">
      {/* Romantic Dining Spots */}
      <section className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <Utensils className="h-5 w-5 text-rose-600" aria-hidden="true" />
          <h2 className="font-editorial text-xl font-bold text-ink">
            Date-Night Dining & Cafés
          </h2>
        </div>
        <p className="mt-0.5 text-xs text-subtle">
          Curated spots for sunset cocktails, local flavors, and unforgettable tables for two.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {destination.diningSpots.map((spot) => (
            <div
              key={spot.id}
              className="rounded-2xl border border-rose-100 bg-[#FFFCFA] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-ink">{spot.name}</h3>
                  <p className="text-[11px] font-medium text-rose-700">
                    {spot.cuisine} • {spot.area}
                  </p>
                </div>
                <span className="rounded-lg bg-rose-50 px-2 py-1 font-mono text-xs font-bold text-rose-900">
                  ~{formatMoney(spot.priceForTwoINR, currency)}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted">
                <strong>Vibe:</strong> {spot.ambiance}
              </p>
              <p className="mt-1 text-xs text-muted">
                <strong>Must order:</strong> {spot.signatureDish}
              </p>
              <p className="mt-2 rounded-lg bg-amber-50/80 px-2.5 py-1.5 text-[11px] text-amber-950">
                <strong>Table tip:</strong> {spot.reservationTip}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Golden Hour Photo Spots */}
      <section className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2">
          <Camera className="h-5 w-5 text-amber-700" aria-hidden="true" />
          <h2 className="font-editorial text-xl font-bold text-ink">
            Couple Photo Spots & Timing
          </h2>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          {destination.photoSpots.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-amber-100 bg-amber-50/30 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-ink">{p.name}</h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 shadow-2xs">
                  <Sun className="h-3 w-3" aria-hidden="true" /> {p.bestLight}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-muted">{p.vibe}</p>
              <p className="mt-1.5 text-[11px] font-medium text-rose-800">
                Tip: {p.tip}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Packing Checklist & Couple Wisdom */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-lg font-bold text-ink">
              Shared Couple Packing List
            </h2>
            <span className="text-[11px] font-semibold text-subtle">
              {
                allPackingItems.filter(
                  (item) => checkedPacking[`${destination.id}:${item}`]
                ).length
              }{' '}
              / {allPackingItems.length} packed
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-subtle">
              Templates:
            </span>
            {PACKING_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onApplyPackingTemplate(tpl.items)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-pink-200 bg-pink-50/50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-800 hover:bg-pink-100"
              >
                <Plus className="h-2.5 w-2.5" aria-hidden="true" />
                {tpl.label}
              </button>
            ))}
          </div>

          <div className="mt-3 space-y-2">
            {allPackingItems.map((item) => {
              const key = `${destination.id}:${item}`;
              const checked = Boolean(checkedPacking[key]);
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => onTogglePackItem(key)}
                  className={`flex w-full cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs transition ${
                    checked
                      ? 'border-emerald-200 bg-emerald-50/50 text-emerald-900 line-through'
                      : 'border-rose-100 bg-[#FFFCFA] text-ink hover:border-rose-300'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Square className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" aria-hidden="true" />
                  )}
                  <span>{item}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-rose-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-rose-600" aria-hidden="true" />
            <h2 className="font-editorial text-lg font-bold text-ink">
              Before You Go • Couple Notes
            </h2>
          </div>
          <div className="mt-3 space-y-2.5 text-xs text-muted">
            <div className="rounded-xl bg-rose-50/60 p-3">
              <strong className="text-ink">Visa / ID:</strong> {destination.visaInfo}
            </div>
            <div className="rounded-xl bg-amber-50/60 p-3">
              <strong className="text-ink">Money & Payments:</strong>{' '}
              {destination.currencyNote}
            </div>
            <ul className="space-y-1.5 pt-1">
              {destination.coupleTips.map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};
