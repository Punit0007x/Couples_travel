import React, { useMemo, useRef, useState } from 'react';
import {
  Sparkles,
  Check,
  MapPin,
  Calendar,
  Heart,
  Users,
  Plus,
} from 'lucide-react';
import {
  BudgetTier,
  CoupleVibe,
  CurrencyCode,
  Destination,
  PlannedTripCard,
} from '../types';
import { COUPLE_VIBES } from '../data/destinations';
import { effectiveActivityPrice, formatMoney } from '../utils/format';
import { PhotoFrame } from './PhotoFrame';

interface CreateTripCardStudioProps {
  destinations: Destination[];
  defaultDestinationId: string;
  defaultCoupleNames: string;
  defaultCity: string;
  currency: CurrencyCode;
  onPublishCard: (card: PlannedTripCard) => void;
}

const AVATAR_COLORS = [
  'bg-rose-600',
  'bg-pink-600',
  'bg-emerald-600',
  'bg-amber-700',
  'bg-indigo-600',
];

export const CreateTripCardStudio: React.FC<CreateTripCardStudioProps> = ({
  destinations,
  defaultDestinationId,
  defaultCoupleNames,
  defaultCity,
  currency,
  onPublishCard,
}) => {
  const [destinationId, setDestinationId] = useState(defaultDestinationId);
  const destination = useMemo(
    () => destinations.find((d) => d.id === destinationId) ?? destinations[0],
    [destinations, destinationId]
  );

  const [coupleNames, setCoupleNames] = useState(
    defaultCoupleNames === 'You & Partner' ? 'Riya & Kabir' : defaultCoupleNames
  );
  const [coupleAges, setCoupleAges] = useState('27 & 28');
  const [coupleCity, setCoupleCity] = useState(defaultCity.split(' ')[0]);
  const [title, setTitle] = useState(`Sunset Boats, Hidden Cafés & Slow Walks`);
  const [datesLabel, setDatesLabel] = useState('Feb 14 – Feb 18');
  const [nights, setNights] = useState(destination.recommendedNights);
  const [vibe, setVibe] = useState<Exclude<CoupleVibe, 'All Vibes'>>('Romantic Escape');
  const [stayId, setStayId] = useState(destination.stays[0].id);
  const [flightId, setFlightId] = useState(() => {
    const match = destination.flights.find((f) =>
      f.recommendedFor?.toLowerCase().includes(defaultCity.split(' ')[0].toLowerCase())
    );
    return match?.id ?? destination.flights[0].id;
  });
  const [selectedActivityIds, setSelectedActivityIds] = useState<string[]>(
    destination.activities.slice(0, 3).map((a) => a.id)
  );
  const [customStop, setCustomStop] = useState('');
  const [customStopsList, setCustomStopsList] = useState<string[]>([]);
  const [coupleBio, setCoupleBio] = useState(
    'Easygoing couple who love golden-hour views, local street food, and meeting fun couples to split excursions.'
  );
  const [lookingFor, setLookingFor] = useState(
    '2–3 friendly couples to split sunset boats, local cabs & double-date dinners!'
  );
  const [maxCouples, setMaxCouples] = useState(4);
  const [errors, setErrors] = useState<{ title?: string; dates?: string; names?: string }>({});
  const errorBoxRef = useRef<HTMLDivElement>(null);

  const handleDestinationChange = (newId: string) => {
    setDestinationId(newId);
    const nextDest = destinations.find((d) => d.id === newId) ?? destinations[0];
    setNights(nextDest.recommendedNights);
    setStayId(nextDest.stays[0].id);
    const cityMatch = nextDest.flights.find((f) =>
      f.recommendedFor?.toLowerCase().includes(coupleCity.trim().toLowerCase())
    );
    setFlightId(cityMatch?.id ?? nextDest.flights[0].id);
    setSelectedActivityIds(nextDest.activities.slice(0, 3).map((a) => a.id));
    setCustomStopsList([]);
  };

  const toggleActivity = (id: string) => {
    setSelectedActivityIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAddCustomStop = () => {
    const trimmed = customStop.trim();
    if (!trimmed) return;
    if (!customStopsList.includes(trimmed)) {
      setCustomStopsList((prev) => [...prev, trimmed]);
    }
    setCustomStop('');
  };

  const selectedStay =
    destination.stays.find((s) => s.id === stayId) ?? destination.stays[0];
  const selectedFlight =
    destination.flights.find((f) => f.id === flightId) ?? destination.flights[0];
  const chosenActivities = destination.activities.filter((a) =>
    selectedActivityIds.includes(a.id)
  );

  const estimatedPerCoupleINR = useMemo(() => {
    const stayCost = selectedStay.pricePerNightINR * nights;
    const flightCost = selectedFlight?.priceForTwoINR ?? 0;
    const actCost = chosenActivities.reduce(
      (sum, a) => sum + effectiveActivityPrice(a.priceForTwoINR, true),
      0
    );
    const diningFactor = selectedStay.tier === 'Budget Cozy' ? 0.45 : 0.8;
    const diningCost = Math.round(destination.dailyDiningEstimateINR * diningFactor) * (nights + 1);
    return stayCost + flightCost + actCost + diningCost;
  }, [selectedStay, nights, selectedFlight, chosenActivities, destination.dailyDiningEstimateINR]);

  const spotsPreview = useMemo(() => {
    const mapNames = destination.mapSpots.slice(0, 3).map((s) => s.name);
    return Array.from(new Set([...customStopsList, ...mapNames])).slice(0, 5);
  }, [destination.mapSpots, customStopsList]);

  const initials = coupleNames
    .split(/&|\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('') || 'YC';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { title?: string; dates?: string; names?: string } = {};
    if (!coupleNames.trim()) nextErrors.names = 'Enter your couple names.';
    if (!title.trim()) nextErrors.title = 'Give your trip card a catchy title.';
    if (!datesLabel.trim()) nextErrors.dates = 'Enter your travel dates.';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setTimeout(() => errorBoxRef.current?.focus(), 0);
      return;
    }

    const newCard: PlannedTripCard = {
      id: `trip-card-user-${Date.now()}`,
      destinationId: destination.id,
      title: title.trim(),
      coupleNames: coupleNames.trim(),
      coupleAges: coupleAges.trim() || '25–30',
      coupleCity: coupleCity.trim() || 'India',
      coupleInitials: initials,
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      coupleBio: coupleBio.trim(),
      datesLabel: datesLabel.trim(),
      nights,
      vibe,
      budgetTier: selectedStay.tier as BudgetTier,
      stayId: selectedStay.id,
      flightId: selectedFlight.id,
      activityIds:
        selectedActivityIds.length > 0
          ? selectedActivityIds
          : [destination.activities[0].id],
      customHighlights: customStopsList,
      spotsToVisit: spotsPreview,
      maxCouples,
      joinedCouplesCount: 1,
      estimatedPerCoupleINR,
      splitSavingsPercent: 28,
      lookingFor: lookingFor.trim(),
      verified: true,
      isUserCreated: true,
    };

    onPublishCard(newCard);
  };

  return (
    <div className="animate-panel-enter grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
      {/* Left Form Builder (7 cols) */}
      <form
        noValidate
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-pink-200/80 bg-white p-6 shadow-sm lg:col-span-7"
      >
        <div>
          <p className="font-romance text-xl leading-none text-rose-600">
            invite fellow couples
          </p>
          <h2 className="font-editorial text-2xl font-bold text-ink">
            Create & Post Your Couple Trip Card
          </h2>
          <p className="mt-1 text-xs text-subtle">
            Pick your place, dates, stay tier & activities. Your card appears in the swipe deck for other couples to like & join!
          </p>
        </div>

        {(errors.names || errors.title || errors.dates) && (
          <div
            ref={errorBoxRef}
            role="alert"
            tabIndex={-1}
            className="rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-900"
          >
            <strong className="font-bold">Please fix these fields:</strong>
            <ul className="mt-1 list-disc pl-4">
              {errors.names && <li>{errors.names}</li>}
              {errors.title && <li>{errors.title}</li>}
              {errors.dates && <li>{errors.dates}</li>}
            </ul>
          </div>
        )}

        {/* Destination + Dates + Nights */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="post-dest" className="mb-1 block text-xs font-semibold text-ink">
              Destination
            </label>
            <select
              id="post-dest"
              value={destinationId}
              onChange={(e) => handleDestinationChange(e.target.value)}
              className="w-full cursor-pointer rounded-xl border border-pink-200 bg-pink-50/20 px-3 py-2 text-xs font-bold text-ink"
            >
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}, {d.country}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="post-dates" className="mb-1 block text-xs font-semibold text-ink">
              Travel Dates
            </label>
            <input
              id="post-dates"
              type="text"
              value={datesLabel}
              aria-invalid={Boolean(errors.dates)}
              onChange={(e) => {
                setDatesLabel(e.target.value);
                if (errors.dates && e.target.value.trim()) {
                  setErrors((p) => ({ ...p, dates: undefined }));
                }
              }}
              className="w-full rounded-xl border border-pink-200 px-3 py-2 text-xs font-medium text-ink"
            />
          </div>

          <div>
            <label htmlFor="post-nights" className="mb-1 block text-xs font-semibold text-ink">
              Nights ({nights}N/{nights + 1}D)
            </label>
            <input
              id="post-nights"
              type="range"
              min={2}
              max={8}
              value={nights}
              onChange={(e) => setNights(Number(e.target.value))}
              className="mt-2 w-full cursor-pointer accent-rose-600"
            />
          </div>
        </div>

        {/* Couple Info */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label htmlFor="post-names" className="mb-1 block text-xs font-semibold text-ink">
              Couple Names
            </label>
            <input
              id="post-names"
              type="text"
              value={coupleNames}
              aria-invalid={Boolean(errors.names)}
              onChange={(e) => {
                setCoupleNames(e.target.value);
                if (errors.names && e.target.value.trim()) {
                  setErrors((p) => ({ ...p, names: undefined }));
                }
              }}
              className="w-full rounded-xl border border-pink-200 px-3 py-2 text-xs font-medium text-ink"
            />
          </div>
          <div>
            <label htmlFor="post-ages" className="mb-1 block text-xs font-semibold text-ink">
              Ages
            </label>
            <input
              id="post-ages"
              type="text"
              value={coupleAges}
              onChange={(e) => setCoupleAges(e.target.value)}
              className="w-full rounded-xl border border-pink-200 px-3 py-2 text-xs font-medium text-ink"
            />
          </div>
          <div>
            <label htmlFor="post-city" className="mb-1 block text-xs font-semibold text-ink">
              Home City
            </label>
            <input
              id="post-city"
              type="text"
              value={coupleCity}
              onChange={(e) => setCoupleCity(e.target.value)}
              className="w-full rounded-xl border border-pink-200 px-3 py-2 text-xs font-medium text-ink"
            />
          </div>
        </div>

        {/* Trip Title + Vibe + Group Size */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="post-title" className="mb-1 block text-xs font-semibold text-ink">
              Trip Card Headline
            </label>
            <input
              id="post-title"
              type="text"
              value={title}
              aria-invalid={Boolean(errors.title)}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title && e.target.value.trim()) {
                  setErrors((p) => ({ ...p, title: undefined }));
                }
              }}
              className="w-full rounded-xl border border-pink-200 px-3 py-2 text-xs font-medium text-ink"
            />
          </div>

          <div>
            <label htmlFor="post-vibe" className="mb-1 block text-xs font-semibold text-ink">
              Trip Mood
            </label>
            <select
              id="post-vibe"
              value={vibe}
              onChange={(e) => setVibe(e.target.value as Exclude<CoupleVibe, 'All Vibes'>)}
              className="w-full cursor-pointer rounded-xl border border-pink-200 px-3 py-2 text-xs font-bold text-ink"
            >
              {COUPLE_VIBES.filter((v) => v !== 'All Vibes').map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Stay Tier Picker */}
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-ink">
            Where You’ll Stay (Includes Budget Cozy options)
          </span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {destination.stays.map((s) => {
              const active = s.id === stayId;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStayId(s.id)}
                  className={`cursor-pointer rounded-xl border p-2.5 text-left text-xs transition ${
                    active
                      ? 'border-rose-500 bg-pink-50/70 ring-1 ring-rose-300'
                      : 'border-pink-100 hover:border-pink-300'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-ink">
                    <span>{s.tier}</span>
                    <span className="font-mono text-rose-700">
                      {formatMoney(s.pricePerNightINR, currency)}/nt
                    </span>
                  </div>
                  <div className="truncate text-[11px] text-subtle">{s.name}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Flight Picker */}
        <div>
          <label htmlFor="post-flight" className="mb-1.5 block text-xs font-semibold text-ink">
            Preferred Roundtrip Flight
          </label>
          <select
            id="post-flight"
            value={selectedFlight.id}
            onChange={(e) => setFlightId(e.target.value)}
            className="w-full cursor-pointer rounded-xl border border-pink-200 px-3 py-2 text-xs font-semibold text-ink"
          >
            {destination.flights.map((fl) => (
              <option key={fl.id} value={fl.id}>
                {fl.airline} ({fl.code}) · {fl.stops} · {formatMoney(fl.priceForTwoINR, currency)}/2
              </option>
            ))}
          </select>
        </div>

        {/* Select Activities to Include */}
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-ink">
            Things You’re Going To Do ({selectedActivityIds.length} picked)
          </span>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {destination.activities.map((act) => {
              const picked = selectedActivityIds.includes(act.id);
              return (
                <button
                  key={act.id}
                  type="button"
                  aria-pressed={picked}
                  onClick={() => toggleActivity(act.id)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                    picked
                      ? 'border-rose-400 bg-rose-50/70 font-semibold text-ink'
                      : 'border-pink-100 text-muted hover:bg-pink-50/30'
                  }`}
                >
                  <span className="truncate">{act.title}</span>
                  {picked && <Check className="h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Add Custom Spot / Activity */}
        <div>
          <label htmlFor="custom-spot" className="mb-1 block text-xs font-semibold text-ink">
            Add Custom Spot or Note (Optional)
          </label>
          <div className="flex gap-2">
            <input
              id="custom-spot"
              type="text"
              value={customStop}
              onChange={(e) => setCustomStop(e.target.value)}
              placeholder="e.g. Secret rooftop chai at sunset"
              className="flex-1 rounded-xl border border-pink-200 px-3 py-2 text-xs text-ink"
            />
            <button
              type="button"
              onClick={handleAddCustomStop}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-pink-200 bg-pink-50 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-pink-100"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add
            </button>
          </div>
        </div>

        {/* Bio + Looking For + Max Couples */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label htmlFor="post-looking" className="mb-1 block text-xs font-semibold text-ink">
              What You’re Looking For
            </label>
            <input
              id="post-looking"
              type="text"
              value={lookingFor}
              onChange={(e) => setLookingFor(e.target.value)}
              className="w-full rounded-xl border border-pink-200 px-3 py-2 text-xs text-ink"
            />
          </div>
          <div>
            <label htmlFor="post-max" className="mb-1 block text-xs font-semibold text-ink">
              Max Couples: {maxCouples}
            </label>
            <input
              id="post-max"
              type="range"
              min={2}
              max={8}
              value={maxCouples}
              onChange={(e) => setMaxCouples(Number(e.target.value))}
              className="mt-2 w-full cursor-pointer accent-rose-600"
            />
          </div>
        </div>

        <div>
          <label htmlFor="post-bio" className="mb-1 block text-xs font-semibold text-ink">
            Short Couple Intro
          </label>
          <textarea
            id="post-bio"
            rows={2}
            value={coupleBio}
            onChange={(e) => setCoupleBio(e.target.value)}
            className="w-full rounded-xl border border-pink-200 px-3 py-2 text-xs text-ink"
          />
        </div>

        <button
          type="submit"
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-rose-600 to-pink-600 py-3 text-sm font-bold text-white shadow-md shadow-pink-200 transition hover:from-rose-700 hover:to-pink-700"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Publish Couple Trip Card to Swipe Deck
        </button>
      </form>

      {/* Right Live Swipe Card Preview (5 cols) */}
      <div className="space-y-3 lg:sticky lg:top-28 lg:col-span-5">
        <div className="text-center">
          <span className="text-[11px] font-bold uppercase tracking-widest text-rose-700">
            Live Card Preview
          </span>
        </div>

        <div className="relative mx-auto h-[490px] w-full max-w-sm overflow-hidden rounded-3xl border border-pink-200 bg-plum-950 text-white shadow-xl">
          <PhotoFrame
            src={destination.heroImage}
            alt={destination.name}
            className="h-full w-full"
          >
            <div className="absolute inset-0 bg-linear-to-t from-[#240614]/95 via-[#3B0D24]/40 to-black/30" />

            <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 font-mono text-xs font-bold text-white">
                <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                98% Match
              </span>
              <span className="rounded-full bg-black/45 px-3 py-1 text-[11px] font-semibold text-pink-100 backdrop-blur-md">
                {selectedStay.tier}
              </span>
            </div>

            <div className="absolute inset-x-0 bottom-0 space-y-3 p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white ring-2 ring-pink-200">
                    {initials}
                  </span>
                  <div>
                    <div className="text-sm font-bold">{coupleNames || 'Your Names'}</div>
                    <div className="text-[11px] text-pink-200">
                      {coupleAges} · {coupleCity}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold">
                  <Users className="h-3 w-3" aria-hidden="true" />
                  1/{maxCouples}
                </span>
              </div>

              <div>
                <div className="flex items-center gap-2 text-xs text-pink-200">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-rose-400" aria-hidden="true" />
                    {destination.name}
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-amber-300" aria-hidden="true" />
                    {datesLabel || 'Dates'} ({nights}N)
                  </span>
                </div>
                <h3 className="mt-1 font-editorial text-xl font-bold leading-snug">
                  {title || 'Your Trip Headline'}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs text-pink-100/90">
                  {lookingFor}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {spotsPreview.slice(0, 3).map((spot) => (
                  <span
                    key={spot}
                    className="rounded-full border border-white/20 bg-black/35 px-2.5 py-0.5 text-[10px]"
                  >
                    {spot}
                  </span>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-white/15 pt-3">
                <div className="font-mono text-lg font-bold">
                  {formatMoney(estimatedPerCoupleINR, currency)}
                  <span className="ml-1 font-sans text-[11px] font-normal text-pink-200">
                    / couple
                  </span>
                </div>
                <span className="rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold">
                  {selectedActivityIds.length} activities
                </span>
              </div>
            </div>
          </PhotoFrame>
        </div>
      </div>
    </div>
  );
};
