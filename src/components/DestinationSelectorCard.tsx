import React from 'react';
import {
  MapPin,
  PlaneTakeoff,
  Calendar,
  Sparkles,
  LayoutGrid,
  ChevronRight,
} from 'lucide-react';
import {
  CoupleVibe,
  DepartureCity,
  Destination,
} from '../types';
import { COUPLE_VIBES, DEPARTURE_CITIES } from '../data/destinations';
import { PhotoFrame } from './PhotoFrame';

interface DestinationSelectorCardProps {
  destinations: Destination[];
  selectedDestination: Destination;
  onSelectDestination: (id: string) => void;
  onOpenGallery: () => void;
  exploreBtnRef?: React.RefObject<HTMLButtonElement | null>;
  departureCity: DepartureCity;
  onChangeDeparture: (city: DepartureCity) => void;
  nights: number;
  onChangeNights: (nights: number) => void;
  selectedVibe: CoupleVibe;
  onChangeVibe: (vibe: CoupleVibe) => void;
}

export const DestinationSelectorCard: React.FC<DestinationSelectorCardProps> = ({
  destinations,
  selectedDestination,
  onSelectDestination,
  onOpenGallery,
  exploreBtnRef,
  departureCity,
  onChangeDeparture,
  nights,
  onChangeNights,
  selectedVibe,
  onChangeVibe,
}) => {
  return (
    <section
      aria-label="Destination and trip settings"
      className="rounded-3xl border border-pink-200/80 bg-white p-4 shadow-[0_6px_24px_rgba(225,29,72,0.05)] sm:p-5"
    >
      {/* Top Row: Visual Selected Escape + Horizontal Quick Destination Chips */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3.5">
          <PhotoFrame
            src={selectedDestination.heroImage}
            alt={selectedDestination.name}
            className="h-14 w-16 shrink-0 rounded-2xl shadow-xs"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-600">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              Selected Destination
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-editorial text-xl font-bold text-ink">
                {selectedDestination.name}, {selectedDestination.country}
              </span>
              <button
                ref={exploreBtnRef}
                type="button"
                onClick={onOpenGallery}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-pink-200 bg-pink-50/70 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 transition hover:bg-pink-100"
              >
                <LayoutGrid className="h-3 w-3" aria-hidden="true" />
                Change Place
                <ChevronRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Clean 3-Control Concierge Strip (stacks nicely on mobile 2x2 / 1-col!) */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:w-auto lg:min-w-[540px]">
          <label className="flex items-center gap-2 rounded-2xl border border-pink-100 bg-pink-50/30 px-3 py-2">
            <PlaneTakeoff className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-subtle">
                From
              </div>
              <select
                value={departureCity}
                onChange={(e) => onChangeDeparture(e.target.value as DepartureCity)}
                className="w-full cursor-pointer bg-transparent text-xs font-bold text-ink"
              >
                {DEPARTURE_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </label>

          <div className="flex items-center justify-between rounded-2xl border border-pink-100 bg-pink-50/30 px-3 py-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-subtle">
                  Stay
                </div>
                <div className="text-xs font-bold text-ink">
                  {nights}N/{nights + 1}D
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Decrease nights"
                onClick={() => onChangeNights(Math.max(2, nights - 1))}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-pink-200 bg-white text-xs font-bold text-ink hover:bg-pink-50"
              >
                -
              </button>
              <button
                type="button"
                aria-label="Increase nights"
                onClick={() => onChangeNights(Math.min(8, nights + 1))}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-pink-200 bg-white text-xs font-bold text-ink hover:bg-pink-50"
              >
                +
              </button>
            </div>
          </div>

          <label className="col-span-2 flex items-center gap-2 rounded-2xl border border-pink-100 bg-pink-50/30 px-3 py-2 sm:col-span-1">
            <Sparkles className="h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-subtle">
                Mood
              </div>
              <select
                value={selectedVibe}
                onChange={(e) => onChangeVibe(e.target.value as CoupleVibe)}
                className="w-full cursor-pointer bg-transparent text-xs font-bold text-ink"
              >
                {COUPLE_VIBES.map((vibe) => (
                  <option key={vibe} value={vibe}>
                    {vibe}
                  </option>
                ))}
              </select>
            </div>
          </label>
        </div>
      </div>

      {/* Scrollable Destination Quick Chips */}
      <div className="mt-3 flex items-center gap-2 overflow-x-auto border-t border-pink-100 pt-3 pb-0.5">
        {destinations.map((dest) => {
          const active = dest.id === selectedDestination.id;
          return (
            <button
              key={dest.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelectDestination(dest.id)}
              className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-plum-950 text-white shadow-2xs dark:ring-1 dark:ring-rose-400/50'
                  : 'bg-pink-50/60 text-muted hover:bg-pink-100'
              }`}
            >
              <img
                src={dest.heroImage}
                alt=""
                width={18}
                height={18}
                loading="lazy"
                className="h-4.5 w-4.5 rounded-full object-cover"
              />
              <span>{dest.name}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
