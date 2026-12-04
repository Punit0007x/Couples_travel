import React from 'react';
import {
  Heart,
  Trash2,
  Plus,
  CalendarDays,
  Sunrise,
  Sun,
  Sunset,
  Moon,
  CalendarPlus,
  ExternalLink,
  Printer,
} from 'lucide-react';
import { Activity, CurrencyCode, Destination, PartnerVotes, TimeSlot } from '../types';
import { effectiveActivityPrice, formatMoney } from '../utils/format';
import { buildActivityBookingUrl, buildGoogleCalendarUrl } from '../utils/tripTools';
import { getActivityPhoto } from '../data/destinationPhotos';
import { PhotoFrame } from './PhotoFrame';

interface ItineraryViewProps {
  destination: Destination;
  totalDays: number;
  itineraryByDay: Record<number, Activity[]>;
  onMoveActivity: (activityId: string, newDay: number) => void;
  onRemoveActivity: (activityId: string) => void;
  onOpenActivitiesTab: () => void;
  onResetDefaultPlan: () => void;
  currency: CurrencyCode;
  votes: PartnerVotes;
  activePartner: 'partnerA' | 'partnerB';
  onChangePartner: (partner: 'partnerA' | 'partnerB') => void;
  onToggleVote: (activityId: string) => void;
  sharedActivityIds: Record<string, boolean>;
  onToggleSharedActivity: (activityId: string) => void;
}

const SLOT_ORDER: Record<TimeSlot, number> = {
  Morning: 1,
  Afternoon: 2,
  'Golden Hour': 3,
  Evening: 4,
};

const SLOT_ICONS: Record<TimeSlot, React.FC<{ className?: string }>> = {
  Morning: Sunrise,
  Afternoon: Sun,
  'Golden Hour': Sunset,
  Evening: Moon,
};

export const ItineraryView: React.FC<ItineraryViewProps> = ({
  destination,
  totalDays,
  itineraryByDay,
  onMoveActivity,
  onRemoveActivity,
  onOpenActivitiesTab,
  onResetDefaultPlan,
  currency,
  votes,
  activePartner,
  onChangePartner,
  onToggleVote,
  sharedActivityIds,
  onToggleSharedActivity,
}) => {
  const days = Array.from({ length: totalDays }, (_, i) => i + 1);
  const allPlanned = Object.values(itineraryByDay).flat();
  const plannedIds = new Set(allPlanned.map((a) => a.id));
  const unscheduled = destination.activities.filter((a) => !plannedIds.has(a.id));

  return (
    <div className="animate-panel-enter space-y-5">
      {/* Clean Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-pink-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(225,29,72,0.05)]">
        <div>
          <p className="font-romance text-lg leading-none text-rose-600">
            hand in hand
          </p>
          <h2 className="font-editorial text-xl font-bold text-ink">
            Our {totalDays}-Day Love Story
          </h2>
          <p className="text-xs text-subtle">
            Plan your dreamy days together, swap slots, or vote on favorites.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Active partner voter"
            className="flex items-center rounded-full border border-pink-200 bg-pink-50/40 p-0.5 text-xs"
          >
            <button
              type="button"
              aria-pressed={activePartner === 'partnerA'}
              onClick={() => onChangePartner('partnerA')}
              className={`cursor-pointer rounded-full px-3 py-1 font-semibold transition ${
                activePartner === 'partnerA' ? 'bg-rose-600 text-white' : 'text-muted'
              }`}
            >
              Me
            </button>
            <button
              type="button"
              aria-pressed={activePartner === 'partnerB'}
              onClick={() => onChangePartner('partnerB')}
              className={`cursor-pointer rounded-full px-3 py-1 font-semibold transition ${
                activePartner === 'partnerB' ? 'bg-pink-600 text-white' : 'text-muted'
              }`}
            >
              My Love
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print or save itinerary as PDF"
            className="no-print inline-flex cursor-pointer items-center gap-1 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-muted hover:bg-rose-50"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            PDF
          </button>
          <button
            type="button"
            onClick={onResetDefaultPlan}
            className="cursor-pointer rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-semibold text-muted hover:bg-rose-50"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onOpenActivitiesTab}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Activity
          </button>
        </div>
      </div>

      {/* Day Cards with Visual Photo Thumbnails */}
      <div className="space-y-4">
        {days.map((day) => {
          const dayActivities = [...(itineraryByDay[day] || [])].sort(
            (a, b) => SLOT_ORDER[a.bestTimeSlot] - SLOT_ORDER[b.bestTimeSlot]
          );
          const dayCost = dayActivities.reduce(
            (sum, a) =>
              sum +
              effectiveActivityPrice(
                a.priceForTwoINR,
                Boolean(sharedActivityIds[a.id])
              ),
            0
          );

          return (
            <div
              key={day}
              className="overflow-hidden rounded-3xl border border-rose-200/70 bg-white shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2 border-b border-rose-100 bg-rose-50/35 px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink font-mono text-xs font-bold text-white">
                    D{day}
                  </span>
                  <h3 className="text-sm font-bold text-ink">
                    {day === 1
                      ? `Arrival, First Sunset & Sparks`
                      : day === totalDays
                        ? `Last Morning Cuddles & Departure`
                        : `Day ${day} · Slow Mornings & Magic`}
                  </h3>
                </div>
                <span className="font-mono text-xs font-semibold text-subtle">
                  {formatMoney(dayCost, currency)}
                </span>
              </div>

              {dayActivities.length === 0 ? (
                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-xs text-subtle">
                      <CalendarDays className="h-4 w-4 text-rose-400" aria-hidden="true" />
                      <span>Open day — leave unhurried or pick a quick add:</span>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenActivitiesTab}
                      className="cursor-pointer text-xs font-semibold text-rose-700 hover:underline"
                    >
                      Browse all →
                    </button>
                  </div>

                  {unscheduled.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {unscheduled.slice(0, 3).map((sug) => (
                        <button
                          key={sug.id}
                          type="button"
                          onClick={() => onMoveActivity(sug.id, day)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rose-200 bg-rose-50/30 px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-rose-400"
                        >
                          <Plus className="h-3 w-3 text-rose-600" aria-hidden="true" />
                          {sug.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-rose-100">
                  {dayActivities.map((act) => {
                    const aVote = Boolean(votes.partnerA[act.id]);
                    const bVote = Boolean(votes.partnerB[act.id]);
                    const bothLove = aVote && bVote;
                    const myVote = activePartner === 'partnerA' ? aVote : bVote;
                    const isShared = Boolean(sharedActivityIds[act.id]);
                    const SlotIcon = SLOT_ICONS[act.bestTimeSlot];

                    return (
                      <div
                        key={act.id}
                        className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                      >
                        <div className="flex flex-1 items-start gap-3.5">
                          <PhotoFrame
                            src={act.image ?? getActivityPhoto(act.id, act.category)}
                            fallbackSrc={destination.heroImage}
                            alt={act.title}
                            className="hidden h-20 w-24 shrink-0 rounded-2xl sm:block"
                          />

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-subtle">
                              <span className="inline-flex items-center gap-1 font-semibold text-rose-700">
                                <SlotIcon className="h-3.5 w-3.5" aria-hidden="true" />
                                {act.bestTimeSlot}
                              </span>
                              <span>·</span>
                              <span>{act.duration}</span>
                              <span>·</span>
                              <span>{act.category}</span>
                              {bothLove && (
                                <span className="inline-flex items-center gap-1 font-bold text-rose-600">
                                  · <Heart className="h-3 w-3 fill-current" aria-hidden="true" /> Both Adore
                                </span>
                              )}
                            </div>

                            <h4 className="text-base font-bold text-ink">
                              {act.title}
                            </h4>
                            <p className="line-clamp-2 text-xs leading-relaxed text-muted">
                              {act.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
                          <div className="text-right">
                            <div className="font-mono text-sm font-bold text-ink">
                              {formatMoney(
                                effectiveActivityPrice(act.priceForTwoINR, isShared),
                                currency
                              )}
                            </div>
                            <button
                              type="button"
                              aria-pressed={isShared}
                              onClick={() => onToggleSharedActivity(act.id)}
                              className={`cursor-pointer text-[11px] font-semibold hover:underline ${
                                isShared ? 'text-rose-700' : 'text-subtle'
                              }`}
                            >
                              {isShared ? 'Double-date split (-30%)' : 'Just us two • Split?'}
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-pressed={myVote}
                              aria-label={`Love ${act.title} as ${
                                activePartner === 'partnerA' ? 'Partner A' : 'Partner B'
                              }`}
                              onClick={() => onToggleVote(act.id)}
                              className={`flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
                                myVote
                                  ? 'border-rose-400 bg-rose-600 text-white'
                                  : 'border-rose-200 bg-white text-muted hover:bg-rose-50'
                              }`}
                            >
                              <Heart
                                className={`h-3 w-3 ${myVote ? 'fill-current' : ''}`}
                                aria-hidden="true"
                              />
                              <span>
                                {aVote ? 'A' : ''}
                                {aVote && bVote ? '+' : ''}
                                {bVote ? 'B' : ''}
                                {!aVote && !bVote ? 'Love' : ''}
                              </span>
                            </button>

                            <select
                              aria-label={`Move ${act.title} to another day`}
                              value={day}
                              onChange={(e) =>
                                onMoveActivity(act.id, Number(e.target.value))
                              }
                              className="cursor-pointer rounded-lg border border-rose-200 bg-white px-2 py-1 text-[11px] font-semibold text-ink"
                            >
                              {days.map((d) => (
                                <option key={d} value={d}>
                                  D{d}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() => onRemoveActivity(act.id)}
                              aria-label={`Remove ${act.title}`}
                              className="cursor-pointer rounded-lg border border-rose-200 bg-white p-1.5 text-subtle hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>

                            <a
                              href={buildGoogleCalendarUrl(act, destination, day)}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Add ${act.title} to Google Calendar`}
                              title="Add to Google Calendar"
                              className="no-print rounded-lg border border-rose-200 bg-white p-1.5 text-subtle hover:bg-rose-50 hover:text-rose-700"
                            >
                              <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>

                            <a
                              href={buildActivityBookingUrl(act, destination)}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Book ${act.title} externally`}
                              title="Check availability / book"
                              className="no-print rounded-lg border border-rose-200 bg-white p-1.5 text-subtle hover:bg-rose-50 hover:text-rose-700"
                            >
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
