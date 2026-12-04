import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  Compass,
  BedDouble,
  Utensils,
  Users,
  Layers,
  PlusCircle,
  SlidersHorizontal,
  Sparkles,
  PiggyBank,
  MapPin,
} from 'lucide-react';
import { DESTINATIONS } from './data/destinations';
import { INITIAL_PLANNED_TRIP_CARDS } from './data/plannedTripCards';
import { MainTab, useTripPlanner } from './hooks/useTripPlanner';
import { useLocalStorage } from './hooks/useLocalStorage';
import { CoupleVibe, PlannedTripCard } from './types';
import { COUPLE_VIBES } from './data/destinations';
import { computeCardCompatibility } from './utils/compatibility';
import { sanitizeBooleanMap, sanitizeStringArray } from './utils/format';
import { buildTripIcsContent } from './utils/tripTools';
import { AppMode, SearchHeader } from './components/SearchHeader';
import { DestinationSelectorCard } from './components/DestinationSelectorCard';
import { DestinationHero } from './components/DestinationHero';
import { ItineraryView } from './components/ItineraryView';
import { TripSummaryCart } from './components/TripSummaryCart';
import { TripCardSwipeDeck } from './components/TripCardSwipeDeck';
import { TripCardDetailModal } from './components/TripCardDetailModal';
import { LoveJourneyIllustration } from './components/RomanticIllustrations';
import { SkipLink } from './components/Accessibility';

const ActivitiesExplorer = lazy(() =>
  import('./components/ActivitiesExplorer').then((m) => ({
    default: m.ActivitiesExplorer,
  }))
);
const StaysAndFlights = lazy(() =>
  import('./components/StaysAndFlights').then((m) => ({
    default: m.StaysAndFlights,
  }))
);
const FoodAndEssentials = lazy(() =>
  import('./components/FoodAndEssentials').then((m) => ({
    default: m.FoodAndEssentials,
  }))
);
const CouplesCommunityTab = lazy(() =>
  import('./components/CouplesCommunityTab').then((m) => ({
    default: m.CouplesCommunityTab,
  }))
);
const CreateTripCardStudio = lazy(() =>
  import('./components/CreateTripCardStudio').then((m) => ({
    default: m.CreateTripCardStudio,
  }))
);
const DestinationGalleryModal = lazy(() =>
  import('./components/DestinationGalleryModal').then((m) => ({
    default: m.DestinationGalleryModal,
  }))
);
const CommandPaletteModal = lazy(() =>
  import('./components/CommandPaletteModal').then((m) => ({
    default: m.CommandPaletteModal,
  }))
);
const AutoPlanModal = lazy(() =>
  import('./components/AutoPlanModal').then((m) => ({
    default: m.AutoPlanModal,
  }))
);

type DeckRegionFilter = 'all' | 'india' | 'global' | 'pocket';

function sanitizeTripCards(raw: unknown): PlannedTripCard[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is PlannedTripCard => {
    if (!item || typeof item !== 'object') return false;
    const c = item as Record<string, unknown>;
    return (
      typeof c.id === 'string' &&
      typeof c.destinationId === 'string' &&
      typeof c.title === 'string' &&
      typeof c.coupleNames === 'string'
    );
  });
}

export function App() {
  const [appMode, setAppMode] = useState<AppMode>('discover');
  const [deckFilter, setDeckFilter] = useState<DeckRegionFilter>('all');
  const [deckDestinationFilter, setDeckDestinationFilter] = useState<string>('all');
  const [customCards, setCustomCards] = useLocalStorage<PlannedTripCard[]>(
    'duovoyage_custom_cards',
    [],
    sanitizeTripCards
  );
  const [likedCardIds, setLikedCardIds] = useLocalStorage<string[]>(
    'duovoyage_liked_cards',
    [],
    sanitizeStringArray
  );
  const [passedCardIds, setPassedCardIds] = useLocalStorage<string[]>(
    'duovoyage_passed_cards',
    [],
    sanitizeStringArray
  );
  const [swipeHistory, setSwipeHistory] = useState<{ id: string; dir: 'left' | 'right' }[]>([]);
  const [joinedCardIds, setJoinedCardIds] = useLocalStorage<Record<string, boolean>>(
    'duovoyage_joined_cards',
    {},
    sanitizeBooleanMap
  );
  const [activeDetailCard, setActiveDetailCard] = useState<PlannedTripCard | null>(null);
  const [postBanner, setPostBanner] = useState('');

  const [galleryOpen, setGalleryOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [autoPlanOpen, setAutoPlanOpen] = useState(false);
  const exploreBtnRef = useRef<HTMLButtonElement>(null);
  const tabRefs = useRef<Partial<Record<MainTab, HTMLButtonElement | null>>>({});

  const {
    state,
    dispatch,
    destination,
    stopoverExtension,
    seasonFactor,
    totalDays,
    currentActivityDays,
    destGroupTrips,
    destMeetups,
    joinedTripId,
    joinedTrip,
    joinedMeetups,
    couplesGoingCount,
    itineraryByDay,
    selectedActivitiesList,
    selectedStay,
    selectedFlight,
    selectedTransportIndex,
    darkMode,
    toggleDarkMode,
    checkedPacking,
    togglePackItem,
    customPackingItems,
    applyPackingTemplate,
    savedTrips,
    saveCurrentTrip,
    justSaved,
    deleteSavedTrip,
    getShareablePlanUrl,
  } = useTripPlanner();

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, []);

  const allCards = useMemo(
    () => [...customCards, ...INITIAL_PLANNED_TRIP_CARDS],
    [customCards]
  );

  const destMap = useMemo(
    () => new Map(DESTINATIONS.map((d) => [d.id, d])),
    []
  );

  const deckCards = useMemo(() => {
    const swipedSet = new Set([...passedCardIds, ...likedCardIds]);
    return allCards.filter((card) => {
      if (swipedSet.has(card.id)) return false;
      if (deckDestinationFilter !== 'all' && card.destinationId !== deckDestinationFilter) {
        return false;
      }
      const d = destMap.get(card.destinationId);
      if (deckFilter === 'india' && d?.isInternational) return false;
      if (deckFilter === 'global' && !d?.isInternational) return false;
      if (deckFilter === 'pocket' && card.budgetTier !== 'Budget Cozy') return false;
      if (state.selectedVibe !== 'All Vibes' && card.vibe !== state.selectedVibe) {
        return false;
      }
      return true;
    });
  }, [
    allCards,
    passedCardIds,
    likedCardIds,
    deckFilter,
    deckDestinationFilter,
    state.selectedVibe,
    destMap,
  ]);

  const handleSwipeRight = (card: PlannedTripCard) => {
    setLikedCardIds((prev) => (prev.includes(card.id) ? prev : [card.id, ...prev]));
    setSwipeHistory((prev) => [...prev, { id: card.id, dir: 'right' }]);
  };

  const handleSwipeLeft = (card: PlannedTripCard) => {
    setPassedCardIds((prev) => (prev.includes(card.id) ? prev : [...prev, card.id]));
    setSwipeHistory((prev) => [...prev, { id: card.id, dir: 'left' }]);
  };

  const handleUndoLastSwipe = () => {
    const last = swipeHistory[swipeHistory.length - 1];
    if (!last) return;
    setSwipeHistory((prev) => prev.slice(0, -1));
    if (last.dir === 'right') {
      setLikedCardIds((prev) => prev.filter((id) => id !== last.id));
    } else {
      setPassedCardIds((prev) => prev.filter((id) => id !== last.id));
    }
  };

  const handleResetDeck = () => {
    setPassedCardIds([]);
    setLikedCardIds([]);
    setSwipeHistory([]);
    setDeckDestinationFilter('all');
    setDeckFilter('all');
    dispatch({ type: 'SET_VIBE', vibe: 'All Vibes' });
  };

  const handleClearDeckFilters = () => {
    setDeckDestinationFilter('all');
    setDeckFilter('all');
    dispatch({ type: 'SET_VIBE', vibe: 'All Vibes' });
  };

  const handleUnlikeCard = (cardId: string) => {
    setLikedCardIds((prev) => prev.filter((id) => id !== cardId));
    setSwipeHistory((prev) => prev.filter((item) => item.id !== cardId));
  };

  const handleDeleteCustomCard = (cardId: string) => {
    setCustomCards((prev) => prev.filter((c) => c.id !== cardId));
    setLikedCardIds((prev) => prev.filter((id) => id !== cardId));
    setPassedCardIds((prev) => prev.filter((id) => id !== cardId));
    setJoinedCardIds((prev) => {
      const next = { ...prev };
      delete next[cardId];
      return next;
    });
    if (activeDetailCard?.id === cardId) setActiveDetailCard(null);
  };

  const hasActiveDeckFilters =
    deckFilter !== 'all' ||
    deckDestinationFilter !== 'all' ||
    state.selectedVibe !== 'All Vibes';

  const handlePublishCard = (newCard: PlannedTripCard) => {
    setCustomCards((prev) => [newCard, ...prev]);
    setPassedCardIds((prev) => prev.filter((id) => id !== newCard.id));
    setLikedCardIds((prev) => prev.filter((id) => id !== newCard.id));
    setDeckFilter('all');
    setDeckDestinationFilter('all');
    dispatch({ type: 'SET_VIBE', vibe: 'All Vibes' });
    setAppMode('discover');
    setPostBanner(`Published "${newCard.title}" to the Swipe Deck!`);
    setTimeout(() => setPostBanner(''), 4000);
  };

  const handleCustomizeCardInPlanner = (card: PlannedTripCard) => {
    dispatch({ type: 'APPLY_CARD_TO_PLANNER', card });
    setAppMode('planner');
  };

  const handleDownloadIcs = () => {
    const ics = buildTripIcsContent({
      destination,
      stayName: selectedStay.name,
      activities: selectedActivitiesList,
    });
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `DuoVoyage-${destination.id}-${state.nights}N.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const selectedActivityStops = [...selectedActivitiesList]
    .sort((a, b) => a.day - b.day)
    .map((item) => ({ spotId: item.activity.mapSpotId, day: item.day }));

  const couplesPreview = Array.from(
    new Map(
      destGroupTrips.flatMap((t) => t.joinedCouples).map((c) => [c.id, c])
    ).values()
  );

  const plannerTabs: {
    id: MainTab;
    label: string;
    badge?: string;
    Icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'itinerary', label: 'Our Story', Icon: CalendarDays },
    { id: 'couples', label: 'Couples Joining', badge: `${couplesGoingCount}`, Icon: Users },
    { id: 'activities', label: 'Date Ideas', Icon: Compass },
    { id: 'stays', label: 'Romantic Stays', Icon: BedDouble },
    { id: 'essentials', label: 'Dining & Packing', Icon: Utensils },
  ];

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % plannerTabs.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + plannerTabs.length) % plannerTabs.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = plannerTabs.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      const nextTab = plannerTabs[nextIdx].id;
      dispatch({ type: 'SET_TAB', tab: nextTab });
      tabRefs.current[nextTab]?.focus();
    }
  };

  const detailCardDestination = activeDetailCard
    ? destMap.get(activeDetailCard.destinationId) ?? DESTINATIONS[0]
    : null;

  return (
    <div
      className={`min-h-screen bg-surface text-ink ${
        appMode === 'planner' ? 'pb-36 md:pb-12' : 'pb-24 md:pb-12'
      }`}
    >
      {/* Slim 60px Sticky Header (Place selection moved out!) */}
      <SearchHeader
        appMode={appMode}
        onChangeMode={setAppMode}
        deckCount={deckCards.length}
        onOpenCommandPalette={() => setCmdOpen(true)}
        onOpenAutoPlan={() => setAutoPlanOpen(true)}
        budgetMode={state.budgetMode}
        onChangeBudgetMode={(mode) => {
          dispatch({ type: 'SET_BUDGET_MODE', mode });
          if (mode === 'pocket') setDeckFilter('pocket');
          else if (deckFilter === 'pocket') setDeckFilter('all');
        }}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        currency={state.currency}
        onChangeCurrency={(currency) => dispatch({ type: 'SET_CURRENCY', currency })}
        savedTrips={savedTrips}
        onLoadSavedTrip={(plan) => {
          dispatch({ type: 'LOAD_SAVED_TRIP', plan });
          setAppMode('planner');
        }}
        onDeleteSavedTrip={deleteSavedTrip}
      />

      <SkipLink />

      <main id="main-content" className="mx-auto max-w-7xl space-y-5 px-3 py-4 sm:px-6 sm:py-6">
        {postBanner && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900"
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              {postBanner}
            </span>
            <button
              type="button"
              onClick={() => setPostBanner('')}
              className="cursor-pointer underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* MODE 1: SWIPE COUPLE TRIPS CARD SYSTEM */}
        {appMode === 'discover' && (
          <section className="animate-panel-enter space-y-5">
            {/* Editorial First-Look Romantic Showcase */}
            <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl border border-pink-200/80 bg-linear-to-br from-rose-50/90 via-white to-amber-50/60 px-5 py-4 shadow-[0_12px_36px_rgba(225,29,72,0.08)] dark:from-[#2C1020] dark:via-[#230B18] dark:to-[#29151B] sm:px-8 sm:py-5">
              <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                <div className="max-w-lg text-center sm:text-left">
                  <p className="font-romance text-2xl leading-none text-rose-600">
                    swipe right on your next escape
                  </p>
                  <h1 className="font-editorial mt-1 text-2xl font-bold tracking-tight text-ink sm:text-4xl">
                    Planned Couple Trips
                  </h1>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted sm:text-sm">
                    Discover curated couple getaways with live match scores, dates, stays & shared excursion savings — tap any card to zoom into full details.
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-semibold sm:justify-start">
                    <span className="rounded-full bg-rose-100/80 px-2.5 py-0.5 text-rose-800">
                      {deckCards.length} Ready to Swipe
                    </span>
                    <span className="rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-emerald-800">
                      Split Excursions -30%
                    </span>
                    <button
                      type="button"
                      onClick={() => setAppMode('post')}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-plum-950 px-3 py-0.5 text-white transition hover:bg-rose-700"
                    >
                      <PlusCircle className="h-3 w-3 text-rose-300" aria-hidden="true" />
                      Post Your Trip
                    </button>
                  </div>
                </div>

                <LoveJourneyIllustration className="w-52 shrink-0 sm:w-64" />
              </div>
            </div>

            {/* Mobile-Friendly In-Page Place & Filter Ribbon */}
            <div className="mx-auto max-w-2xl space-y-2.5 rounded-3xl border border-pink-200/80 bg-white p-3 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'india', label: 'India' },
                    { id: 'global', label: 'Global' },
                    { id: 'pocket', label: 'Pocket', icon: PiggyBank },
                  ].map((f) => {
                    const active = deckFilter === f.id;
                    const Icon = f.icon;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setDeckFilter(f.id as DeckRegionFilter)}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                          active
                            ? 'bg-plum-950 text-white'
                            : 'bg-pink-50/70 text-muted hover:bg-pink-100'
                        }`}
                      >
                        {Icon && (
                          <Icon className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                        )}
                        {f.label}
                      </button>
                    );
                  })}
                </div>

                <select
                  aria-label="Filter deck by mood"
                  value={state.selectedVibe}
                  onChange={(e) =>
                    dispatch({ type: 'SET_VIBE', vibe: e.target.value as CoupleVibe })
                  }
                  className="cursor-pointer rounded-full border border-pink-200 bg-pink-50/40 px-3 py-1.5 text-xs font-semibold text-ink"
                >
                  {COUPLE_VIBES.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              {/* Scrollable Destination Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto border-t border-pink-100 pt-2 pb-0.5">
                <button
                  type="button"
                  aria-pressed={deckDestinationFilter === 'all'}
                  onClick={() => setDeckDestinationFilter('all')}
                  className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    deckDestinationFilter === 'all'
                      ? 'bg-rose-600 text-white'
                      : 'bg-pink-50/60 text-muted hover:bg-pink-100'
                  }`}
                >
                  Any Place
                </button>
                {DESTINATIONS.map((d) => {
                  const active = deckDestinationFilter === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setDeckDestinationFilter(active ? 'all' : d.id)
                      }
                      className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        active
                          ? 'bg-rose-600 text-white'
                          : 'bg-pink-50/60 text-muted hover:bg-pink-100'
                      }`}
                    >
                      <MapPin className="h-3 w-3" aria-hidden="true" />
                      {d.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <TripCardSwipeDeck
              cards={deckCards}
              allCards={allCards}
              destinations={DESTINATIONS}
              preferredVibe={state.selectedVibe}
              preferredBudgetMode={state.budgetMode}
              preferredNights={state.nights}
              currency={state.currency}
              likedCardIds={likedCardIds}
              joinedCardIds={joinedCardIds}
              onSwipeRight={handleSwipeRight}
              onSwipeLeft={handleSwipeLeft}
              onUndoLastSwipe={handleUndoLastSwipe}
              canUndo={swipeHistory.length > 0}
              onResetDeck={handleResetDeck}
              hasActiveFilters={hasActiveDeckFilters}
              onClearFilters={handleClearDeckFilters}
              onOpenCardDetails={(card) => setActiveDetailCard(card)}
              onOpenCreateStudio={() => setAppMode('post')}
              onUnlikeCard={handleUnlikeCard}
              onDeleteCustomCard={handleDeleteCustomCard}
            />
          </section>
        )}

        {/* MODE 2: CREATE & POST YOUR COUPLE TRIP CARD */}
        {appMode === 'post' && (
          <Suspense
            fallback={
              <div className="rounded-3xl border border-pink-200 bg-white p-10 text-center text-xs text-subtle">
                Loading Couple Card Studio...
              </div>
            }
          >
            <CreateTripCardStudio
              destinations={DESTINATIONS}
              defaultDestinationId={destination.id}
              defaultCoupleNames={state.coupleNames}
              defaultCity={state.departureCity}
              currency={state.currency}
              onPublishCard={handlePublishCard}
            />
          </Suspense>
        )}

        {/* MODE 3: FULL CUSTOM TRIP PLANNER (with Redesigned In-Page Destination Selector!) */}
        {appMode === 'planner' && (
          <div className="animate-panel-enter space-y-5">
            <DestinationSelectorCard
              destinations={DESTINATIONS}
              selectedDestination={destination}
              onSelectDestination={(id) =>
                dispatch({ type: 'SELECT_DESTINATION', destinationId: id })
              }
              onOpenGallery={() => setGalleryOpen(true)}
              exploreBtnRef={exploreBtnRef}
              departureCity={state.departureCity}
              onChangeDeparture={(city) =>
                dispatch({ type: 'CHANGE_DEPARTURE', city })
              }
              nights={state.nights}
              onChangeNights={(nights) =>
                dispatch({ type: 'CHANGE_NIGHTS', nights })
              }
              selectedVibe={state.selectedVibe}
              onChangeVibe={(vibe) => dispatch({ type: 'SET_VIBE', vibe })}
            />

            <DestinationHero
              destination={destination}
              selectedActivityStops={selectedActivityStops}
              onJumpToActivities={() =>
                dispatch({ type: 'SET_TAB', tab: 'activities' })
              }
              couplesGoingCount={couplesGoingCount}
              couplesPreview={couplesPreview}
              joinedTripTitle={joinedTrip?.datesLabel}
              onJumpToCouples={() => dispatch({ type: 'SET_TAB', tab: 'couples' })}
            />

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-8">
                <nav
                  aria-label="Trip sections"
                  role="tablist"
                  className="flex gap-2 overflow-x-auto border-b border-rose-200/70 pb-2"
                >
                  {plannerTabs.map((tab, idx) => {
                    const active = state.activeTab === tab.id;
                    const Icon = tab.Icon;
                    return (
                      <button
                        key={tab.id}
                        ref={(el) => {
                          tabRefs.current[tab.id] = el;
                        }}
                        id={`tab-${tab.id}`}
                        type="button"
                        role="tab"
                        tabIndex={active ? 0 : -1}
                        aria-selected={active}
                        aria-controls={`panel-${tab.id}`}
                        aria-current={active ? 'page' : undefined}
                        onClick={() => dispatch({ type: 'SET_TAB', tab: tab.id })}
                        onKeyDown={(e) => handleTabKeyDown(e, idx)}
                        className={`flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                          active
                            ? 'bg-linear-to-r from-rose-600 to-pink-600 text-white shadow-sm shadow-pink-200'
                            : 'text-muted hover:bg-pink-50 hover:text-ink'
                        }`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        <span>{tab.label}</span>
                        {tab.badge && (
                          <span
                            className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                              active
                                ? 'bg-rose-500 text-white'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {tab.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>

                <div
                  role="tabpanel"
                  id={`panel-${state.activeTab}`}
                  aria-labelledby={`tab-${state.activeTab}`}
                >
                  {state.activeTab === 'itinerary' && (
                    <ItineraryView
                      destination={destination}
                      totalDays={totalDays}
                      itineraryByDay={itineraryByDay}
                      onMoveActivity={(activityId, day) =>
                        dispatch({ type: 'ADD_OR_MOVE_ACTIVITY', activityId, day })
                      }
                      onRemoveActivity={(activityId) =>
                        dispatch({ type: 'REMOVE_ACTIVITY', activityId })
                      }
                      onOpenActivitiesTab={() =>
                        dispatch({ type: 'SET_TAB', tab: 'activities' })
                      }
                      onResetDefaultPlan={() =>
                        dispatch({ type: 'RESET_DEFAULT_PLAN' })
                      }
                      currency={state.currency}
                      votes={state.votes}
                      activePartner={state.activePartner}
                      onChangePartner={(partner) =>
                        dispatch({ type: 'SET_PARTNER', partner })
                      }
                      onToggleVote={(activityId) =>
                        dispatch({ type: 'TOGGLE_VOTE', activityId })
                      }
                      sharedActivityIds={state.sharedActivityIds}
                      onToggleSharedActivity={(activityId) =>
                        dispatch({ type: 'TOGGLE_SHARED_ACTIVITY', activityId })
                      }
                    />
                  )}

                  {state.activeTab === 'couples' && (
                    <Suspense
                      fallback={
                        <div className="rounded-2xl border border-pink-100 bg-white p-8 text-center text-xs text-subtle">
                          Loading couples community...
                        </div>
                      }
                    >
                      <CouplesCommunityTab
                        destination={destination}
                        departureCity={state.departureCity}
                        selectedVibe={state.selectedVibe}
                        nights={state.nights}
                        currency={state.currency}
                        coupleNames={state.coupleNames}
                        onChangeCoupleNames={(names) =>
                          dispatch({ type: 'SET_COUPLE_NAMES', names })
                        }
                        groupTrips={destGroupTrips}
                        joinedTripId={joinedTripId}
                        onToggleJoinTrip={(tripId) =>
                          dispatch({ type: 'TOGGLE_JOIN_TRIP', tripId })
                        }
                        onCreateGroupTrip={(title, datesLabel) =>
                          dispatch({ type: 'CREATE_GROUP_TRIP', title, datesLabel })
                        }
                        meetups={destMeetups}
                        joinedMeetupIds={state.joinedMeetupIds}
                        onToggleMeetup={(meetupId) =>
                          dispatch({ type: 'TOGGLE_MEETUP', meetupId })
                        }
                        wavedCoupleIds={state.wavedCoupleIds}
                        onToggleWave={(coupleId) =>
                          dispatch({ type: 'TOGGLE_WAVE', coupleId })
                        }
                        loungeMessages={state.loungeByDest[destination.id] ?? []}
                        onSendLoungeMessage={(text) =>
                          dispatch({ type: 'SEND_LOUNGE_MESSAGE', text })
                        }
                      />
                    </Suspense>
                  )}

                  {state.activeTab === 'activities' && (
                    <Suspense
                      fallback={
                        <div className="rounded-2xl border border-pink-100 bg-white p-8 text-center text-xs text-subtle">
                          Loading date ideas...
                        </div>
                      }
                    >
                      <ActivitiesExplorer
                        destination={destination}
                        totalDays={totalDays}
                        selectedVibe={state.selectedVibe}
                        selectedActivityDays={currentActivityDays}
                        onAddToDay={(activityId, day) =>
                          dispatch({ type: 'ADD_OR_MOVE_ACTIVITY', activityId, day })
                        }
                        onRemoveActivity={(activityId) =>
                          dispatch({ type: 'REMOVE_ACTIVITY', activityId })
                        }
                        currency={state.currency}
                        votes={state.votes}
                        activePartner={state.activePartner}
                        onChangePartner={(partner) =>
                          dispatch({ type: 'SET_PARTNER', partner })
                        }
                        onToggleVote={(activityId) =>
                          dispatch({ type: 'TOGGLE_VOTE', activityId })
                        }
                        sharedActivityIds={state.sharedActivityIds}
                        onToggleSharedActivity={(activityId) =>
                          dispatch({ type: 'TOGGLE_SHARED_ACTIVITY', activityId })
                        }
                      />
                    </Suspense>
                  )}

                  {state.activeTab === 'stays' && (
                    <Suspense
                      fallback={
                        <div className="rounded-2xl border border-pink-100 bg-white p-8 text-center text-xs text-subtle">
                          Loading stays & flights...
                        </div>
                      }
                    >
                      <StaysAndFlights
                        destination={destination}
                        nights={state.nights}
                        totalDays={totalDays}
                        departureCity={state.departureCity}
                        selectedStayId={selectedStay.id}
                        onSelectStay={(stayId) =>
                          dispatch({ type: 'SELECT_STAY', stayId })
                        }
                        selectedFlightId={selectedFlight.id}
                        onSelectFlight={(flightId) =>
                          dispatch({ type: 'SELECT_FLIGHT', flightId })
                        }
                        selectedTransportIndex={selectedTransportIndex}
                        onSelectTransportIndex={(index) =>
                          dispatch({ type: 'SELECT_TRANSPORT_INDEX', index })
                        }
                        includeLocalTransport={state.includeLocalTransport}
                        onToggleTransport={(enabled) =>
                          dispatch({ type: 'TOGGLE_TRANSPORT', enabled })
                        }
                        seasonFactor={seasonFactor}
                        currency={state.currency}
                      />
                    </Suspense>
                  )}

                  {state.activeTab === 'essentials' && (
                    <Suspense
                      fallback={
                        <div className="rounded-2xl border border-pink-100 bg-white p-8 text-center text-xs text-subtle">
                          Loading dining & packing...
                        </div>
                      }
                    >
                      <FoodAndEssentials
                        destination={destination}
                        currency={state.currency}
                        checkedPacking={checkedPacking}
                        onTogglePackItem={togglePackItem}
                        customPackingItems={customPackingItems}
                        onApplyPackingTemplate={applyPackingTemplate}
                      />
                    </Suspense>
                  )}
                </div>
              </div>

              <div className="lg:col-span-4">
                <TripSummaryCart
                  destination={destination}
                  stopoverExtension={stopoverExtension}
                  includeStopover={state.includeStopover}
                  onToggleStopover={(enabled) =>
                    dispatch({ type: 'TOGGLE_STOPOVER', enabled })
                  }
                  season={state.season}
                  onChangeSeason={(season) =>
                    dispatch({ type: 'SET_SEASON', season })
                  }
                  seasonFactor={seasonFactor}
                  budgetMode={state.budgetMode}
                  onChangeBudgetMode={(mode) =>
                    dispatch({ type: 'SET_BUDGET_MODE', mode })
                  }
                  departureCity={state.departureCity}
                  nights={state.nights}
                  totalDays={totalDays}
                  selectedStay={selectedStay}
                  selectedFlight={selectedFlight}
                  selectedTransportIndex={selectedTransportIndex}
                  selectedActivities={selectedActivitiesList}
                  includeLocalTransport={state.includeLocalTransport}
                  includeDiningEstimate={state.includeDiningEstimate}
                  onToggleDiningEstimate={(enabled) =>
                    dispatch({ type: 'TOGGLE_DINING', enabled })
                  }
                  currency={state.currency}
                  onSaveTrip={saveCurrentTrip}
                  justSaved={justSaved}
                  joinedTrip={joinedTrip}
                  joinedMeetups={joinedMeetups}
                  sharedActivityIds={state.sharedActivityIds}
                  getShareablePlanUrl={getShareablePlanUrl}
                  onDownloadIcs={handleDownloadIcs}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Native-Style Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="no-print fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-4 border-t border-pink-200/80 bg-white/95 backdrop-blur-lg md:hidden"
      >
        <button
          type="button"
          aria-current={appMode === 'discover' ? 'page' : undefined}
          onClick={() => setAppMode('discover')}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
            appMode === 'discover' ? 'text-rose-600' : 'text-subtle'
          }`}
        >
          <Layers className="h-5 w-5" aria-hidden="true" />
          <span>Swipe</span>
        </button>

        <button
          type="button"
          aria-current={appMode === 'post' ? 'page' : undefined}
          onClick={() => setAppMode('post')}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
            appMode === 'post' ? 'text-rose-600' : 'text-subtle'
          }`}
        >
          <PlusCircle className="h-5 w-5" aria-hidden="true" />
          <span>Post Card</span>
        </button>

        <button
          type="button"
          aria-current={appMode === 'planner' ? 'page' : undefined}
          onClick={() => setAppMode('planner')}
          className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${
            appMode === 'planner' ? 'text-rose-600' : 'text-subtle'
          }`}
        >
          <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
          <span>Planner</span>
        </button>

        <button
          type="button"
          aria-expanded={galleryOpen}
          onClick={() => setGalleryOpen(true)}
          className="flex cursor-pointer flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-subtle"
        >
          <MapPin className="h-5 w-5" aria-hidden="true" />
          <span>Places</span>
        </button>
      </nav>

      {/* Cool Zoom-In Full Details Modal */}
      <TripCardDetailModal
        card={activeDetailCard}
        destination={detailCardDestination}
        compatibility={
          activeDetailCard
            ? computeCardCompatibility(activeDetailCard, {
                preferredVibe: state.selectedVibe,
                preferredBudgetMode: state.budgetMode,
                preferredNights: state.nights,
              })
            : 95
        }
        currency={state.currency}
        isLiked={activeDetailCard ? likedCardIds.includes(activeDetailCard.id) : false}
        isJoined={activeDetailCard ? Boolean(joinedCardIds[activeDetailCard.id]) : false}
        onToggleLike={(cardId) =>
          setLikedCardIds((prev) =>
            prev.includes(cardId) ? prev.filter((x) => x !== cardId) : [cardId, ...prev]
          )
        }
        onToggleJoin={(cardId) =>
          setJoinedCardIds((prev) => ({ ...prev, [cardId]: !prev[cardId] }))
        }
        onClose={() => setActiveDetailCard(null)}
        onCustomizeInPlanner={handleCustomizeCardInPlanner}
        loungeMessages={
          activeDetailCard ? state.loungeByDest[activeDetailCard.destinationId] ?? [] : []
        }
        onSendMessage={(destId, text) =>
          dispatch({ type: 'SEND_LOUNGE_MESSAGE', destinationId: destId, text })
        }
      />

      <Suspense fallback={null}>
        {galleryOpen && (
          <DestinationGalleryModal
            open={galleryOpen}
            onClose={() => {
              setGalleryOpen(false);
              exploreBtnRef.current?.focus();
            }}
            destinations={DESTINATIONS}
            selectedDestinationId={
              appMode === 'discover' && deckDestinationFilter !== 'all'
                ? deckDestinationFilter
                : destination.id
            }
            onSelectDestination={(id) => {
              dispatch({ type: 'SELECT_DESTINATION', destinationId: id });
              if (appMode === 'discover') {
                setDeckDestinationFilter(id);
              } else {
                setAppMode('planner');
              }
            }}
            currency={state.currency}
          />
        )}

        {cmdOpen && (
          <CommandPaletteModal
            open={cmdOpen}
            onClose={() => setCmdOpen(false)}
            destinations={DESTINATIONS}
            onSelectDestination={(id) => {
              dispatch({ type: 'SELECT_DESTINATION', destinationId: id });
              setAppMode('planner');
            }}
            onSelectTab={(tab) => {
              dispatch({ type: 'SET_TAB', tab });
              setAppMode('planner');
            }}
            onOpenAutoPlan={() => setAutoPlanOpen(true)}
            onExportIcs={handleDownloadIcs}
            onPrintPdf={() => window.print()}
            darkMode={darkMode}
            onToggleDarkMode={toggleDarkMode}
          />
        )}

        {autoPlanOpen && (
          <AutoPlanModal
            open={autoPlanOpen}
            onClose={() => setAutoPlanOpen(false)}
            destination={destination}
            departureCity={state.departureCity}
            nights={state.nights}
            initialVibe={state.selectedVibe}
            seasonFactor={seasonFactor}
            currency={state.currency}
            onApply={(result, vibe) => {
              dispatch({ type: 'APPLY_AUTO_PLAN', result, vibe });
              setAppMode('planner');
            }}
          />
        )}
      </Suspense>
    </div>
  );
}

export default App;
