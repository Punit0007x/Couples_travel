import React, { useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  Copy,
  Share2,
  X,
  ChevronUp,
  ChevronDown,
  Link2,
  CalendarPlus,
  Printer,
  MapPin,
} from 'lucide-react';
import {
  Activity,
  BudgetMode,
  CoupleGroupTrip,
  CoupleMeetup,
  CurrencyCode,
  DepartureCity,
  Destination,
  FlightOption,
  StayOption,
} from '../types';
import { StopoverExtension } from '../data/stopoverExtensions';
import {
  effectiveActivityPrice,
  formatMoney,
  INR_PER_USD,
} from '../utils/format';
import {
  SEASON_MULTIPLIERS,
  SeasonTier,
} from '../utils/tripTools';

interface TripSummaryCartProps {
  destination: Destination;
  stopoverExtension?: StopoverExtension;
  includeStopover: boolean;
  onToggleStopover: (val: boolean) => void;
  season: SeasonTier;
  onChangeSeason: (season: SeasonTier) => void;
  seasonFactor: number;
  budgetMode: BudgetMode;
  onChangeBudgetMode: (mode: BudgetMode) => void;
  departureCity: DepartureCity;
  nights: number;
  totalDays: number;
  selectedStay: StayOption;
  selectedFlight: FlightOption;
  selectedTransportIndex: number;
  selectedActivities: { activity: Activity; day: number }[];
  includeLocalTransport: boolean;
  includeDiningEstimate: boolean;
  onToggleDiningEstimate: (val: boolean) => void;
  currency: CurrencyCode;
  onSaveTrip: (totalCostINR: number) => void;
  justSaved: boolean;
  joinedTrip?: CoupleGroupTrip | null;
  joinedMeetups: CoupleMeetup[];
  sharedActivityIds: Record<string, boolean>;
  getShareablePlanUrl: () => string;
  onDownloadIcs: () => void;
}

export const TripSummaryCart: React.FC<TripSummaryCartProps> = ({
  destination,
  stopoverExtension,
  includeStopover,
  onToggleStopover,
  season,
  onChangeSeason,
  seasonFactor,
  budgetMode,
  onChangeBudgetMode,
  departureCity,
  nights,
  totalDays,
  selectedStay,
  selectedFlight,
  selectedTransportIndex,
  selectedActivities,
  includeLocalTransport,
  includeDiningEstimate,
  onToggleDiningEstimate,
  currency,
  onSaveTrip,
  justSaved,
  joinedTrip,
  joinedMeetups,
  sharedActivityIds,
  getShareablePlanUrl,
  onDownloadIcs,
}) => {
  const [splitPercentA, setSplitPercentA] = useState(50);
  const [showSplitControls, setShowSplitControls] = useState(false);
  const [viewPerPerson, setViewPerPerson] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'link' | 'error'>('idle');
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const modalRef = useRef<HTMLDivElement>(null);
  const copyBtnRef = useRef<HTMLButtonElement>(null);
  const shareTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!shareOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    copyBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShareOpen(false);
        shareTriggerRef.current?.focus();
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [shareOpen]);

  const effectiveNights = nights + (includeStopover && stopoverExtension ? stopoverExtension.extraNights : 0);
  const effectiveDays = effectiveNights + 1;

  const flightCost = Math.round(selectedFlight.priceForTwoINR * seasonFactor);
  const stayCost = Math.round(selectedStay.pricePerNightINR * nights * seasonFactor);
  const stopoverCost =
    includeStopover && stopoverExtension
      ? Math.round(stopoverExtension.packageCostForTwoINR * seasonFactor)
      : 0;
  const rawActivitiesCost = selectedActivities.reduce(
    (sum, item) => sum + item.activity.priceForTwoINR,
    0
  );
  const activitiesCost = selectedActivities.reduce(
    (sum, item) =>
      sum +
      effectiveActivityPrice(
        item.activity.priceForTwoINR,
        Boolean(sharedActivityIds[item.activity.id])
      ),
    0
  );
  const meetupsCost = joinedMeetups.reduce((sum, m) => sum + m.costPerCoupleINR, 0);
  const groupSavings = rawActivitiesCost - activitiesCost;
  const transportOption =
    destination.localTransport[selectedTransportIndex] ?? destination.localTransport[0];
  const transportCost = includeLocalTransport
    ? (transportOption?.costPerDayINR ?? 0) * totalDays
    : 0;
  const diningFactor = budgetMode === 'pocket' ? 0.45 : 1;
  const diningCost = includeDiningEstimate
    ? Math.round(destination.dailyDiningEstimateINR * diningFactor) * totalDays
    : 0;

  const grandTotal =
    flightCost + stayCost + stopoverCost + activitiesCost + meetupsCost + transportCost + diningCost;
  const displayedTotal = viewPerPerson ? grandTotal / 2 : grandTotal;

  const partnerAShare = (grandTotal * splitPercentA) / 100;
  const partnerBShare = grandTotal - partnerAShare;

  const breakdown = [
    { label: 'Flights', value: flightCost, color: 'bg-sky-500' },
    { label: 'Stay', value: stayCost + stopoverCost, color: 'bg-rose-500' },
    { label: 'Activities', value: activitiesCost + meetupsCost, color: 'bg-amber-500' },
    { label: 'Dining & Local', value: diningCost + transportCost, color: 'bg-emerald-500' },
  ];

  const orderedActivities = [...selectedActivities].sort((a, b) => a.day - b.day);

  const shareSummaryText = [
    `Our ${destination.name}${
      includeStopover && stopoverExtension ? ` + ${stopoverExtension.cityName}` : ''
    } Couple Trip (${effectiveNights} Nights / ${effectiveDays} Days)`,
    `From ${departureCity}: ${selectedFlight.airline} (${selectedFlight.code})`,
    `Stay: ${selectedStay.name} — ${selectedStay.roomType}`,
    joinedTrip ? `Group Cohort: ${joinedTrip.title} (${joinedTrip.datesLabel})` : null,
    ``,
    `Planned Experiences:`,
    ...orderedActivities.map(
      ({ activity, day }) =>
        `• Day ${day} (${activity.bestTimeSlot}): ${activity.title} (${formatMoney(
          effectiveActivityPrice(
            activity.priceForTwoINR,
            Boolean(sharedActivityIds[activity.id])
          ),
          currency
        )})`
    ),
    ...joinedMeetups.map(
      (m) =>
        `• Day ${m.dayNumber} Meetup: ${m.title} (${formatMoney(m.costPerCoupleINR, currency)})`
    ),
    ``,
    `Estimated Total for Two: ${formatMoney(grandTotal, currency)}${
      currency === 'USD' ? ` (approx. 1 USD = ₹${INR_PER_USD})` : ''
    }`,
    `Planned on DuoVoyage`,
  ]
    .filter((line) => line !== null)
    .join('\n');

  const handleCopyText = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(shareSummaryText);
      setCopyState('copied');
      setTimeout(() => setCopyState('idle'), 2500);
    } catch {
      setCopyState('error');
    }
  };

  const handleCopyLink = async () => {
    try {
      const shareUrl = getShareablePlanUrl();
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(shareUrl);
      setCopyState('link');
      setTimeout(() => setCopyState('idle'), 2500);
    } catch {
      setCopyState('error');
    }
  };

  return (
    <>
      {/* Mobile Sticky Bottom Budget Bar (sits cleanly above mobile bottom nav) */}
      <div className="no-print fixed inset-x-0 bottom-16 z-30 border-t border-rose-200 bg-white/95 px-4 py-1.5 shadow-xl backdrop-blur-md dark:bg-[#29101D]/95 md:bottom-0 lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-subtle">
              {destination.name} • {effectiveNights}N/{effectiveDays}D
            </div>
            <div className="font-mono text-base font-bold text-ink">
              {formatMoney(displayedTotal, currency)}
              <span className="ml-1 font-sans text-[11px] font-normal text-subtle">
                {viewPerPerson ? '/ person' : 'for 2'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSaveTrip(grandTotal)}
              className="cursor-pointer rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800"
            >
              {justSaved ? 'Saved!' : 'Save'}
            </button>
            <button
              type="button"
              aria-expanded={mobileExpanded}
              onClick={() => setMobileExpanded((e) => !e)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white"
            >
              {mobileExpanded ? 'Close' : 'Summary'}
              <ChevronUp
                className={`h-3.5 w-3.5 transition-transform ${
                  mobileExpanded ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Dream Trip Summary Card */}
      <aside
        className={`space-y-4 rounded-3xl border border-pink-200/90 bg-white p-6 shadow-[0_8px_30px_rgba(225,29,72,0.07)] lg:sticky lg:top-20 lg:block ${
          mobileExpanded
            ? 'fixed inset-x-3 bottom-32 z-30 max-h-[65vh] overflow-y-auto shadow-2xl md:bottom-16 lg:static lg:max-h-none lg:overflow-visible'
            : 'hidden lg:block'
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-pink-100 pb-3.5">
          <div>
            <p className="font-romance text-lg leading-none text-rose-600">
              just the two of us
            </p>
            <h2 className="font-editorial text-lg font-bold text-ink">
              Our Dream Trip
            </h2>
            <p className="text-xs text-subtle">
              {destination.name}
              {includeStopover && stopoverExtension ? ` + ${stopoverExtension.cityName}` : ''} •{' '}
              {effectiveNights}N / {effectiveDays}D
            </p>
          </div>
          <div
            role="group"
            aria-label="Price display mode"
            className="flex items-center rounded-full border border-pink-200 bg-pink-50/50 p-0.5 text-[11px] font-semibold"
          >
            <button
              type="button"
              aria-pressed={!viewPerPerson}
              onClick={() => setViewPerPerson(false)}
              className={`cursor-pointer rounded-full px-2.5 py-0.5 ${
                !viewPerPerson ? 'bg-rose-600 text-white' : 'text-muted'
              }`}
            >
              Us Two
            </button>
            <button
              type="button"
              aria-pressed={viewPerPerson}
              onClick={() => setViewPerPerson(true)}
              className={`cursor-pointer rounded-full px-2.5 py-0.5 ${
                viewPerPerson ? 'bg-rose-600 text-white' : 'text-muted'
              }`}
            >
              Each
            </button>
          </div>
        </div>

        {/* Clean Itemized Rows */}
        <dl className="space-y-2.5 text-xs">
          <div className="flex items-baseline justify-between gap-2">
            <dt className="min-w-0 truncate text-muted">
              Flights · {selectedFlight.airline}
            </dt>
            <dd className="shrink-0 font-mono font-semibold text-ink">
              {formatMoney(flightCost, currency)}
            </dd>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <dt className="min-w-0 truncate text-muted">
              Stay ({nights}N) · {selectedStay.name}
            </dt>
            <dd className="shrink-0 font-mono font-semibold text-ink">
              {formatMoney(stayCost, currency)}
            </dd>
          </div>

          {includeStopover && stopoverExtension && (
            <div className="flex items-baseline justify-between gap-2 text-rose-700">
              <dt className="min-w-0 truncate font-semibold">
                + {stopoverExtension.extraNights}N {stopoverExtension.cityName}
              </dt>
              <dd className="shrink-0 font-mono font-bold">
                {formatMoney(stopoverCost, currency)}
              </dd>
            </div>
          )}

          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-muted">
              Date ideas ({selectedActivities.length})
              {joinedMeetups.length > 0 ? ` + ${joinedMeetups.length} meetups` : ''}
            </dt>
            <dd className="shrink-0 font-mono font-semibold text-ink">
              {formatMoney(activitiesCost + meetupsCost, currency)}
            </dd>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <dt className="text-muted">
              {budgetMode === 'pocket' ? 'Street cafés & local' : 'Dining & local'} ({totalDays}D)
            </dt>
            <dd className="shrink-0 font-mono font-semibold text-ink">
              {formatMoney(diningCost + transportCost, currency)}
            </dd>
          </div>

          {budgetMode === 'pocket' && (
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-[11px] font-semibold text-emerald-800">
              <span>Pocket Mode: Cozy stays & cafés</span>
              <button
                type="button"
                onClick={() => onChangeBudgetMode('standard')}
                className="cursor-pointer underline hover:text-emerald-950"
              >
                Reset
              </button>
            </div>
          )}

          {groupSavings > 0 && (
            <div className="flex items-baseline justify-between text-emerald-700">
              <dt className="font-semibold">Couple split savings</dt>
              <dd className="font-mono font-bold">-{formatMoney(groupSavings, currency)}</dd>
            </div>
          )}

          {joinedTrip && (
            <div className="flex items-baseline justify-between text-emerald-700">
              <dt className="font-semibold">Cohort: {joinedTrip.datesLabel}</dt>
              <dd className="font-semibold">{joinedTrip.joinedCouples.length + 1} couples</dd>
            </div>
          )}
        </dl>

        {/* Season & Multi-City Extension Controls */}
        <div className="space-y-2 border-t border-pink-100 pt-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="season-select" className="text-subtle">
              Travel season
            </label>
            <select
              id="season-select"
              value={season}
              onChange={(e) => onChangeSeason(e.target.value as SeasonTier)}
              className="cursor-pointer rounded-lg border border-pink-200 bg-white px-2 py-1 text-[11px] font-semibold text-ink"
            >
              {Object.entries(SEASON_MULTIPLIERS).map(([key, info]) => (
                <option key={key} value={key}>
                  {info.label}
                </option>
              ))}
            </select>
          </div>

          {stopoverExtension && (
            <label className="flex cursor-pointer items-center justify-between gap-2 text-subtle">
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
                Add +{stopoverExtension.extraNights}N {stopoverExtension.cityName}
              </span>
              <input
                type="checkbox"
                checked={includeStopover}
                onChange={(e) => onToggleStopover(e.target.checked)}
                className="h-4 w-4 accent-rose-600"
              />
            </label>
          )}

          <label className="flex cursor-pointer items-center justify-between text-subtle">
            <span>Include dining estimate</span>
            <input
              type="checkbox"
              checked={includeDiningEstimate}
              onChange={(e) => onToggleDiningEstimate(e.target.checked)}
              className="h-4 w-4 accent-rose-600"
            />
          </label>
        </div>

        {/* Breakdown Bar */}
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-rose-100">
          {breakdown.map((seg) => {
            const pct = grandTotal > 0 ? (seg.value / grandTotal) * 100 : 0;
            return (
              <div
                key={seg.label}
                style={{ width: `${pct}%` }}
                className={seg.color}
                title={`${seg.label}: ${formatMoney(seg.value, currency)}`}
              />
            );
          })}
        </div>

        {/* Romantic Blush Total Block */}
        <div className="rounded-2xl bg-linear-to-br from-rose-600 via-pink-600 to-rose-700 p-4 text-white shadow-md shadow-pink-200/60">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-pink-100">
              {viewPerPerson ? 'Love share per person' : 'Total for the two of us'}
            </span>
            <span className="font-mono text-xl font-bold text-white">
              {formatMoney(displayedTotal, currency)}
            </span>
          </div>
          {currency === 'USD' && (
            <div className="mt-0.5 text-right text-[10px] text-pink-100/90">
              Approx. 1 USD ≈ ₹{INR_PER_USD}
            </div>
          )}

          <div className="mt-2.5 border-t border-white/20 pt-2">
            <button
              type="button"
              aria-expanded={showSplitControls}
              onClick={() => setShowSplitControls((s) => !s)}
              className="flex w-full cursor-pointer items-center justify-between text-[11px] font-semibold text-pink-100 hover:text-white"
            >
              <span>
                Love Split ({splitPercentA}/{100 - splitPercentA}): {formatMoney(partnerAShare, currency)} / {formatMoney(partnerBShare, currency)}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  showSplitControls ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {showSplitControls && (
              <div className="mt-2 space-y-1.5">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={10}
                  value={splitPercentA}
                  onChange={(e) => setSplitPercentA(Number(e.target.value))}
                  aria-label="Couple expense split ratio"
                  className="w-full cursor-pointer accent-pink-200"
                />
                <div className="flex justify-end gap-1.5">
                  {[50, 60, 100].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setSplitPercentA(pct)}
                      className={`cursor-pointer rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        splitPercentA === pct
                          ? 'bg-white text-rose-700'
                          : 'bg-white/15 text-pink-50 hover:bg-white/25'
                      }`}
                    >
                      {pct === 100 ? 'Spoil My Love' : `${pct}/${100 - pct}`}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div role="status" aria-live="polite" className="sr-only">
          {justSaved ? `Saved ${destination.name} trip plan.` : ''}
          {copyState === 'copied' ? 'Itinerary copied to clipboard.' : ''}
          {copyState === 'link' ? 'Shareable link copied to clipboard.' : ''}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onSaveTrip(grandTotal)}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
              justSaved
                ? 'border-emerald-400 bg-emerald-600 text-white'
                : 'border-rose-200 bg-white text-ink hover:bg-rose-50'
            }`}
          >
            {justSaved ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" /> Saved!
              </>
            ) : (
              <>
                <BookmarkPlus className="h-4 w-4 text-rose-600" aria-hidden="true" /> Save Trip
              </>
            )}
          </button>

          <button
            ref={shareTriggerRef}
            type="button"
            onClick={() => {
              setCopyState('idle');
              setShareOpen(true);
            }}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm shadow-pink-200 transition hover:bg-rose-700"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" /> Send to My Love
          </button>
        </div>
      </aside>

      {/* Share / Export Modal */}
      {shareOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShareOpen(false);
              shareTriggerRef.current?.focus();
            }
          }}
        >
          <div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-dialog-title"
            className="w-full max-w-lg rounded-3xl border border-rose-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 id="share-dialog-title" className="font-editorial text-xl font-bold text-ink">
                Share & Export Our Trip
              </h3>
              <button
                type="button"
                aria-label="Close share dialog"
                onClick={() => {
                  setShareOpen(false);
                  shareTriggerRef.current?.focus();
                }}
                className="cursor-pointer rounded-full p-1 text-subtle hover:bg-rose-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-1 text-xs text-subtle">
              Send a live URL to your partner, export calendar events, or save a PDF copy.
            </p>
            <pre className="mt-3 max-h-60 overflow-y-auto whitespace-pre-wrap rounded-2xl border border-rose-100 bg-rose-50/40 p-4 font-sans text-xs leading-relaxed text-ink">
              {shareSummaryText}
            </pre>

            {copyState === 'error' && (
              <p role="alert" className="mt-2 text-xs font-medium text-red-700">
                Clipboard access was blocked by the browser. Please copy manually.
              </p>
            )}

            <div className="mt-4 flex flex-wrap justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onDownloadIcs}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-pink-200 px-3 py-2 text-xs font-semibold text-ink hover:bg-pink-50"
                >
                  <CalendarPlus className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                  .ICS Calendar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShareOpen(false);
                    setTimeout(() => window.print(), 50);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-pink-200 px-3 py-2 text-xs font-semibold text-ink hover:bg-pink-50"
                >
                  <Printer className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                  Print / PDF
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100"
                >
                  {copyState === 'link' ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {copyState === 'link' ? 'Link Copied!' : 'Copy Link'}
                </button>
                <button
                  ref={copyBtnRef}
                  type="button"
                  onClick={handleCopyText}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
                >
                  {copyState === 'copied' ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                  {copyState === 'copied' ? 'Copied!' : 'Copy Text'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
