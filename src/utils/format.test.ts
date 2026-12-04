import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  clampDay,
  effectiveActivityPrice,
  formatMoney,
  GROUP_DISCOUNT_RATE,
  INR_PER_USD,
  sanitizeBooleanMap,
  sanitizeSavedTrips,
  sanitizeStringArray,
} from './format.ts';

describe('format utilities', () => {
  it('formats INR and approximate USD consistently', () => {
    assert.equal(formatMoney(12400, 'INR'), '₹12,400');
    assert.equal(formatMoney(8400, 'USD'), `$${Math.round(8400 / INR_PER_USD)}`);
  });

  it('calculates shared couple activity price using GROUP_DISCOUNT_RATE', () => {
    assert.equal(effectiveActivityPrice(10000, false), 10000);
    assert.equal(
      effectiveActivityPrice(10000, true),
      Math.round(10000 * (1 - GROUP_DISCOUNT_RATE))
    );
  });

  it('clamps days safely between 1 and totalDays', () => {
    assert.equal(clampDay(0, 5), 1);
    assert.equal(clampDay(7, 5), 5);
    assert.equal(clampDay(3, 5), 3);
  });

  it('sanitizes malformed localStorage saved trips and boolean maps', () => {
    assert.deepEqual(sanitizeStringArray(['a', 123, null, 'b']), ['a', 'b']);
    assert.deepEqual(sanitizeStringArray('bad'), []);
    assert.deepEqual(sanitizeBooleanMap('corrupt'), {});
    assert.deepEqual(sanitizeBooleanMap({ a: true, b: 'nope', c: false }), {
      a: true,
      c: false,
    });

    const parsed = sanitizeSavedTrips([
      { invalid: true },
      {
        id: 'plan-1',
        destinationId: 'udaipur',
        destinationName: 'Udaipur',
        departureCity: 'Mumbai (BOM)',
        nights: 4,
        vibe: 'Romantic Escape',
        totalCostINR: 120000,
        savedAt: '2026-12-03T00:00:00Z',
        activitiesCount: 3,
        stayName: 'Taj Fateh Prakash Palace',
      },
    ]);
    assert.equal(parsed.length, 1);
    assert.equal(parsed[0].destinationId, 'udaipur');
    assert.deepEqual(parsed[0].activityDays, {});
    assert.equal(parsed[0].includeLocalTransport, true);
  });
});
