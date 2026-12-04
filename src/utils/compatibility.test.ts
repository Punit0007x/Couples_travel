import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeCardCompatibility } from './compatibility.ts';
import { INITIAL_PLANNED_TRIP_CARDS } from '../data/plannedTripCards.ts';

describe('couple trip card compatibility', () => {
  const pocketGoa = INITIAL_PLANNED_TRIP_CARDS.find(
    (c) => c.id === 'trip-card-go-pocket'
  )!;

  it('boosts compatibility when vibe, budget mode, and nights match', () => {
    const highMatch = computeCardCompatibility(pocketGoa, {
      preferredVibe: 'Slow & Cozy',
      preferredBudgetMode: 'pocket',
      preferredNights: 4,
    });

    const lowMatch = computeCardCompatibility(pocketGoa, {
      preferredVibe: 'Adventure Duo',
      preferredBudgetMode: 'standard',
      preferredNights: 7,
    });

    assert.ok(highMatch > lowMatch);
    assert.ok(highMatch <= 99 && highMatch >= 90);
    assert.ok(lowMatch >= 62);
  });
});
