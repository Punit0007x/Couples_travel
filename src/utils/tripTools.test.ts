import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildActivityBookingUrl,
  buildCardPlannerState,
  buildFlightBookingUrl,
  buildStayBookingUrl,
  buildTripIcsContent,
  decodeTripPlanFromParam,
  encodeTripPlanToParam,
  generateAutoPlan,
} from './tripTools.ts';
import { INDIA_DESTINATIONS } from '../data/indiaDestinations.ts';

describe('tripTools utilities', () => {
  const udaipur = INDIA_DESTINATIONS[0];

  it('encodes and decodes shareable trip URL parameters safely', () => {
    const encoded = encodeTripPlanToParam({
      d: 'udaipur',
      c: 'Mumbai (BOM)',
      n: 4,
      v: 'Romantic Escape',
      s: udaipur.stays[1].id,
      f: udaipur.flights[0].id,
      a: { 'ud-1': 1, 'ud-4': 2 },
      sh: { 'ud-1': true },
      sn: 'offpeak',
      ext: true,
      bm: 'pocket',
      cn: 'Aarav & Meera',
    });

    const decoded = decodeTripPlanFromParam(encoded);
    assert.ok(decoded);
    assert.equal(decoded.d, 'udaipur');
    assert.equal(decoded.n, 4);
    assert.equal(decoded.sn, 'offpeak');
    assert.equal(decoded.ext, true);
    assert.equal(decoded.bm, 'pocket');
    assert.equal(decoded.cn, 'Aarav & Meera');
    assert.equal(decodeTripPlanFromParam('not-valid-base64!!!'), null);
  });

  it('generates valid external booking search URLs', () => {
    const stayUrl = buildStayBookingUrl(udaipur.stays[0], udaipur);
    const flightUrl = buildFlightBookingUrl(udaipur.flights[0], 'Mumbai (BOM)', udaipur);
    const actUrl = buildActivityBookingUrl(udaipur.activities[0], udaipur);

    assert.ok(stayUrl.startsWith('https://www.booking.com/searchresults.html'));
    assert.ok(flightUrl.startsWith('https://www.google.com/travel/flights'));
    assert.ok(actUrl.startsWith('https://www.getyourguide.com/s/'));
  });

  it('builds valid RFC 5545 ICS calendar content', () => {
    const ics = buildTripIcsContent({
      destination: udaipur,
      stayName: udaipur.stays[1].name,
      activities: [{ activity: udaipur.activities[0], day: 1 }],
    });
    assert.ok(ics.includes('BEGIN:VCALENDAR'));
    assert.ok(ics.includes('BEGIN:VEVENT'));
    assert.ok(ics.includes('Udaipur'));
    assert.ok(ics.includes('END:VCALENDAR'));
  });

  it('generates an auto-plan matching destination and departure city', () => {
    const result = generateAutoPlan({
      destination: udaipur,
      departureCity: 'Delhi (DEL)',
      nights: 4,
      maxBudgetINR: 95000,
      vibe: 'Romantic Escape',
    });

    assert.ok(udaipur.stays.some((s) => s.id === result.stayId));
    assert.equal(result.flightId, 'ud-f2');
    assert.ok(Object.keys(result.activityDays).length >= 1);
  });

  it('picks Budget Cozy stay and low-cost activities for tight budgets', () => {
    const tight = generateAutoPlan({
      destination: udaipur,
      departureCity: 'Mumbai (BOM)',
      nights: 3,
      maxBudgetINR: 30000,
      vibe: 'All Vibes',
    });

    const chosenStay = udaipur.stays.find((s) => s.id === tight.stayId);
    assert.equal(chosenStay?.tier, 'Budget Cozy');
    assert.ok(Object.keys(tight.activityDays).length >= 1);
  });

  it('maps a swiped PlannedTripCard cleanly to planner state without stale activities', () => {
    const mapped = buildCardPlannerState(
      {
        id: 'card-1',
        destinationId: 'udaipur',
        title: 'Pocket Udaipur',
        coupleNames: 'Karan & Tara',
        coupleAges: '26 & 27',
        coupleCity: 'Mumbai',
        coupleInitials: 'KT',
        avatarColor: 'bg-rose-600',
        coupleBio: 'Budget travelers',
        datesLabel: 'Jan 10 - 13',
        nights: 3,
        vibe: 'Romantic Escape',
        budgetTier: 'Budget Cozy',
        stayId: udaipur.stays[0].id,
        flightId: 'non-existent-flight',
        activityIds: [udaipur.activities[0].id, 'invalid-activity', udaipur.activities[2].id],
        customHighlights: [],
        spotsToVisit: [],
        maxCouples: 4,
        joinedCouplesCount: 1,
        estimatedPerCoupleINR: 28000,
        splitSavingsPercent: 30,
        lookingFor: 'Fun couples',
        verified: true,
      },
      udaipur
    );

    assert.equal(mapped.budgetMode, 'pocket');
    assert.equal(mapped.stayId, udaipur.stays[0].id);
    assert.equal(mapped.flightId, udaipur.flights[0].id);
    assert.deepEqual(Object.keys(mapped.activityDays), [
      udaipur.activities[0].id,
      udaipur.activities[2].id,
    ]);
    assert.equal(mapped.sharedActivityIds[udaipur.activities[0].id], true);
  });
});
