import type {
  Activity,
  BudgetMode,
  CoupleVibe,
  DepartureCity,
  Destination,
  FlightOption,
  PlannedTripCard,
  StayOption,
  TimeSlot,
} from '../types.ts';
import { clampDay, effectiveActivityPrice } from './format.ts';

export type SeasonTier = 'peak' | 'shoulder' | 'offpeak';

export const SEASON_MULTIPLIERS: Record<
  SeasonTier,
  { label: string; factor: number; note: string }
> = {
  peak: { label: 'Peak (+20%)', factor: 1.2, note: 'Holidays & prime weather' },
  shoulder: { label: 'Sweet Spot (0%)', factor: 1.0, note: 'Best value & weather' },
  offpeak: { label: 'Off-Peak (-18%)', factor: 0.82, note: 'Quiet & cozy rates' },
};

export interface ShareablePlanPayload {
  d: string; // destinationId
  c: DepartureCity; // departureCity
  n: number; // nights
  v: CoupleVibe; // selectedVibe
  s: string; // stayId
  f: string; // flightId
  a: Record<string, number>; // activityDays
  sh: Record<string, boolean>; // sharedActivityIds
  sn?: SeasonTier; // season
  ext?: boolean; // stopover extension
  bm?: BudgetMode; // budgetMode
  cn?: string; // coupleNames
}

export function encodeTripPlanToParam(payload: ShareablePlanPayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeTripPlanFromParam(
  raw: string
): Partial<ShareablePlanPayload> | null {
  try {
    if (!raw || raw.length > 4000) return null;
    const base64 = raw.replace(/-/g, '+').replace(/_/g, '/');
    const pad = base64.length % 4 === 0 ? '' : '='.repeat(4 - (base64.length % 4));
    const bin = atob(base64 + pad);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.d !== 'string') {
      return null;
    }
    return parsed as Partial<ShareablePlanPayload>;
  } catch {
    return null;
  }
}

export function buildStayBookingUrl(stay: StayOption, dest: Destination): string {
  const q = encodeURIComponent(`${stay.name} ${dest.name} ${dest.country}`);
  return `https://www.booking.com/searchresults.html?ss=${q}&group_adults=2&no_rooms=1`;
}

export function buildFlightBookingUrl(
  flight: FlightOption,
  fromCity: DepartureCity,
  dest: Destination
): string {
  const q = encodeURIComponent(`flights from ${fromCity} to ${dest.name} ${flight.airline}`);
  return `https://www.google.com/travel/flights?q=${q}`;
}

export function buildActivityBookingUrl(activity: Activity, dest: Destination): string {
  const q = encodeURIComponent(`${activity.title} ${dest.name}`);
  return `https://www.getyourguide.com/s/?q=${q}`;
}

const SLOT_HOURS: Record<TimeSlot, { startHour: number; durationHours: number }> = {
  Morning: { startHour: 9, durationHours: 2 },
  Afternoon: { startHour: 14, durationHours: 2 },
  'Golden Hour': { startHour: 17, durationHours: 2 },
  Evening: { startHour: 20, durationHours: 2 },
};

function formatIcsDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}00Z`
  );
}

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\n/g, '\\n');
}

export function buildTripIcsContent(params: {
  destination: Destination;
  stayName: string;
  startDate?: Date;
  activities: { activity: Activity; day: number }[];
}): string {
  const baseDate = params.startDate ? new Date(params.startDate) : new Date(Date.now() + 7 * 86400000);
  baseDate.setHours(0, 0, 0, 0);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DuoVoyage//Couples Travel Planner//EN',
    'CALSCALE:GREGORIAN',
  ];

  params.activities.forEach(({ activity, day }) => {
    const slot = SLOT_HOURS[activity.bestTimeSlot];
    const start = new Date(baseDate);
    start.setDate(start.getDate() + (day - 1));
    start.setHours(slot.startHour, 0, 0, 0);

    const end = new Date(start);
    end.setHours(start.getHours() + slot.durationHours);

    lines.push(
      'BEGIN:VEVENT',
      `UID:${activity.id}-day${day}@duovoyage.app`,
      `DTSTAMP:${formatIcsDate(new Date())}`,
      `DTSTART:${formatIcsDate(start)}`,
      `DTEND:${formatIcsDate(end)}`,
      `SUMMARY:${escapeIcsText(`${activity.title} (${params.destination.name})`)}`,
      `LOCATION:${escapeIcsText(`${params.destination.name} • Stay: ${params.stayName}`)}`,
      `DESCRIPTION:${escapeIcsText(`${activity.description} | Tip: ${activity.insiderTip}`)}`,
      'END:VEVENT'
    );
  });

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function buildGoogleCalendarUrl(
  activity: Activity,
  destination: Destination,
  day: number
): string {
  const slot = SLOT_HOURS[activity.bestTimeSlot];
  const start = new Date(Date.now() + (6 + day) * 86400000);
  start.setHours(slot.startHour, 0, 0, 0);
  const end = new Date(start);
  end.setHours(start.getHours() + slot.durationHours);

  const dates = `${formatIcsDate(start)}/${formatIcsDate(end)}`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${activity.title} (${destination.name})`,
    dates,
    details: `${activity.description} — Insider tip: ${activity.insiderTip}`,
    location: `${destination.name}, ${destination.country}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export interface AutoPlanResult {
  stayId: string;
  flightId: string;
  activityDays: Record<string, number>;
  sharedActivityIds: Record<string, boolean>;
  estimatedTotalINR: number;
}

export function generateAutoPlan(params: {
  destination: Destination;
  departureCity: DepartureCity;
  nights: number;
  maxBudgetINR: number;
  vibe: CoupleVibe;
  seasonFactor?: number;
}): AutoPlanResult {
  const { destination, departureCity, nights, maxBudgetINR, vibe, seasonFactor = 1 } = params;
  const totalDays = nights + 1;

  const sortedFlights = [...destination.flights].sort(
    (a, b) => a.priceForTwoINR - b.priceForTwoINR
  );
  const matchedFlight = destination.flights.find(
    (f) => f.recommendedFor === departureCity
  );
  const flight =
    matchedFlight &&
    Math.round(matchedFlight.priceForTwoINR * seasonFactor) <= maxBudgetINR * 0.55
      ? matchedFlight
      : sortedFlights[0];
  const flightCost = Math.round(flight.priceForTwoINR * seasonFactor);

  // Use local cafe / street food dining rate (45%) when planning on a tight budget
  const isTightBudget = maxBudgetINR <= (destination.isInternational ? 130000 : 50000);
  const diningCost = Math.round(
    destination.dailyDiningEstimateINR * (isTightBudget ? 0.45 : 1) * totalDays
  );

  // Pick highest stay tier whose flight + stay + dining stays within ~80% of budget (fallback to Budget Cozy)
  const sortedStaysDesc = [...destination.stays].sort(
    (a, b) => b.pricePerNightINR - a.pricePerNightINR
  );
  const chosenStay =
    sortedStaysDesc.find((s) => {
      const stayTotal = Math.round(s.pricePerNightINR * nights * seasonFactor);
      return flightCost + stayTotal + diningCost <= maxBudgetINR * 0.85;
    }) ?? sortedStaysDesc[sortedStaysDesc.length - 1];

  const baseCost =
    flightCost +
    Math.round(chosenStay.pricePerNightINR * nights * seasonFactor) +
    diningCost;
  let remaining = Math.max(0, maxBudgetINR - baseCost);

  // Rank activities by vibe match, affordability on tight budgets, then coupleRating
  const rankedActivities = [...destination.activities].sort((a, b) => {
    const aVibe = vibe === 'All Vibes' || a.vibes.includes(vibe) ? 1 : 0;
    const bVibe = vibe === 'All Vibes' || b.vibes.includes(vibe) ? 1 : 0;
    if (aVibe !== bVibe) return bVibe - aVibe;
    if (isTightBudget) {
      return a.priceForTwoINR - b.priceForTwoINR;
    }
    return b.coupleRating - a.coupleRating;
  });

  const activityDays: Record<string, number> = {};
  const sharedActivityIds: Record<string, boolean> = {};
  let activitiesCost = 0;

  // Assign up to 1-2 activities per day within remaining budget, toggling shared discount if tight
  let dayCursor = 1;
  for (const act of rankedActivities) {
    if (Object.keys(activityDays).length >= Math.min(totalDays + 1, rankedActivities.length)) {
      break;
    }
    const privateCost = act.priceForTwoINR;
    const sharedCost = effectiveActivityPrice(act.priceForTwoINR, true);

    if (privateCost <= remaining) {
      activityDays[act.id] = clampDay(dayCursor, totalDays);
      remaining -= privateCost;
      activitiesCost += privateCost;
      dayCursor = (dayCursor % totalDays) + 1;
    } else if (sharedCost <= remaining) {
      activityDays[act.id] = clampDay(dayCursor, totalDays);
      sharedActivityIds[act.id] = true;
      remaining -= sharedCost;
      activitiesCost += sharedCost;
      dayCursor = (dayCursor % totalDays) + 1;
    }
  }

  // Ensure at least 1 signature experience is suggested even on tight budgets
  if (Object.keys(activityDays).length === 0 && rankedActivities[0]) {
    const first = rankedActivities[0];
    activityDays[first.id] = 1;
    sharedActivityIds[first.id] = true;
    activitiesCost = effectiveActivityPrice(first.priceForTwoINR, true);
  }

  return {
    stayId: chosenStay.id,
    flightId: flight.id,
    activityDays,
    sharedActivityIds,
    estimatedTotalINR: baseCost + activitiesCost,
  };
}

export function buildCardPlannerState(
  card: PlannedTripCard,
  destination: Destination
): {
  stayId: string;
  flightId: string;
  budgetMode: BudgetMode;
  activityDays: Record<string, number>;
  sharedActivityIds: Record<string, boolean>;
} {
  const totalDays = Math.max(2, card.nights) + 1;
  const stayId = destination.stays.some((s) => s.id === card.stayId)
    ? card.stayId
    : destination.stays[0].id;
  const flightId = destination.flights.some((f) => f.id === card.flightId)
    ? card.flightId
    : destination.flights[0].id;

  const validIds = new Set(destination.activities.map((a) => a.id));
  const activityDays: Record<string, number> = {};
  const sharedActivityIds: Record<string, boolean> = {};

  card.activityIds
    .filter((id) => validIds.has(id))
    .forEach((actId, idx) => {
      activityDays[actId] = clampDay(idx + 1, totalDays);
      sharedActivityIds[actId] = true;
    });

  return {
    stayId,
    flightId,
    budgetMode: card.budgetTier === 'Budget Cozy' ? 'pocket' : 'standard',
    activityDays,
    sharedActivityIds,
  };
}
