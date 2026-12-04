import { useEffect, useMemo, useReducer, useState } from 'react';
import { DESTINATIONS } from '../data/destinations';
import {
  COUPLE_GROUP_TRIPS,
  COUPLE_MEETUPS,
  INITIAL_LOUNGE_MESSAGES,
} from '../data/couplesCommunity';
import { STOPOVER_EXTENSIONS } from '../data/stopoverExtensions';
import {
  Activity,
  BudgetMode,
  CoupleGroupTrip,
  CoupleVibe,
  CurrencyCode,
  DepartureCity,
  Destination,
  LoungeMessage,
  PartnerVotes,
  PlannedTripCard,
  SavedTripPlan,
} from '../types';
import {
  clampDay,
  sanitizeBooleanMap,
  sanitizeSavedTrips,
} from '../utils/format';
import {
  AutoPlanResult,
  buildCardPlannerState,
  decodeTripPlanFromParam,
  encodeTripPlanToParam,
  SEASON_MULTIPLIERS,
  SeasonTier,
} from '../utils/tripTools';
import { useLocalStorage } from './useLocalStorage';

export type MainTab = 'itinerary' | 'couples' | 'activities' | 'stays' | 'essentials';

function buildDefaultActivityDays(
  dest: Destination,
  totalDays: number
): Record<string, number> {
  const map: Record<string, number> = {};
  dest.activities.slice(0, 5).forEach((act) => {
    map[act.id] = clampDay(act.defaultDay, totalDays);
  });
  return map;
}

function getDefaultFlightId(dest: Destination, city: DepartureCity): string {
  const match = dest.flights.find((f) => f.recommendedFor === city);
  return match?.id ?? dest.flights[0].id;
}

interface PlannerState {
  destinationId: string;
  departureCity: DepartureCity;
  nights: number;
  selectedVibe: CoupleVibe;
  currency: CurrencyCode;
  season: SeasonTier;
  budgetMode: BudgetMode;
  includeStopover: boolean;
  activeTab: MainTab;
  activePartner: 'partnerA' | 'partnerB';
  coupleNames: string;
  activityDaysByDest: Record<string, Record<string, number>>;
  sharedActivityIds: Record<string, boolean>;
  groupTrips: CoupleGroupTrip[];
  joinedTripByDest: Record<string, string | null>;
  joinedMeetupIds: Record<string, boolean>;
  wavedCoupleIds: Record<string, boolean>;
  loungeByDest: Record<string, LoungeMessage[]>;
  selectedStayByDest: Record<string, string>;
  selectedFlightByDest: Record<string, string>;
  selectedTransportIndexByDest: Record<string, number>;
  includeLocalTransport: boolean;
  includeDiningEstimate: boolean;
  votes: PartnerVotes;
}

type Action =
  | { type: 'SELECT_DESTINATION'; destinationId: string }
  | { type: 'CHANGE_DEPARTURE'; city: DepartureCity }
  | { type: 'CHANGE_NIGHTS'; nights: number }
  | { type: 'SET_VIBE'; vibe: CoupleVibe }
  | { type: 'SET_CURRENCY'; currency: CurrencyCode }
  | { type: 'SET_SEASON'; season: SeasonTier }
  | { type: 'SET_BUDGET_MODE'; mode: BudgetMode }
  | { type: 'TOGGLE_STOPOVER'; enabled: boolean }
  | { type: 'SET_TAB'; tab: MainTab }
  | { type: 'SET_PARTNER'; partner: 'partnerA' | 'partnerB' }
  | { type: 'SET_COUPLE_NAMES'; names: string }
  | { type: 'ADD_OR_MOVE_ACTIVITY'; activityId: string; day: number }
  | { type: 'REMOVE_ACTIVITY'; activityId: string }
  | { type: 'RESET_DEFAULT_PLAN' }
  | { type: 'APPLY_AUTO_PLAN'; result: AutoPlanResult; vibe: CoupleVibe }
  | { type: 'APPLY_CARD_TO_PLANNER'; card: PlannedTripCard }
  | { type: 'TOGGLE_VOTE'; activityId: string }
  | { type: 'TOGGLE_SHARED_ACTIVITY'; activityId: string }
  | { type: 'SELECT_STAY'; stayId: string }
  | { type: 'SELECT_FLIGHT'; flightId: string }
  | { type: 'SELECT_TRANSPORT_INDEX'; index: number }
  | { type: 'TOGGLE_TRANSPORT'; enabled: boolean }
  | { type: 'TOGGLE_DINING'; enabled: boolean }
  | { type: 'TOGGLE_JOIN_TRIP'; tripId: string }
  | { type: 'CREATE_GROUP_TRIP'; title: string; datesLabel: string }
  | { type: 'TOGGLE_MEETUP'; meetupId: string }
  | { type: 'TOGGLE_WAVE'; coupleId: string }
  | { type: 'SEND_LOUNGE_MESSAGE'; text: string; destinationId?: string }
  | { type: 'LOAD_SAVED_TRIP'; plan: SavedTripPlan };

function getDest(id: string): Destination {
  return DESTINATIONS.find((d) => d.id === id) ?? DESTINATIONS[0];
}

function getCheapestStayId(dest: Destination): string {
  return [...dest.stays].sort((a, b) => a.pricePerNightINR - b.pricePerNightINR)[0].id;
}

function getCheapestFlightId(dest: Destination): string {
  return [...dest.flights].sort((a, b) => a.priceForTwoINR - b.priceForTwoINR)[0].id;
}

function getCheapestTransportIdx(dest: Destination): number {
  let minIdx = 0;
  dest.localTransport.forEach((t, idx) => {
    if (t.costPerDayINR < dest.localTransport[minIdx].costPerDayINR) minIdx = idx;
  });
  return minIdx;
}

function createInitialState(): PlannerState {
  const activityDaysByDest: Record<string, Record<string, number>> = {};
  const selectedStayByDest: Record<string, string> = {};
  const selectedFlightByDest: Record<string, string> = {};
  const selectedTransportIndexByDest: Record<string, number> = {};

  DESTINATIONS.forEach((d) => {
    activityDaysByDest[d.id] = buildDefaultActivityDays(d, d.recommendedNights + 1);
    selectedStayByDest[d.id] =
      d.stays.find((s) => s.tier === 'Boutique Luxury')?.id ?? d.stays[0].id;
    selectedFlightByDest[d.id] = getDefaultFlightId(d, 'Mumbai (BOM)');
    selectedTransportIndexByDest[d.id] = 0;
  });

  let savedCoupleNames = 'You & Partner';
  try {
    if (typeof window !== 'undefined') {
      const rawName = window.localStorage.getItem('duovoyage_couple_names');
      if (rawName) {
        const parsed = JSON.parse(rawName);
        if (typeof parsed === 'string' && parsed.trim()) {
          savedCoupleNames = parsed.trim();
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }

  const base: PlannerState = {
    destinationId: 'udaipur',
    departureCity: 'Mumbai (BOM)',
    nights: 4,
    selectedVibe: 'All Vibes',
    currency: 'INR',
    season: 'shoulder',
    budgetMode: 'standard',
    includeStopover: false,
    activeTab: 'itinerary',
    activePartner: 'partnerA',
    coupleNames: savedCoupleNames,
    activityDaysByDest,
    sharedActivityIds: { 'ud-1': true, 'ba-3': true, 'sa-1': true },
    groupTrips: COUPLE_GROUP_TRIPS,
    joinedTripByDest: {},
    joinedMeetupIds: {},
    wavedCoupleIds: {},
    loungeByDest: INITIAL_LOUNGE_MESSAGES,
    selectedStayByDest,
    selectedFlightByDest,
    selectedTransportIndexByDest,
    includeLocalTransport: true,
    includeDiningEstimate: true,
    votes: {
      partnerA: { 'ud-1': true, 'ud-4': true, 'ba-1': true },
      partnerB: { 'ud-1': true, 'ud-3': true, 'ba-1': true },
    },
  };

  // Hydrate shared link (?plan=...) if present and valid
  try {
    const param =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('plan')
        : null;
    if (param) {
      const decoded = decodeTripPlanFromParam(param);
      if (decoded?.d && DESTINATIONS.some((d) => d.id === decoded.d)) {
        const target = getDest(decoded.d);
        const nights =
          typeof decoded.n === 'number' && decoded.n >= 2 && decoded.n <= 8
            ? decoded.n
            : target.recommendedNights;
        const stayValid =
          typeof decoded.s === 'string' && target.stays.some((s) => s.id === decoded.s);
        const flightValid =
          typeof decoded.f === 'string' && target.flights.some((f) => f.id === decoded.f);
        const budgetMode: BudgetMode =
          decoded.bm === 'pocket' || decoded.bm === 'standard'
            ? decoded.bm
            : base.budgetMode;

        return {
          ...base,
          destinationId: target.id,
          departureCity: decoded.c ?? base.departureCity,
          nights,
          selectedVibe: decoded.v ?? base.selectedVibe,
          season: decoded.sn ?? base.season,
          budgetMode,
          coupleNames:
            typeof decoded.cn === 'string' && decoded.cn.trim()
              ? decoded.cn.trim()
              : base.coupleNames,
          includeStopover: Boolean(decoded.ext),
          selectedStayByDest: {
            ...base.selectedStayByDest,
            [target.id]: stayValid ? decoded.s! : base.selectedStayByDest[target.id],
          },
          selectedFlightByDest: {
            ...base.selectedFlightByDest,
            [target.id]: flightValid
              ? decoded.f!
              : getDefaultFlightId(target, decoded.c ?? base.departureCity),
          },
          activityDaysByDest: {
            ...base.activityDaysByDest,
            [target.id]:
              decoded.a && typeof decoded.a === 'object'
                ? decoded.a
                : base.activityDaysByDest[target.id],
          },
          sharedActivityIds:
            decoded.sh && typeof decoded.sh === 'object'
              ? { ...base.sharedActivityIds, ...sanitizeBooleanMap(decoded.sh) }
              : base.sharedActivityIds,
        };
      }
    }
  } catch {
    // Ignore malformed query string
  }

  return base;
}

function plannerReducer(state: PlannerState, action: Action): PlannerState {
  const dest = getDest(state.destinationId);
  const totalDays = state.nights + 1;

  switch (action.type) {
    case 'SELECT_DESTINATION': {
      const next = getDest(action.destinationId);
      const isPocket = state.budgetMode === 'pocket';
      return {
        ...state,
        destinationId: next.id,
        nights: next.recommendedNights,
        includeStopover: false,
        selectedStayByDest: isPocket
          ? { ...state.selectedStayByDest, [next.id]: getCheapestStayId(next) }
          : state.selectedStayByDest,
        selectedFlightByDest: {
          ...state.selectedFlightByDest,
          [next.id]: isPocket
            ? getCheapestFlightId(next)
            : getDefaultFlightId(next, state.departureCity),
        },
        selectedTransportIndexByDest: isPocket
          ? {
              ...state.selectedTransportIndexByDest,
              [next.id]: getCheapestTransportIdx(next),
            }
          : state.selectedTransportIndexByDest,
      };
    }
    case 'CHANGE_DEPARTURE':
      return {
        ...state,
        departureCity: action.city,
        selectedFlightByDest: {
          ...state.selectedFlightByDest,
          [dest.id]: getDefaultFlightId(dest, action.city),
        },
      };
    case 'CHANGE_NIGHTS': {
      const newTotalDays = action.nights + 1;
      const current = state.activityDaysByDest[dest.id] ?? {};
      const clamped: Record<string, number> = {};
      Object.entries(current).forEach(([actId, day]) => {
        clamped[actId] = clampDay(day, newTotalDays);
      });
      return {
        ...state,
        nights: action.nights,
        activityDaysByDest: {
          ...state.activityDaysByDest,
          [dest.id]: clamped,
        },
      };
    }
    case 'SET_VIBE':
      return { ...state, selectedVibe: action.vibe };
    case 'SET_CURRENCY':
      return { ...state, currency: action.currency };
    case 'SET_SEASON':
      return { ...state, season: action.season };
    case 'SET_BUDGET_MODE': {
      if (action.mode === 'pocket') {
        const nextShared = { ...state.sharedActivityIds };
        dest.activities.forEach((a) => {
          nextShared[a.id] = true;
        });
        const budgetActs = [...dest.activities]
          .sort((a, b) => a.priceForTwoINR - b.priceForTwoINR)
          .slice(0, Math.min(4, dest.activities.length));
        const budgetDays: Record<string, number> = {};
        budgetActs.forEach((a, i) => {
          budgetDays[a.id] = clampDay(i + 1, totalDays);
        });
        return {
          ...state,
          budgetMode: 'pocket',
          season: 'offpeak',
          includeStopover: false,
          selectedStayByDest: {
            ...state.selectedStayByDest,
            [dest.id]: getCheapestStayId(dest),
          },
          selectedFlightByDest: {
            ...state.selectedFlightByDest,
            [dest.id]: getCheapestFlightId(dest),
          },
          selectedTransportIndexByDest: {
            ...state.selectedTransportIndexByDest,
            [dest.id]: getCheapestTransportIdx(dest),
          },
          activityDaysByDest: {
            ...state.activityDaysByDest,
            [dest.id]: budgetDays,
          },
          sharedActivityIds: nextShared,
        };
      }
      return {
        ...state,
        budgetMode: 'standard',
        season: 'shoulder',
        selectedStayByDest: {
          ...state.selectedStayByDest,
          [dest.id]:
            dest.stays.find((s) => s.tier === 'Boutique Luxury')?.id ??
            dest.stays[0].id,
        },
        selectedFlightByDest: {
          ...state.selectedFlightByDest,
          [dest.id]: getDefaultFlightId(dest, state.departureCity),
        },
        activityDaysByDest: {
          ...state.activityDaysByDest,
          [dest.id]: buildDefaultActivityDays(dest, totalDays),
        },
      };
    }
    case 'TOGGLE_STOPOVER':
      return { ...state, includeStopover: action.enabled };
    case 'SET_TAB':
      return { ...state, activeTab: action.tab };
    case 'SET_PARTNER':
      return { ...state, activePartner: action.partner };
    case 'SET_COUPLE_NAMES':
      return { ...state, coupleNames: action.names };
    case 'ADD_OR_MOVE_ACTIVITY':
      return {
        ...state,
        activityDaysByDest: {
          ...state.activityDaysByDest,
          [dest.id]: {
            ...(state.activityDaysByDest[dest.id] ?? {}),
            [action.activityId]: clampDay(action.day, totalDays),
          },
        },
      };
    case 'REMOVE_ACTIVITY': {
      const copy = { ...(state.activityDaysByDest[dest.id] ?? {}) };
      delete copy[action.activityId];
      return {
        ...state,
        activityDaysByDest: {
          ...state.activityDaysByDest,
          [dest.id]: copy,
        },
      };
    }
    case 'RESET_DEFAULT_PLAN':
      return {
        ...state,
        activityDaysByDest: {
          ...state.activityDaysByDest,
          [dest.id]: buildDefaultActivityDays(dest, totalDays),
        },
      };
    case 'APPLY_AUTO_PLAN':
      return {
        ...state,
        selectedVibe: action.vibe,
        selectedStayByDest: {
          ...state.selectedStayByDest,
          [dest.id]: action.result.stayId,
        },
        selectedFlightByDest: {
          ...state.selectedFlightByDest,
          [dest.id]: action.result.flightId,
        },
        activityDaysByDest: {
          ...state.activityDaysByDest,
          [dest.id]: action.result.activityDays,
        },
        sharedActivityIds: {
          ...state.sharedActivityIds,
          ...action.result.sharedActivityIds,
        },
        activeTab: 'itinerary',
      };
    case 'APPLY_CARD_TO_PLANNER': {
      const target = getDest(action.card.destinationId);
      const mapped = buildCardPlannerState(action.card, target);
      return {
        ...state,
        destinationId: target.id,
        nights: action.card.nights,
        selectedVibe: action.card.vibe,
        budgetMode: mapped.budgetMode,
        includeStopover: false,
        selectedStayByDest: {
          ...state.selectedStayByDest,
          [target.id]: mapped.stayId,
        },
        selectedFlightByDest: {
          ...state.selectedFlightByDest,
          [target.id]: mapped.flightId,
        },
        activityDaysByDest: {
          ...state.activityDaysByDest,
          [target.id]: mapped.activityDays,
        },
        sharedActivityIds: {
          ...state.sharedActivityIds,
          ...mapped.sharedActivityIds,
        },
        activeTab: 'itinerary',
      };
    }
    case 'TOGGLE_VOTE': {
      const currentPartner = { ...state.votes[state.activePartner] };
      if (currentPartner[action.activityId]) {
        delete currentPartner[action.activityId];
      } else {
        currentPartner[action.activityId] = true;
      }
      return {
        ...state,
        votes: {
          ...state.votes,
          [state.activePartner]: currentPartner,
        },
      };
    }
    case 'TOGGLE_SHARED_ACTIVITY':
      return {
        ...state,
        sharedActivityIds: {
          ...state.sharedActivityIds,
          [action.activityId]: !state.sharedActivityIds[action.activityId],
        },
      };
    case 'SELECT_STAY':
      return {
        ...state,
        selectedStayByDest: {
          ...state.selectedStayByDest,
          [dest.id]: action.stayId,
        },
      };
    case 'SELECT_FLIGHT':
      return {
        ...state,
        selectedFlightByDest: {
          ...state.selectedFlightByDest,
          [dest.id]: action.flightId,
        },
      };
    case 'SELECT_TRANSPORT_INDEX':
      return {
        ...state,
        selectedTransportIndexByDest: {
          ...state.selectedTransportIndexByDest,
          [dest.id]: action.index,
        },
      };
    case 'TOGGLE_TRANSPORT':
      return { ...state, includeLocalTransport: action.enabled };
    case 'TOGGLE_DINING':
      return { ...state, includeDiningEstimate: action.enabled };
    case 'TOGGLE_JOIN_TRIP':
      return {
        ...state,
        joinedTripByDest: {
          ...state.joinedTripByDest,
          [dest.id]:
            state.joinedTripByDest[dest.id] === action.tripId ? null : action.tripId,
        },
      };
    case 'CREATE_GROUP_TRIP': {
      const newTrip: CoupleGroupTrip = {
        id: `gt-custom-${Date.now()}`,
        destinationId: dest.id,
        title: action.title,
        datesLabel: action.datesLabel,
        nights: state.nights,
        maxCouples: 5,
        joinedCouples: [],
        hostCouple: state.coupleNames.trim() || 'You & Partner',
        groupPerks: [
          'Co-planned itinerary & shared local cabs',
          'Optional sunset dinner & group excursions',
        ],
        ageRange: '24–36 yrs',
        sharedSavingsPercent: 25,
        vibeFocus:
          state.selectedVibe === 'All Vibes' ? dest.vibes[0] : state.selectedVibe,
      };
      return {
        ...state,
        groupTrips: [newTrip, ...state.groupTrips],
        joinedTripByDest: {
          ...state.joinedTripByDest,
          [dest.id]: newTrip.id,
        },
      };
    }
    case 'TOGGLE_MEETUP':
      return {
        ...state,
        joinedMeetupIds: {
          ...state.joinedMeetupIds,
          [action.meetupId]: !state.joinedMeetupIds[action.meetupId],
        },
      };
    case 'TOGGLE_WAVE':
      return {
        ...state,
        wavedCoupleIds: {
          ...state.wavedCoupleIds,
          [action.coupleId]: !state.wavedCoupleIds[action.coupleId],
        },
      };
    case 'SEND_LOUNGE_MESSAGE': {
      const targetDestId = action.destinationId ?? dest.id;
      const msg: LoungeMessage = {
        id: `lm-${Date.now()}`,
        senderNames: state.coupleNames.trim() || 'You & Partner',
        senderCity: state.departureCity.split(' ')[0],
        timeLabel: 'Just now',
        text: action.text,
      };
      return {
        ...state,
        loungeByDest: {
          ...state.loungeByDest,
          [targetDestId]: [...(state.loungeByDest[targetDestId] ?? []), msg],
        },
      };
    }
    case 'LOAD_SAVED_TRIP': {
      const { plan } = action;
      const target = getDest(plan.destinationId);
      const validStay = target.stays.some((s) => s.id === plan.stayId)
        ? plan.stayId
        : state.selectedStayByDest[target.id];
      const validFlight = target.flights.some((f) => f.id === plan.flightId)
        ? plan.flightId
        : getDefaultFlightId(target, plan.departureCity);

      return {
        ...state,
        destinationId: target.id,
        departureCity: plan.departureCity,
        nights: plan.nights,
        selectedVibe: plan.vibe,
        includeLocalTransport: plan.includeLocalTransport,
        includeDiningEstimate: plan.includeDiningEstimate,
        budgetMode: plan.budgetMode ?? 'standard',
        selectedStayByDest: {
          ...state.selectedStayByDest,
          [target.id]: validStay,
        },
        selectedFlightByDest: {
          ...state.selectedFlightByDest,
          [target.id]: validFlight,
        },
        selectedTransportIndexByDest: {
          ...state.selectedTransportIndexByDest,
          [target.id]: Math.min(
            plan.selectedTransportIndex,
            Math.max(0, target.localTransport.length - 1)
          ),
        },
        activityDaysByDest: {
          ...state.activityDaysByDest,
          [target.id]:
            Object.keys(plan.activityDays).length > 0
              ? plan.activityDays
              : state.activityDaysByDest[target.id],
        },
        sharedActivityIds: {
          ...state.sharedActivityIds,
          ...plan.sharedActivityIds,
        },
        joinedTripByDest: {
          ...state.joinedTripByDest,
          [target.id]: plan.joinedTripId,
        },
        joinedMeetupIds: {
          ...state.joinedMeetupIds,
          ...plan.joinedMeetupIds,
        },
        votes: plan.votes,
      };
    }
  }
}

export function useTripPlanner() {
  const [state, dispatch] = useReducer(plannerReducer, undefined, createInitialState);
  const [justSaved, setJustSaved] = useState(false);

  const [darkMode, setDarkMode] = useLocalStorage<boolean>(
    'duovoyage_dark_mode',
    false,
    (v) => typeof v === 'boolean' && v
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        'duovoyage_couple_names',
        JSON.stringify(state.coupleNames)
      );
    } catch {
      // ignore storage quota errors
    }
  }, [state.coupleNames]);

  const [checkedPacking, setCheckedPacking] = useLocalStorage<Record<string, boolean>>(
    'duovoyage_packing',
    {},
    sanitizeBooleanMap
  );

  const [customPackingByDest, setCustomPackingByDest] = useLocalStorage<Record<string, string[]>>(
    'duovoyage_custom_packing',
    {},
    (raw) => {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
      const out: Record<string, string[]> = {};
      for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
        if (Array.isArray(v)) out[k] = v.filter((x): x is string => typeof x === 'string');
      }
      return out;
    }
  );

  const [savedTrips, setSavedTrips] = useLocalStorage<SavedTripPlan[]>(
    'duovoyage_saved_trips',
    [],
    sanitizeSavedTrips
  );

  const destination = useMemo(
    () => getDest(state.destinationId),
    [state.destinationId]
  );

  const stopoverExtension = STOPOVER_EXTENSIONS[destination.id];
  const seasonFactor = SEASON_MULTIPLIERS[state.season].factor;
  const totalDays = state.nights + 1;
  const currentActivityDays = state.activityDaysByDest[destination.id] ?? {};

  const destGroupTrips = useMemo(
    () => state.groupTrips.filter((t) => t.destinationId === destination.id),
    [state.groupTrips, destination.id]
  );

  const destMeetups = useMemo(
    () => COUPLE_MEETUPS.filter((m) => m.destinationId === destination.id),
    [destination.id]
  );

  const joinedTripId = state.joinedTripByDest[destination.id] ?? null;
  const joinedTrip = destGroupTrips.find((t) => t.id === joinedTripId) ?? null;

  const joinedMeetups = useMemo(
    () => destMeetups.filter((m) => Boolean(state.joinedMeetupIds[m.id])),
    [destMeetups, state.joinedMeetupIds]
  );

  const couplesGoingCount = useMemo(() => {
    const ids = new Set(
      destGroupTrips.flatMap((t) => t.joinedCouples.map((c) => c.id))
    );
    return ids.size + (joinedTrip ? 1 : 0);
  }, [destGroupTrips, joinedTrip]);

  const itineraryByDay = useMemo(() => {
    const grouped: Record<number, Activity[]> = {};
    destination.activities.forEach((act) => {
      const assignedDay = currentActivityDays[act.id];
      if (assignedDay) {
        const clamped = clampDay(assignedDay, totalDays);
        if (!grouped[clamped]) grouped[clamped] = [];
        grouped[clamped].push(act);
      }
    });
    return grouped;
  }, [destination.activities, currentActivityDays, totalDays]);

  const selectedActivitiesList = useMemo(() => {
    return destination.activities
      .filter((act) => Boolean(currentActivityDays[act.id]))
      .map((act) => ({
        activity: act,
        day: clampDay(currentActivityDays[act.id], totalDays),
      }));
  }, [destination.activities, currentActivityDays, totalDays]);

  const selectedStay =
    destination.stays.find(
      (s) => s.id === state.selectedStayByDest[destination.id]
    ) ?? destination.stays[0];

  const selectedFlight =
    destination.flights.find(
      (f) => f.id === state.selectedFlightByDest[destination.id]
    ) ?? destination.flights[0];

  const selectedTransportIndex = Math.min(
    state.selectedTransportIndexByDest[destination.id] ?? 0,
    Math.max(0, destination.localTransport.length - 1)
  );

  const getShareablePlanUrl = () => {
    const encoded = encodeTripPlanToParam({
      d: destination.id,
      c: state.departureCity,
      n: state.nights,
      v: state.selectedVibe,
      s: selectedStay.id,
      f: selectedFlight.id,
      a: currentActivityDays,
      sh: state.sharedActivityIds,
      sn: state.season,
      ext: state.includeStopover,
      bm: state.budgetMode,
      cn: state.coupleNames,
    });
    const url = new URL(window.location.href);
    url.searchParams.set('plan', encoded);
    return url.toString();
  };

  const applyPackingTemplate = (items: string[]) => {
    setCustomPackingByDest((prev) => {
      const existing = prev[destination.id] ?? [];
      const merged = Array.from(new Set([...existing, ...items]));
      return { ...prev, [destination.id]: merged };
    });
  };

  const saveCurrentTrip = (totalCostINR: number) => {
    const newPlan: SavedTripPlan = {
      id: `${destination.id}-${Date.now()}`,
      destinationId: destination.id,
      destinationName: destination.name,
      departureCity: state.departureCity,
      nights: state.nights,
      vibe: state.selectedVibe,
      totalCostINR,
      savedAt: new Date().toISOString(),
      activitiesCount: selectedActivitiesList.length,
      stayName: selectedStay.name,
      stayId: selectedStay.id,
      flightId: selectedFlight.id,
      activityDays: { ...currentActivityDays },
      sharedActivityIds: { ...state.sharedActivityIds },
      includeLocalTransport: state.includeLocalTransport,
      selectedTransportIndex,
      includeDiningEstimate: state.includeDiningEstimate,
      budgetMode: state.budgetMode,
      joinedTripId,
      joinedMeetupIds: { ...state.joinedMeetupIds },
      votes: {
        partnerA: { ...state.votes.partnerA },
        partnerB: { ...state.votes.partnerB },
      },
    };
    setSavedTrips((prev) => [newPlan, ...prev.slice(0, 9)]);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  return {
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
    toggleDarkMode: () => setDarkMode((d) => !d),
    checkedPacking,
    togglePackItem: (key: string) =>
      setCheckedPacking((prev) => ({ ...prev, [key]: !prev[key] })),
    customPackingItems: customPackingByDest[destination.id] ?? [],
    applyPackingTemplate,
    savedTrips,
    saveCurrentTrip,
    justSaved,
    deleteSavedTrip: (id: string) =>
      setSavedTrips((prev) => prev.filter((p) => p.id !== id)),
    getShareablePlanUrl,
  };
}
