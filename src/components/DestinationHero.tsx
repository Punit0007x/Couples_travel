import React, { useEffect, useMemo, useState } from 'react';
import {
  Sun,
  Sunset,
  Calendar,
  MapPin,
  BedDouble,
  Utensils,
  Camera,
  Navigation,
  ArrowUpRight,
  Map as MapIcon,
  X,
} from 'lucide-react';
import { CoupleTraveler, Destination, MapSpot } from '../types';
import { LovePostmarkStamp } from './RomanticIllustrations';

interface DestinationHeroProps {
  destination: Destination;
  selectedActivityStops: { spotId: string; day: number }[];
  onJumpToActivities: () => void;
  couplesGoingCount: number;
  couplesPreview: CoupleTraveler[];
  joinedTripTitle?: string;
  onJumpToCouples: () => void;
}

const SPOT_STYLES: Record<
  MapSpot['type'],
  { bg: string; label: string; Icon: React.FC<{ className?: string }> }
> = {
  stay: { bg: 'bg-rose-600', label: 'Stay Zone', Icon: BedDouble },
  activity: { bg: 'bg-amber-600', label: 'Activity', Icon: Navigation },
  dining: { bg: 'bg-emerald-600', label: 'Dining', Icon: Utensils },
  viewpoint: { bg: 'bg-indigo-600', label: 'Viewpoint', Icon: Camera },
};

export const DestinationHero: React.FC<DestinationHeroProps> = ({
  destination,
  selectedActivityStops,
  onJumpToActivities,
  couplesGoingCount,
  couplesPreview,
  joinedTripTitle,
  onJumpToCouples,
}) => {
  const [showMap, setShowMap] = useState(false);
  const [activeSpot, setActiveSpot] = useState<MapSpot | null>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setActiveSpot(destination.mapSpots[0] ?? null);
    setImgError(false);
  }, [destination]);

  const routeNodes = useMemo(() => {
    const spotById = new Map(destination.mapSpots.map((s) => [s.id, s]));
    const staySpot = destination.mapSpots.find((s) => s.type === 'stay');
    const ordered: MapSpot[] = staySpot ? [staySpot] : [];
    for (const stop of selectedActivityStops) {
      const spot = spotById.get(stop.spotId);
      if (spot && ordered[ordered.length - 1]?.id !== spot.id) {
        ordered.push(spot);
      }
    }
    return ordered;
  }, [destination.mapSpots, selectedActivityStops]);

  const spotDayBadge = useMemo(() => {
    const map = new Map<string, number>();
    for (const stop of selectedActivityStops) {
      if (!map.has(stop.spotId)) {
        map.set(stop.spotId, stop.day);
      }
    }
    return map;
  }, [selectedActivityStops]);

  return (
    <section className="space-y-4">
      {/* Magazine Romantic Editorial Hero */}
      <div className="relative overflow-hidden rounded-3xl border border-pink-200/80 bg-plum-950 text-white shadow-[0_14px_40px_rgba(225,29,72,0.14)]">
        {!imgError && (
          <img
            key={destination.id}
            src={destination.heroImage}
            alt={`${destination.name}, ${destination.country}`}
            width={1400}
            height={800}
            fetchPriority="high"
            onError={() => setImgError(true)}
            className="absolute inset-0 h-full w-full object-cover opacity-75"
          />
        )}
        <div
          className="absolute inset-0 bg-linear-to-r from-[#4A0D29]/88 via-rose-950/50 to-pink-900/20"
        />
        <LovePostmarkStamp className="absolute -bottom-6 -right-4 z-10 h-36 w-36 -rotate-12 text-pink-200/20 sm:h-44 sm:w-44" />

        <div className="relative z-10 flex min-h-[290px] flex-col justify-between p-6 sm:min-h-[330px] sm:p-10">
          {/* Top Row: Eyebrow + Interactive Action Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-rose-200">
              <MapPin className="h-3.5 w-3.5 text-rose-300" aria-hidden="true" />
              {destination.region} · {destination.country}
            </span>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-expanded={showMap}
                onClick={() => setShowMap((s) => !s)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/25 bg-black/35 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-black/55"
              >
                <MapIcon className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                {showMap ? 'Hide Route Map' : 'View Route Map'}
              </button>

              <button
                type="button"
                onClick={onJumpToCouples}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-pink-300/50 bg-rose-950/50 py-1 pl-1.5 pr-3 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-rose-900/75"
              >
                <span className="flex -space-x-1.5">
                  {couplesPreview.slice(0, 3).map((c) => (
                    <span
                      key={c.id}
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-white ring-1 ring-pink-200/40 ${c.avatarColor}`}
                    >
                      {c.initials}
                    </span>
                  ))}
                </span>
                <span>
                  {joinedTripTitle
                    ? `Together: ${joinedTripTitle}`
                    : `${couplesGoingCount} Couples Joining`}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-pink-300" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Center Title Block with Script Love Flourish */}
          <div className="my-5 max-w-2xl">
            <p className="font-romance text-2xl text-pink-200 sm:text-3xl">
              A love letter to
            </p>
            <h1 className="font-editorial text-4xl font-bold tracking-tight text-white sm:text-6xl">
              {destination.name}
            </h1>
            <p className="mt-2.5 text-base leading-relaxed text-pink-100/95 sm:text-lg">
              {destination.tagline}
            </p>
          </div>

          {/* Bottom Clean Telemetry Line */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-4 text-xs text-rose-100">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-rose-300" aria-hidden="true" />
                Best Season: <strong className="text-white">{destination.bestMonths}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sun className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                <strong className="text-white">{destination.avgTemp}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sunset className="h-3.5 w-3.5 text-orange-300" aria-hidden="true" />
                Sunset <strong className="font-mono text-white">{destination.sunsetTime}</strong>
              </span>
            </div>

            <span className="font-mono text-xs font-bold text-pink-200">
              {destination.romanceScore}% Romance Score
            </span>
          </div>
        </div>
      </div>

      {/* Expandable Route Map Drawer (hidden by default so hero breathes!) */}
      {showMap && (
        <div className="animate-panel-enter rounded-3xl border border-rose-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2 pb-3">
            <div>
              <h2 className="font-editorial text-lg font-bold text-ink">
                {destination.name} Exploration Route
              </h2>
              <p className="text-xs text-subtle">
                {activeSpot
                  ? `${activeSpot.name} (${activeSpot.zone}) — ${SPOT_STYLES[activeSpot.type].label}`
                  : 'Tap any pin to inspect stops along your planned days'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onJumpToActivities}
                className="cursor-pointer rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                + Add Stops
              </button>
              <button
                type="button"
                aria-label="Close route map"
                onClick={() => setShowMap(false)}
                className="cursor-pointer rounded-full p-1.5 text-subtle hover:bg-rose-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="relative h-56 w-full overflow-hidden rounded-2xl border border-rose-100 bg-rose-50/35">
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M-5,72 Q35,54 62,72 T105,58"
                fill="none"
                stroke="#F472B6"
                strokeOpacity="0.22"
                strokeWidth="0.6"
              />
              {routeNodes.map((spot, idx) => {
                if (idx === 0) return null;
                const prev = routeNodes[idx - 1];
                return (
                  <line
                    key={`${prev.id}-${spot.id}-${idx}`}
                    x1={prev.x}
                    y1={prev.y}
                    x2={spot.x}
                    y2={spot.y}
                    stroke="#BE185D"
                    strokeOpacity="0.6"
                    strokeWidth="1"
                    strokeDasharray="2.5 2"
                  />
                );
              })}
            </svg>

            {destination.mapSpots.map((spot) => {
              const style = SPOT_STYLES[spot.type];
              const dayNum = spotDayBadge.get(spot.id);
              const isSelected = spot.type === 'stay' || dayNum !== undefined;
              const isActive = activeSpot?.id === spot.id;
              const Icon = style.Icon;

              return (
                <button
                  key={spot.id}
                  type="button"
                  aria-label={`${spot.name} (${spot.zone})`}
                  onMouseEnter={() => setActiveSpot(spot)}
                  onFocus={() => setActiveSpot(spot)}
                  onClick={() => setActiveSpot(spot)}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:z-20 hover:scale-110"
                >
                  <span
                    className={`relative flex h-8 w-8 items-center justify-center rounded-full text-white shadow-sm ring-3 transition ${
                      isSelected ? style.bg : 'bg-slate-400'
                    } ${isActive ? 'ring-amber-300 scale-115' : 'ring-white'}`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {dayNum !== undefined && (
                      <span className="absolute -right-2 -top-1.5 rounded-full bg-ink px-1 font-mono text-[8px] font-bold text-white">
                        D{dayNum}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
