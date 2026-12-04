import type { CurrencyCode, PartnerVotes, SavedTripPlan } from '../types.ts';

export const INR_PER_USD = 84;
export const GROUP_DISCOUNT_RATE = 0.3;

const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const USD_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function formatMoney(amountINR: number, currency: CurrencyCode): string {
  if (currency === 'USD') {
    const usd = Math.round(amountINR / INR_PER_USD);
    return USD_FORMATTER.format(usd);
  }
  return INR_FORMATTER.format(Math.round(amountINR));
}

export function effectiveActivityPrice(
  priceForTwoINR: number,
  isSharedWithCouples: boolean
): number {
  return isSharedWithCouples
    ? Math.round(priceForTwoINR * (1 - GROUP_DISCOUNT_RATE))
    : priceForTwoINR;
}

export function clampDay(day: number, totalDays: number): number {
  if (day < 1) return 1;
  if (day > totalDays) return totalDays;
  return day;
}

export function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((x): x is string => typeof x === 'string');
}

export function sanitizeBooleanMap(value: unknown): Record<string, boolean> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const result: Record<string, boolean> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (typeof v === 'boolean') result[k] = v;
  }
  return result;
}

function sanitizeNumberMap(value: unknown): Record<string, number> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (typeof v === 'number' && Number.isFinite(v) && v >= 1) {
      result[k] = Math.floor(v);
    }
  }
  return result;
}

function sanitizeVotes(value: unknown): PartnerVotes {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return { partnerA: {}, partnerB: {} };
  }
  const obj = value as Record<string, unknown>;
  return {
    partnerA: sanitizeBooleanMap(obj.partnerA),
    partnerB: sanitizeBooleanMap(obj.partnerB),
  };
}

export function sanitizeSavedTrips(value: unknown): SavedTripPlan[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is SavedTripPlan => {
    if (!item || typeof item !== 'object') return false;
    const p = item as Record<string, unknown>;
    return (
      typeof p.id === 'string' &&
      typeof p.destinationId === 'string' &&
      typeof p.destinationName === 'string' &&
      typeof p.departureCity === 'string' &&
      typeof p.nights === 'number' &&
      Number.isFinite(p.nights) &&
      typeof p.totalCostINR === 'number' &&
      Number.isFinite(p.totalCostINR) &&
      typeof p.stayName === 'string'
    );
  }).map((p) => ({
    ...p,
    stayId: typeof p.stayId === 'string' ? p.stayId : '',
    flightId: typeof p.flightId === 'string' ? p.flightId : '',
    activityDays: sanitizeNumberMap(p.activityDays),
    sharedActivityIds: sanitizeBooleanMap(p.sharedActivityIds),
    includeLocalTransport:
      typeof p.includeLocalTransport === 'boolean' ? p.includeLocalTransport : true,
    selectedTransportIndex:
      typeof p.selectedTransportIndex === 'number' ? p.selectedTransportIndex : 0,
    includeDiningEstimate:
      typeof p.includeDiningEstimate === 'boolean' ? p.includeDiningEstimate : true,
    joinedTripId: typeof p.joinedTripId === 'string' ? p.joinedTripId : null,
    joinedMeetupIds: sanitizeBooleanMap(p.joinedMeetupIds),
    votes: sanitizeVotes(p.votes),
  }));
}
