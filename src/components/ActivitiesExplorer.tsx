import React, { useEffect, useState } from 'react';
import {
  Check,
  Heart,
  Plus,
  Star,
  Compass,
  Layers,
  LayoutGrid,
  X,
  ExternalLink,
} from 'lucide-react';
import {
  Activity,
  ActivityCategory,
  CoupleVibe,
  CurrencyCode,
  Destination,
  PartnerVotes,
} from '../types';
import { effectiveActivityPrice, formatMoney } from '../utils/format';
import { buildActivityBookingUrl } from '../utils/tripTools';
import { getActivityPhoto } from '../data/destinationPhotos';
import { PhotoFrame } from './PhotoFrame';

interface ActivitiesExplorerProps {
  destination: Destination;
  totalDays: number;
  selectedVibe: CoupleVibe;
  selectedActivityDays: Record<string, number>;
  onAddToDay: (activityId: string, day: number) => void;
  onRemoveActivity: (activityId: string) => void;
  currency: CurrencyCode;
  votes: PartnerVotes;
  activePartner: 'partnerA' | 'partnerB';
  onChangePartner: (partner: 'partnerA' | 'partnerB') => void;
  onToggleVote: (activityId: string) => void;
  sharedActivityIds: Record<string, boolean>;
  onToggleSharedActivity: (activityId: string) => void;
}

const CATEGORIES: ActivityCategory[] = [
  'All',
  'Romantic',
  'Adventure',
  'Dining',
  'Wellness',
  'Hidden Gems',
  'Day Trips',
];

export const ActivitiesExplorer: React.FC<ActivitiesExplorerProps> = ({
  destination,
  totalDays,
  selectedVibe,
  selectedActivityDays,
  onAddToDay,
  onRemoveActivity,
  currency,
  votes,
  activePartner,
  onChangePartner,
  onToggleVote,
  sharedActivityIds,
  onToggleSharedActivity,
}) => {
  const [category, setCategory] = useState<ActivityCategory>('All');
  const [crowdFilter, setCrowdFilter] = useState<'All' | 'Intimate' | 'Moderate' | 'Lively'>('All');
  const [pocketOnly, setPocketOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'deck'>('grid');
  const [deckIndex, setDeckIndex] = useState(0);
  const [targetDayByAct, setTargetDayByAct] = useState<Record<string, number>>({});

  useEffect(() => {
    setCategory('All');
    setCrowdFilter('All');
    setPocketOnly(false);
    setTargetDayByAct({});
    setDeckIndex(0);
  }, [destination.id]);

  const days = Array.from({ length: totalDays }, (_, i) => i + 1);

  const byCategoryAndCrowd = destination.activities.filter((act) => {
    const matchCat = category === 'All' || act.category === category;
    const matchCrowd = crowdFilter === 'All' || act.crowdLevel === crowdFilter;
    const matchPocket = !pocketOnly || act.priceForTwoINR <= 2000;
    return matchCat && matchCrowd && matchPocket;
  });

  const filteredWithVibe = byCategoryAndCrowd.filter(
    (act) => selectedVibe === 'All Vibes' || act.vibes.includes(selectedVibe)
  );

  const vibeNoticeActive =
    selectedVibe !== 'All Vibes' &&
    filteredWithVibe.length === 0 &&
    byCategoryAndCrowd.length > 0;

  const listToShow = vibeNoticeActive ? byCategoryAndCrowd : filteredWithVibe;
  const safeDeckIndex = listToShow.length > 0 ? deckIndex % listToShow.length : 0;
  const deckCard = listToShow[safeDeckIndex];

  const handleDeckDecision = (act: Activity, action: 'skip' | 'love') => {
    if (action === 'love') {
      const myVote = activePartner === 'partnerA' ? votes.partnerA[act.id] : votes.partnerB[act.id];
      if (!myVote) onToggleVote(act.id);
      if (!selectedActivityDays[act.id]) {
        onAddToDay(act.id, Math.min(act.defaultDay, totalDays));
      }
    }
    setDeckIndex((idx) => (idx + 1) % Math.max(1, listToShow.length));
  };

  return (
    <div className="animate-panel-enter space-y-5">
      {/* Clean Filter Bar */}
      <div className="rounded-3xl border border-pink-200/80 bg-white p-5 shadow-[0_4px_20px_rgba(225,29,72,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-romance text-lg leading-none text-rose-600">
              date ideas & dreamy moments
            </p>
            <h2 className="font-editorial text-xl font-bold text-ink">
              Romantic Experiences in {destination.name}
            </h2>
            <p className="text-xs text-subtle">
              Keep it private for just the two of you, or double-date split with other couples (-30%).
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

            <div
              role="group"
              aria-label="Activities view mode"
              className="flex items-center rounded-full border border-pink-200 bg-white p-0.5 text-xs font-semibold"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 ${
                  viewMode === 'grid' ? 'bg-plum-950 text-white' : 'text-muted'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                Grid
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'deck'}
                onClick={() => setViewMode('deck')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 ${
                  viewMode === 'deck' ? 'bg-rose-600 text-white' : 'text-muted'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                Love Deck
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={category === cat}
                onClick={() => {
                  setCategory(cat);
                  setDeckIndex(0);
                }}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-plum-950 text-white'
                    : 'bg-rose-50/70 text-muted hover:bg-rose-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-pressed={pocketOnly}
              onClick={() => {
                setPocketOnly((p) => !p);
                setDeckIndex(0);
              }}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition ${
                pocketOnly
                  ? 'border-emerald-500 bg-emerald-600 text-white'
                  : 'border-pink-200 bg-white text-muted hover:border-emerald-400'
              }`}
            >
              Under ₹2,000
            </button>

            <select
              aria-label="Filter by crowd level"
            value={crowdFilter}
            onChange={(e) => {
              setCrowdFilter(e.target.value as 'All' | 'Intimate' | 'Moderate' | 'Lively');
              setDeckIndex(0);
            }}
            className="cursor-pointer rounded-xl border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-ink"
          >
            <option value="All">Any Crowd</option>
            <option value="Intimate">Intimate</option>
            <option value="Moderate">Moderate</option>
            <option value="Lively">Lively</option>
          </select>
          </div>
        </div>

        {vibeNoticeActive && (
          <p className="mt-3 text-xs text-amber-800">
            Showing all matching {category === 'All' ? '' : `${category} `}experiences (none strictly matched &ldquo;{selectedVibe}&rdquo;).
          </p>
        )}
      </div>

      {/* Empty State */}
      {listToShow.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-rose-200 bg-white p-10 text-center">
          <Compass className="h-8 w-8 text-rose-400" aria-hidden="true" />
          <h3 className="mt-2 font-editorial text-lg font-bold text-ink">
            No {category === 'All' ? '' : `${category} `}experiences listed for {destination.name}
          </h3>
          <p className="mt-1 max-w-md text-xs text-subtle">
            Clear your filters to browse all curated couple experiences in {destination.name}.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setCrowdFilter('All');
              setPocketOnly(false);
            }}
            className="mt-4 cursor-pointer rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
          >
            Show All Activities
          </button>
        </div>
      ) : viewMode === 'deck' && deckCard ? (
        /* Focused Photographic Couple Match Deck */
        <div className="mx-auto max-w-lg py-2">
          <div className="overflow-hidden rounded-3xl border border-rose-200 bg-white shadow-xl">
            <PhotoFrame
              src={deckCard.image ?? getActivityPhoto(deckCard.id, deckCard.category)}
              fallbackSrc={destination.heroImage}
              alt={deckCard.title}
              className="aspect-16/10 w-full"
            >
              <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-black/25" />
              <div className="absolute left-4 right-4 top-3.5 flex items-center justify-between text-xs text-white">
                <span className="rounded-full bg-black/45 px-3 py-1 font-semibold backdrop-blur-xs">
                  {safeDeckIndex + 1} / {listToShow.length} · {deckCard.category}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 font-bold backdrop-blur-xs">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                  {deckCard.coupleRating}
                </span>
              </div>
              <div className="absolute bottom-3.5 left-4 right-4 text-white">
                <div className="text-xs text-rose-200">
                  {deckCard.bestTimeSlot} · {deckCard.duration} · {deckCard.crowdLevel}
                </div>
                <h3 className="font-editorial text-2xl font-bold leading-snug">
                  {deckCard.title}
                </h3>
              </div>
            </PhotoFrame>

            <div className="p-6">
              <p className="text-sm leading-relaxed text-muted">
                {deckCard.description}
              </p>
              <p className="mt-2.5 text-xs text-subtle">
                Tip: {deckCard.insiderTip}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-rose-100 pt-4">
                <div>
                  <div className="font-mono text-lg font-bold text-ink">
                    {formatMoney(
                      effectiveActivityPrice(
                        deckCard.priceForTwoINR,
                        Boolean(sharedActivityIds[deckCard.id])
                      ),
                      currency
                    )}
                  </div>
                  <button
                    type="button"
                    aria-pressed={Boolean(sharedActivityIds[deckCard.id])}
                    onClick={() => onToggleSharedActivity(deckCard.id)}
                    className="cursor-pointer text-[11px] font-semibold text-rose-700 hover:underline"
                  >
                    {sharedActivityIds[deckCard.id]
                      ? 'Double-date split (-30%) • Switch to just us'
                      : 'Just us two • Split w/ couples (-30%)'}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDeckDecision(deckCard, 'skip')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-muted hover:bg-rose-50"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    Next
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeckDecision(deckCard, 'love')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
                  >
                    <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    Love & Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Photographic 2-Column Editorial Experience Cards */
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {listToShow.map((act: Activity) => {
            const assignedDay = selectedActivityDays[act.id];
            const isAdded = Boolean(assignedDay);
            const pickDay =
              targetDayByAct[act.id] ?? Math.min(act.defaultDay, totalDays);

            const aVote = Boolean(votes.partnerA[act.id]);
            const bVote = Boolean(votes.partnerB[act.id]);
            const myVote = activePartner === 'partnerA' ? aVote : bVote;
            const bothLove = aVote && bVote;
            const isGroupSplit = Boolean(sharedActivityIds[act.id]);
            const effectivePrice = effectiveActivityPrice(act.priceForTwoINR, isGroupSplit);

            return (
              <div
                key={act.id}
                className={`group flex flex-col justify-between overflow-hidden rounded-3xl border bg-white shadow-[0_2px_16px_rgba(36,17,26,0.04)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(36,17,26,0.09)] ${
                  isAdded
                    ? 'border-emerald-300 ring-1 ring-emerald-200'
                    : 'border-rose-200/70'
                }`}
              >
                <div>
                  <PhotoFrame
                    src={act.image ?? getActivityPhoto(act.id, act.category)}
                    fallbackSrc={destination.heroImage}
                    alt={act.title}
                    className="aspect-16/9 w-full"
                    imgClassName="transition-transform duration-500 group-hover:scale-105"
                  >
                    <div className="absolute inset-0 bg-linear-to-t from-black/55 via-transparent to-black/20" />
                    <div className="absolute left-3.5 right-3.5 top-3 flex items-center justify-between gap-2">
                      <span className="rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                        {act.category}
                        {act.priceForTwoINR <= 1500 ? ' • Budget Pick' : ''}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                        {act.coupleRating}
                      </span>
                    </div>
                    <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between text-[11px] font-medium text-white">
                      <span>
                        {act.bestTimeSlot} · {act.duration}
                      </span>
                      {bothLove && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/90 px-2 py-0.5 text-[10px] font-bold">
                          <Heart className="h-2.5 w-2.5 fill-current" aria-hidden="true" /> Match
                        </span>
                      )}
                    </div>
                  </PhotoFrame>

                  <div className="p-5 pb-3">
                    <h3 className="text-base font-bold leading-snug text-ink">
                      {act.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                      {act.description}
                    </p>
                    <p className="mt-2 text-[11px] text-subtle">
                      Tip: {act.insiderTip}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rose-100 px-5 py-3.5">
                  <div>
                    <div className="flex items-baseline gap-1.5 font-mono text-sm font-bold text-ink">
                      <span>{formatMoney(effectivePrice, currency)}</span>
                      {isGroupSplit && (
                        <span className="text-[11px] font-normal text-hint line-through">
                          {formatMoney(act.priceForTwoINR, currency)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-pressed={isGroupSplit}
                      onClick={() => onToggleSharedActivity(act.id)}
                      className={`cursor-pointer text-[11px] font-semibold hover:underline ${
                        isGroupSplit ? 'text-rose-700' : 'text-subtle'
                      }`}
                    >
                      {isGroupSplit ? 'Double-date split (-30%)' : 'Just us two • Split?'}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Love ${act.title} as ${
                        activePartner === 'partnerA' ? 'Partner A' : 'Partner B'
                      }`}
                      aria-pressed={myVote}
                      onClick={() => onToggleVote(act.id)}
                      className={`cursor-pointer rounded-xl border px-2.5 py-1.5 text-xs transition ${
                        myVote
                          ? 'border-rose-400 bg-rose-600 text-white'
                          : 'border-rose-200 bg-white text-muted hover:bg-rose-50'
                      }`}
                    >
                      <Heart
                        className={`inline h-3.5 w-3.5 ${myVote ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    <a
                      href={buildActivityBookingUrl(act, destination)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Check tickets for ${act.title}`}
                      title="Check availability / book"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-pink-200 bg-white text-rose-700 hover:bg-pink-50"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>

                    {isAdded ? (
                      <button
                        type="button"
                        onClick={() => onRemoveActivity(act.id)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        title="Click to remove from itinerary"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Day {assignedDay}
                      </button>
                    ) : (
                      <div className="flex items-center gap-1">
                        <select
                          aria-label={`Choose day for ${act.title}`}
                          value={pickDay}
                          onChange={(e) =>
                            setTargetDayByAct((prev) => ({
                              ...prev,
                              [act.id]: Number(e.target.value),
                            }))
                          }
                          className="cursor-pointer rounded-xl border border-rose-200 bg-white px-2 py-1.5 text-xs font-semibold text-ink"
                        >
                          {days.map((d) => (
                            <option key={d} value={d}>
                              D{d}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => onAddToDay(act.id, pickDay)}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-ink px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Add
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
