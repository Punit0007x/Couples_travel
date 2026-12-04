import type { BudgetMode, CoupleVibe, PlannedTripCard } from '../types.ts';

export interface CompatibilityInput {
  preferredVibe: CoupleVibe;
  preferredBudgetMode: BudgetMode;
  preferredNights: number;
  preferredDestinationId?: string;
}

export function computeCardCompatibility(
  card: PlannedTripCard,
  prefs: CompatibilityInput
): number {
  let score = 74;

  if (prefs.preferredVibe === 'All Vibes' || card.vibe === prefs.preferredVibe) {
    score += 14;
  } else {
    score += 4;
  }

  const isPocketCard = card.budgetTier === 'Budget Cozy';
  if (prefs.preferredBudgetMode === 'pocket') {
    score += isPocketCard ? 10 : -4;
  } else {
    score += !isPocketCard ? 6 : 3;
  }

  const nightDiff = Math.abs(card.nights - prefs.preferredNights);
  if (nightDiff === 0) score += 5;
  else if (nightDiff === 1) score += 3;

  if (prefs.preferredDestinationId && card.destinationId === prefs.preferredDestinationId) {
    score += 2;
  }

  return Math.max(62, Math.min(99, score));
}
