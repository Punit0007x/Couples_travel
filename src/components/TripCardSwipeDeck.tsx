import React, { useRef, useState } from 'react';
import {
  Heart,
  X,
  RotateCcw,
  Calendar,
  MapPin,
  Users,
  Sparkles,
  ShieldCheck,
  Maximize2,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  BudgetMode,
  CoupleVibe,
  CurrencyCode,
  Destination,
  PlannedTripCard,
} from '../types';
import { formatMoney } from '../utils/format';
import { computeCardCompatibility } from '../utils/compatibility';
import { PhotoFrame } from './PhotoFrame';
import { DeckSideDoodles, HeartBurstOverlay } from './RomanticIllustrations';

interface TripCardSwipeDeckProps {
  cards: PlannedTripCard[];
  allCards: PlannedTripCard[];
  destinations: Destination[];
  preferredVibe: CoupleVibe;
  preferredBudgetMode: BudgetMode;
  preferredNights: number;
  currency: CurrencyCode;
  likedCardIds: string[];
  joinedCardIds: Record<string, boolean>;
  onSwipeRight: (card: PlannedTripCard) => void;
  onSwipeLeft: (card: PlannedTripCard) => void;
  onUndoLastSwipe: () => void;
  canUndo: boolean;
  onResetDeck: () => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  onOpenCardDetails: (card: PlannedTripCard) => void;
  onOpenCreateStudio: () => void;
  onUnlikeCard: (cardId: string) => void;
  onDeleteCustomCard: (cardId: string) => void;
}

export const TripCardSwipeDeck: React.FC<TripCardSwipeDeckProps> = ({
  cards,
  allCards,
  destinations,
  preferredVibe,
  preferredBudgetMode,
  preferredNights,
  currency,
  likedCardIds,
  joinedCardIds,
  onSwipeRight,
  onSwipeLeft,
  onUndoLastSwipe,
  canUndo,
  onResetDeck,
  hasActiveFilters,
  onClearFilters,
  onOpenCardDetails,
  onOpenCreateStudio,
  onUnlikeCard,
  onDeleteCustomCard,
}) => {
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [exitDirection, setExitDirection] = useState<'left' | 'right' | null>(null);
  const [likeBurstId, setLikeBurstId] = useState(0);

  const startPosRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const didMoveRef = useRef(false);

  const destMap = new Map(destinations.map((d) => [d.id, d]));
  const topCard = cards[0];
  const nextCard = cards[1];

  const triggerSwipe = (dir: 'left' | 'right') => {
    if (!topCard || exitDirection) return;
    if (dir === 'right') {
      setLikeBurstId((n) => n + 1);
    }
    setExitDirection(dir);
    setTimeout(() => {
      if (dir === 'right') onSwipeRight(topCard);
      else onSwipeLeft(topCard);
      setExitDirection(null);
      setDragOffset({ x: 0, y: 0 });
    }, 220);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (exitDirection) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startPosRef.current = { x: e.clientX, y: e.clientY, time: Date.now() };
    didMoveRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !startPosRef.current) return;
    const dx = e.clientX - startPosRef.current.x;
    const dy = e.clientY - startPosRef.current.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
      didMoveRef.current = true;
    }
    setDragOffset({ x: dx, y: dy * 0.25 });
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    const elapsed = startPosRef.current ? Date.now() - startPosRef.current.time : 999;
    setIsDragging(false);
    startPosRef.current = null;

    const fastFlickRight = dragOffset.x > 48 && elapsed < 220;
    const fastFlickLeft = dragOffset.x < -48 && elapsed < 220;

    if (dragOffset.x > 85 || fastFlickRight) {
      triggerSwipe('right');
    } else if (dragOffset.x < -85 || fastFlickLeft) {
      triggerSwipe('left');
    } else if (!didMoveRef.current && topCard) {
      setDragOffset({ x: 0, y: 0 });
      onOpenCardDetails(topCard);
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  };

  const handleDeckKeyDown = (e: React.KeyboardEvent) => {
    if (!topCard) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      triggerSwipe('right');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      triggerSwipe('left');
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (e.target === e.currentTarget) {
        e.preventDefault();
        onOpenCardDetails(topCard);
      }
    }
  };

  const likedCards = likedCardIds
    .map((id) => allCards.find((c) => c.id === id))
    .filter((c): c is PlannedTripCard => Boolean(c));

  const getTransform = () => {
    if (exitDirection === 'right') {
      return 'translate3d(420px, 24px, 0) rotate(16deg)';
    }
    if (exitDirection === 'left') {
      return 'translate3d(-420px, 24px, 0) rotate(-16deg)';
    }
    return `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(${dragOffset.x * 0.045}deg)`;
  };

  const likeStampOpacity =
    exitDirection === 'right' ? 1 : Math.min(1, Math.max(0, (dragOffset.x - 24) / 80));
  const passStampOpacity =
    exitDirection === 'left' ? 1 : Math.min(1, Math.max(0, (-dragOffset.x - 24) / 80));

  return (
    <div className="space-y-8">
      {/* Main Swipe Stack Centerpiece with Romantic Side Doodles & Ambient Aura */}
      <div
        className="relative mx-auto max-w-md"
        onKeyDown={handleDeckKeyDown}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-10 -inset-y-4 -z-10 rounded-full bg-radial from-rose-300/30 via-pink-200/15 to-transparent blur-3xl dark:from-rose-600/20"
        />
        <DeckSideDoodles />
        <HeartBurstOverlay burstId={likeBurstId} />
        {!topCard ? (
          <div className="flex min-h-[435px] flex-col items-center justify-center rounded-3xl border border-dashed border-pink-300 bg-white p-8 text-center shadow-sm sm:min-h-[460px]">
            <Sparkles className="h-10 w-10 text-rose-500" aria-hidden="true" />
            <p className="font-romance mt-2 text-2xl text-rose-600">
              {hasActiveFilters ? 'no trips match this filter' : 'you’ve seen every trip'}
            </p>
            <h2 className="font-editorial text-2xl font-bold text-ink">
              {hasActiveFilters
                ? 'Try Widening Your Place, Budget, or Mood Filter'
                : 'Ready to Explore Your Likes or Post Your Own?'}
            </h2>
            <p className="mt-2 text-xs text-subtle">
              {hasActiveFilters
                ? 'Clear the active filters to see all planned couple getaways, or post your own card!'
                : 'Replay the swipe stack or publish your own couple trip card for other couples to join!'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={onClearFilters}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-pink-200 bg-white px-4 py-2 text-xs font-bold text-ink hover:bg-pink-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear Active Filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onResetDeck}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-pink-200 bg-white px-4 py-2 text-xs font-bold text-ink hover:bg-pink-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Replay All Trips
                </button>
              )}
              <button
                type="button"
                onClick={onOpenCreateStudio}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Post Your Trip Card
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Card Stack Container */}
            <div className="relative h-[435px] w-full select-none sm:h-[515px]">
              {/* Next Card Underneath */}
              {nextCard && (() => {
                const nextDest = destMap.get(nextCard.destinationId);
                return (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 scale-[0.96] translate-y-3 overflow-hidden rounded-3xl border border-pink-200 bg-white opacity-75 shadow-md transition-transform duration-200"
                  >
                    <PhotoFrame
                      src={nextDest?.heroImage}
                      alt=""
                      className="h-full w-full"
                    >
                      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/25 to-transparent" />
                    </PhotoFrame>
                  </div>
                );
              })()}

              {/* Active Top Draggable Card */}
              {(() => {
                const dest = destMap.get(topCard.destinationId);
                const compatibility = computeCardCompatibility(topCard, {
                  preferredVibe,
                  preferredBudgetMode,
                  preferredNights,
                });
                const isJoined = Boolean(joinedCardIds[topCard.id]);
                const currentCount = topCard.joinedCouplesCount + (isJoined ? 1 : 0);

                return (
                  <div
                    role="region"
                    aria-label={`${topCard.title} by ${topCard.coupleNames}`}
                    tabIndex={0}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    style={{
                      transform: getTransform(),
                      transition: isDragging
                        ? 'none'
                        : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease',
                      opacity: exitDirection ? 0 : 1,
                      touchAction: 'pan-y',
                    }}
                    className="group absolute inset-0 cursor-grab overflow-hidden rounded-3xl border border-pink-200 bg-plum-950 text-white shadow-[0_18px_45px_rgba(225,29,72,0.18)] active:cursor-grabbing"
                  >
                    <PhotoFrame
                      src={dest?.heroImage}
                      alt={`${dest?.name ?? topCard.destinationId} trip`}
                      className="h-full w-full"
                      imgClassName="transition-transform duration-700 group-hover:scale-[1.02]"
                      priority
                    >
                      {/* Warm Rose-Velvet Overlay */}
                      <div className="absolute inset-0 bg-linear-to-t from-[#240614]/95 via-[#3B0D24]/40 to-black/35" />

                      {/* LIKE & PASS Drag Stamps */}
                      <div
                        style={{ opacity: likeStampOpacity }}
                        className="pointer-events-none absolute left-6 top-16 -rotate-12 rounded-2xl border-4 border-emerald-400 bg-emerald-500/20 px-4 py-1.5 text-2xl font-black tracking-widest text-emerald-300 backdrop-blur-xs"
                      >
                        LIKE
                      </div>
                      <div
                        style={{ opacity: passStampOpacity }}
                        className="pointer-events-none absolute right-6 top-16 rotate-12 rounded-2xl border-4 border-rose-400 bg-rose-500/20 px-4 py-1.5 text-2xl font-black tracking-widest text-rose-200 backdrop-blur-xs"
                      >
                        PASS
                      </div>

                      {/* Top Card Bar: Compatibility % + Budget Tier */}
                      <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-linear-to-r from-emerald-500 to-teal-500 px-3 py-1 font-mono text-xs font-bold text-white shadow-md">
                          <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                          {compatibility}% Match
                        </span>

                        <div className="flex items-center gap-1.5">
                          <span
                            className={`rounded-full px-3 py-1 text-[11px] font-bold backdrop-blur-md ${
                              topCard.budgetTier === 'Budget Cozy'
                                ? 'bg-emerald-950/75 text-emerald-200 ring-1 ring-emerald-400/50'
                                : 'bg-black/45 text-pink-100 ring-1 ring-white/20'
                            }`}
                          >
                            {topCard.budgetTier}
                          </span>
                          <button
                            type="button"
                            aria-label="Open full trip details"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenCardDetails(topCard);
                            }}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition hover:bg-rose-600"
                            title="Zoom into full trip details"
                          >
                            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {/* Bottom Details Block */}
                      <div className="absolute inset-x-0 bottom-0 space-y-2.5 p-4 sm:space-y-3 sm:p-6">
                        {/* Host Couple Row */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white ring-2 ring-pink-200/70 ${topCard.avatarColor}`}
                            >
                              {topCard.coupleInitials}
                            </span>
                            <div>
                              <div className="flex items-center gap-1 text-sm font-bold text-white">
                                {topCard.coupleNames}
                                {topCard.verified && (
                                  <ShieldCheck
                                    className="h-4 w-4 text-emerald-300"
                                    aria-label="Verified couple"
                                  />
                                )}
                              </div>
                              <div className="text-[11px] text-pink-200">
                                {topCard.coupleAges} · From {topCard.coupleCity}
                              </div>
                            </div>
                          </div>

                          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                            <Users className="h-3 w-3 text-pink-200" aria-hidden="true" />
                            {currentCount}/{topCard.maxCouples} Couples
                          </span>
                        </div>

                        {/* Destination + Title */}
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-pink-200">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
                              {dest?.name ?? topCard.destinationId}, {dest?.country}
                            </span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                              {topCard.datesLabel} ({topCard.nights}N)
                            </span>
                          </div>
                          <h2 className="mt-1 font-editorial text-xl font-bold leading-snug text-white sm:text-2xl">
                            {topCard.title}
                          </h2>
                          <p className="mt-1 line-clamp-2 text-xs text-pink-100/90">
                            {topCard.lookingFor}
                          </p>
                        </div>

                        {/* Places They Are Going Pills */}
                        <div className="flex flex-wrap gap-1.5">
                          {topCard.spotsToVisit.slice(0, 3).map((spot) => (
                            <span
                              key={spot}
                              className="rounded-full border border-white/20 bg-black/35 px-2.5 py-0.5 text-[11px] font-medium text-pink-50 backdrop-blur-xs"
                            >
                              {spot}
                            </span>
                          ))}
                          {topCard.spotsToVisit.length > 3 && (
                            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-pink-200">
                              +{topCard.spotsToVisit.length - 3} more
                            </span>
                          )}
                        </div>

                        {/* Bottom Price & Tap Hint */}
                        <div className="flex items-center justify-between border-t border-white/15 pt-3">
                          <div>
                            <div className="font-mono text-lg font-bold text-white">
                              {formatMoney(topCard.estimatedPerCoupleINR, currency)}
                              <span className="ml-1 font-sans text-[11px] font-normal text-pink-200">
                                / couple
                              </span>
                            </div>
                            <div className="text-[10px] text-emerald-300">
                              Save ~{topCard.splitSavingsPercent}% splitting together
                            </div>
                          </div>

                          <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenCardDetails(topCard);
                            }}
                            className="cursor-pointer rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-ink shadow-sm transition hover:bg-pink-100"
                          >
                            View Full Plan →
                          </button>
                        </div>
                      </div>
                    </PhotoFrame>
                  </div>
                );
              })()}
            </div>

            {/* Tactile Swipe Control Buttons */}
            <div className="mt-5 flex items-center justify-center gap-4" role="group" aria-label="Swipe actions">
              <button
                type="button"
                disabled={!canUndo}
                onClick={onUndoLastSwipe}
                aria-label="Undo last swipe"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-pink-200 bg-white text-subtle shadow-sm transition hover:border-pink-400 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                title="Undo last swipe"
              >
                <RotateCcw className="h-4.5 w-4.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => triggerSwipe('left')}
                aria-label="Pass on this trip (Swipe Left)"
                className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-rose-200 bg-white text-rose-600 shadow-md transition hover:scale-105 hover:bg-rose-50"
                title="Pass (Left Arrow)"
              >
                <X className="h-7 w-7" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onOpenCardDetails(topCard)}
                aria-label="Zoom into trip full details"
                className="flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-pink-200 bg-white px-4 text-xs font-bold text-ink shadow-sm transition hover:border-rose-300 hover:bg-pink-50"
              >
                <Maximize2 className="h-3.5 w-3.5 text-rose-600" aria-hidden="true" />
                Full Plan
              </button>

              <button
                type="button"
                onClick={() => triggerSwipe('right')}
                aria-label="Like this trip (Swipe Right)"
                className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-linear-to-br from-rose-500 to-pink-600 text-white shadow-lg shadow-pink-300/60 transition hover:scale-105"
                title="Like (Right Arrow)"
              >
                <Heart className="animate-heartbeat h-7 w-7 fill-current" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2.5 text-center text-[11px] text-subtle" aria-live="polite" aria-atomic="true">
              Drag card left/right, use ← / → keys, or click a card to zoom into full details
            </p>
          </>
        )}
      </div>

      {/* Liked Couple Trips Quick Strip */}
      {likedCards.length > 0 && (
        <section className="rounded-3xl border border-pink-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-romance text-lg leading-none text-rose-600">
                shortlisted together
              </p>
              <h2 className="font-editorial text-lg font-bold text-ink">
                Trips You Liked ({likedCards.length})
              </h2>
            </div>
            <span className="text-xs text-subtle">Click any card to zoom into full itinerary</span>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {likedCards.map((card) => {
              const dest = destMap.get(card.destinationId);
              const compat = computeCardCompatibility(card, {
                preferredVibe,
                preferredBudgetMode,
                preferredNights,
              });
              const isJoined = Boolean(joinedCardIds[card.id]);

              return (
                <div
                  key={card.id}
                  className="group relative flex items-center gap-2 rounded-2xl border border-pink-100 bg-pink-50/30 p-2.5 transition hover:-translate-y-0.5 hover:border-rose-300 hover:bg-white hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => onOpenCardDetails(card)}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
                  >
                    <PhotoFrame
                      src={dest?.heroImage}
                      alt={card.title}
                      className="h-16 w-20 shrink-0 rounded-xl"
                      imgClassName="transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                        <span className="text-emerald-700">{compat}% Match</span>
                        <span>•</span>
                        <span className="text-rose-700">{card.datesLabel}</span>
                        {card.isUserCreated && (
                          <span className="rounded-full bg-rose-100 px-1.5 py-0.2 text-[9px] text-rose-700">
                            Yours
                          </span>
                        )}
                      </div>
                      <div className="truncate text-sm font-bold text-ink">
                        {dest?.name ?? card.destinationId} • {card.coupleNames}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-subtle">
                        <span className="font-mono font-semibold text-ink">
                          {formatMoney(card.estimatedPerCoupleINR, currency)}
                        </span>
                        {isJoined && (
                          <span className="font-bold text-emerald-700">Joined ✓</span>
                        )}
                      </div>
                    </div>
                  </button>

                  <div className="flex shrink-0 flex-col gap-1">
                    <button
                      type="button"
                      aria-label={`Unlike ${card.title}`}
                      onClick={() => onUnlikeCard(card.id)}
                      title="Remove from likes"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-subtle transition hover:bg-rose-100 hover:text-rose-700"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    {card.isUserCreated && (
                      <button
                        type="button"
                        aria-label={`Delete your posted card ${card.title}`}
                        onClick={() => onDeleteCustomCard(card.id)}
                        title="Delete posted card"
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-subtle transition hover:bg-red-100 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
