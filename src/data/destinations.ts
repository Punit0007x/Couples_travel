import { INDIA_DESTINATIONS } from './indiaDestinations';
import { GLOBAL_DESTINATIONS } from './globalDestinations';
import { Destination } from '../types';

export const DESTINATIONS: Destination[] = [
  ...INDIA_DESTINATIONS,
  ...GLOBAL_DESTINATIONS,
];

export const DEPARTURE_CITIES = [
  'Mumbai (BOM)',
  'Delhi (DEL)',
  'Bengaluru (BLR)',
  'Hyderabad (HYD)',
] as const;

export const COUPLE_VIBES = [
  'All Vibes',
  'Romantic Escape',
  'Adventure Duo',
  'Foodie & Wine',
  'Wellness & Spa',
  'Cultural Wanderers',
  'Slow & Cozy',
] as const;

// Async loaders for code-splitting destination data
export const loadIndiaDestinations = () =>
  import('./indiaDestinations').then((m) => m.INDIA_DESTINATIONS);

export const loadGlobalDestinations = () =>
  import('./globalDestinations').then((m) => m.GLOBAL_DESTINATIONS);

export const loadAllDestinations = async (): Promise<Destination[]> => {
  const [india, global] = await Promise.all([
    loadIndiaDestinations(),
    loadGlobalDestinations(),
  ]);
  return [...india, ...global];
};
