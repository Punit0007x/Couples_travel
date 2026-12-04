import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Heart,
  Calendar,
  MapPin,
  Users,
  ShieldCheck,
  BedDouble,
  Plane,
  Utensils,
  Sparkles,
  Check,
  UserPlus,
  ExternalLink,
  CalendarPlus,
  Send,
  ArrowRight,
} from 'lucide-react';
import {
  CurrencyCode,
  Destination,
  LoungeMessage,
  PlannedTripCard,
} from '../types';
import { effectiveActivityPrice, formatMoney } from '../utils/format';
import {
  buildActivityBookingUrl,
  buildFlightBookingUrl,
  buildStayBookingUrl,
  buildTripIcsContent,
} from '../utils/tripTools';
import { getActivityPhoto, getStayPhoto } from '../data/destinationPhotos';
import { PhotoFrame } from './PhotoFrame';

interface TripCardDetailModalProps {
  card: PlannedTripCard | null;
  destination: Destination | null;
  compatibility: number;
  currency: CurrencyCode;
  isLiked: boolean;
  isJoined: boolean;
  onToggleLike: (cardId: string) => void;
  onToggleJoin: (cardId: string) => void;
  onClose: () => void;
  onCustomizeInPlanner: (card: PlannedTripCard) => void;
  loungeMessages: LoungeMessage[];
  onSendMessage: (destinationId: string, text: string) => void;
}

export const TripCardDetailModal: React.FC<TripCardDetailModalProps> = ({
  card,
  destination,
  compatibility,
  currency,
  isLiked,
  isJoined,
  onToggleLike,
  onToggleJoin,
  onClose,
  onCustomizeInPlanner,
  loungeMessages,
  onSendMessage,
}) => {
  const [draftMsg, setDraftMsg] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!card) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [card, onClose]);

  if (!card || !destination) return null;

  const stay =
    destination.stays.find((s) => s.id === card.stayId) ?? destination.stays[0];
  const stayIdx = Math.max(
    0,
    destination.stays.findIndex((s) => s.id === stay.id)
  );
  const flight =
    destination.flights.find((f) => f.id === card.flightId) ??
    destination.flights[0];
  const activities = destination.activities.filter((a) =>
    card.activityIds.includes(a.id)
  );
  const currentCount = card.joinedCouplesCount + (isJoined ? 1 : 0);

  const handleExportIcs = () => {
    const ics = buildTripIcsContent({
      destination,
      stayName: stay.name,
      activities: activities.map((act, idx) => ({
        activity: act,
        day: Math.min(idx + 1, card.nights + 1),
      })),
    });
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `DuoVoyage-${destination.id}-${card.nights}N.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftMsg.trim()) return;
    onSendMessage(destination.id, draftMsg.trim());
    setDraftMsg('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-2 backdrop-blur-sm sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="zoom-card-title"
        className="animate-zoom-in flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-pink-200 bg-surface shadow-2xl"
      >
        {/* Top Immersive Photo Banner */}
        <div className="relative h-64 shrink-0 sm:h-72">
          <PhotoFrame
            src={destination.heroImage}
            alt={destination.name}
            className="h-full w-full"
            priority
          >
            <div className="absolute inset-0 bg-linear-to-t from-[#240614]/95 via-[#3B0D24]/45 to-black/30" />

            {/* Top Floating Bar */}
            <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 font-mono text-xs font-bold text-white shadow-md">
                  <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  {compatibility}% Match
                </span>
                <span className="rounded-full bg-black/45 px-3 py-1 text-xs font-semibold text-pink-100 backdrop-blur-md">
                  {card.budgetTier} • {card.vibe}
                </span>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                aria-label="Close trip details"
                onClick={onClose}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md hover:bg-rose-600"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Bottom Hero Summary */}
            <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
              <div className="flex flex-wrap items-center gap-2 text-xs text-pink-200">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <MapPin className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
                  {destination.name}, {destination.country}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 font-semibold">
                  <Calendar className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                  {card.datesLabel} ({card.nights}N/{card.nights + 1}D)
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-pink-300" aria-hidden="true" />
                  {currentCount}/{card.maxCouples} Couples Joined
                </span>
              </div>
              <h2
                id="zoom-card-title"
                className="mt-1 font-editorial text-2xl font-bold sm:text-3xl"
              >
                {card.title}
              </h2>
            </div>
          </PhotoFrame>
        </div>

        {/* Scrollable Full Story Content */}
        <div className="space-y-6 overflow-y-auto p-5 sm:p-7">
          {/* Host Couple Card + Primary Join Actions */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-pink-200 bg-white p-4 shadow-2xs">
            <div className="flex items-start gap-3">
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${card.avatarColor}`}
              >
                {card.coupleInitials}
              </span>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-base font-bold text-ink">{card.coupleNames}</h3>
                  {card.verified && (
                    <ShieldCheck className="h-4 w-4 text-emerald-600" aria-label="Verified" />
                  )}
                  <span className="text-xs text-subtle">
                    ({card.coupleAges} · {card.coupleCity})
                  </span>
                </div>
                <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-muted">
                  {card.coupleBio}
                </p>
                <p className="mt-1 text-xs font-semibold text-rose-700">
                  Looking for: {card.lookingFor}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={isLiked}
                onClick={() => onToggleLike(card.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                  isLiked
                    ? 'border-rose-400 bg-rose-50 text-rose-700'
                    : 'border-pink-200 bg-white text-muted hover:bg-pink-50'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${isLiked ? 'fill-current text-rose-600' : ''}`}
                  aria-hidden="true"
                />
                {isLiked ? 'Liked' : 'Like'}
              </button>

              <button
                type="button"
                aria-pressed={isJoined}
                onClick={() => onToggleJoin(card.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition ${
                  isJoined
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {isJoined ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" /> Joined Trip
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" aria-hidden="true" /> Join This Couple Trip
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Places They Are Going */}
          <section>
            <h3 className="font-editorial text-lg font-bold text-ink">
              Places We’re Going Together
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {card.spotsToVisit.map((spot, i) => (
                <span
                  key={spot}
                  className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-ink shadow-2xs"
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 font-mono text-[9px] font-bold text-white">
                    {i + 1}
                  </span>
                  {spot}
                </span>
              ))}
            </div>

            {card.customHighlights.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {card.customHighlights.map((hl) => (
                  <span
                    key={hl}
                    className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900"
                  >
                    <Sparkles className="h-3 w-3 text-amber-600" aria-hidden="true" />
                    {hl}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* All Activities & Things They Are Going To Do */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold text-ink">
                Planned Activities & Date Ideas ({activities.length})
              </h3>
              <button
                type="button"
                onClick={handleExportIcs}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-rose-700 hover:underline"
              >
                <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                Download .ICS Calendar
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {activities.map((act, idx) => (
                <div
                  key={act.id}
                  className="flex gap-3 rounded-2xl border border-pink-100 bg-white p-3 shadow-2xs"
                >
                  <PhotoFrame
                    src={act.image ?? getActivityPhoto(act.id, act.category)}
                    fallbackSrc={destination.heroImage}
                    alt={act.title}
                    className="h-20 w-24 shrink-0 rounded-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                      Day {Math.min(idx + 1, card.nights + 1)} · {act.bestTimeSlot} · {act.duration}
                    </div>
                    <h4 className="mt-0.5 truncate text-sm font-bold text-ink">
                      {act.title}
                    </h4>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-muted">
                      {act.description}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between text-[11px]">
                      <span className="font-mono font-bold text-emerald-700">
                        {formatMoney(effectiveActivityPrice(act.priceForTwoINR, true), currency)}{' '}
                        <span className="font-sans font-normal text-subtle">(split)</span>
                      </span>
                      <a
                        href={buildActivityBookingUrl(act, destination)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 font-semibold text-rose-700 hover:underline"
                      >
                        Book <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Where We're Staying & Flights */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-pink-200/80 bg-white">
              <PhotoFrame
                src={stay.image ?? getStayPhoto(stay.tier, stayIdx)}
                fallbackSrc={destination.heroImage}
                alt={stay.name}
                className="h-32 w-full"
              />
              <div className="p-4">
                <div className="flex items-center justify-between text-[11px] font-bold text-rose-700">
                  <span className="inline-flex items-center gap-1">
                    <BedDouble className="h-3.5 w-3.5" aria-hidden="true" /> Stay • {stay.tier}
                  </span>
                  <span className="font-mono">
                    {formatMoney(stay.pricePerNightINR, currency)}/nt
                  </span>
                </div>
                <h4 className="mt-1 text-sm font-bold text-ink">{stay.name}</h4>
                <p className="mt-0.5 text-xs text-subtle">
                  {stay.roomType} • {stay.area}
                </p>
                <a
                  href={buildStayBookingUrl(stay, destination)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline"
                >
                  Check room rates <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-pink-200/80 bg-white p-4">
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-rose-700">
                  <span className="inline-flex items-center gap-1">
                    <Plane className="h-3.5 w-3.5" aria-hidden="true" /> Recommended Flight
                  </span>
                  <span className="font-mono">
                    {formatMoney(flight.priceForTwoINR, currency)}
                  </span>
                </div>
                <h4 className="mt-1 text-sm font-bold text-ink">
                  {flight.airline} ({flight.code})
                </h4>
                <p className="mt-0.5 text-xs text-subtle">
                  {flight.departTime} → {flight.arriveTime} • {flight.duration} • {flight.stops}
                </p>
                <a
                  href={buildFlightBookingUrl(
                    flight,
                    flight.recommendedFor ?? 'Mumbai (BOM)',
                    destination
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline"
                >
                  Search flights <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>

              {destination.diningSpots[0] && (
                <div className="mt-3 border-t border-pink-100 pt-3">
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800">
                    <Utensils className="h-3.5 w-3.5" aria-hidden="true" /> Must-Try Date Spot
                  </div>
                  <p className="mt-0.5 text-xs font-semibold text-ink">
                    {destination.diningSpots[0].name} — {destination.diningSpots[0].signatureDish}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Mini Couples Group Chat */}
          <section className="rounded-2xl border border-pink-200/80 bg-white p-4">
            <h3 className="font-editorial text-base font-bold text-ink">
              Message {card.coupleNames} & Joining Couples
            </h3>
            <div className="mt-2.5 max-h-36 space-y-2 overflow-y-auto pr-1">
              {loungeMessages.length === 0 ? (
                <p className="text-xs text-subtle">
                  Break the ice and ask about splitting boats or dinners!
                </p>
              ) : (
                loungeMessages.map((m) => (
                  <div key={m.id} className="rounded-xl bg-pink-50/50 p-2.5 text-xs">
                    <span className="font-bold text-ink">{m.senderNames}: </span>
                    <span className="text-muted">{m.text}</span>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleChat} className="mt-2.5 flex gap-2">
              <input
                type="text"
                value={draftMsg}
                onChange={(e) => setDraftMsg(e.target.value)}
                placeholder={`Say hi to ${card.coupleNames}...`}
                aria-label={`Message ${card.coupleNames}`}
                className="flex-1 rounded-xl border border-pink-200 bg-pink-50/20 px-3 py-2 text-xs text-ink"
              />
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Send
              </button>
            </form>
          </section>
        </div>

        {/* Sticky Modal Bottom Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-pink-200 bg-white px-6 py-4">
          <div>
            <div className="text-[11px] text-subtle">Estimated Couple Total</div>
            <div className="font-mono text-lg font-bold text-ink">
              {formatMoney(card.estimatedPerCoupleINR, currency)}
              <span className="ml-2 text-xs font-semibold text-emerald-700">
                Save ~{card.splitSavingsPercent}% together
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onCustomizeInPlanner(card);
              onClose();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-plum-950 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-rose-700"
          >
            Customize This Trip in Full Planner
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
