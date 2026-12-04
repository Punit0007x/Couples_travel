export type CoupleVibe =
  | 'All Vibes'
  | 'Romantic Escape'
  | 'Adventure Duo'
  | 'Foodie & Wine'
  | 'Wellness & Spa'
  | 'Cultural Wanderers'
  | 'Slow & Cozy';

export type BudgetTier = 'Budget Cozy' | 'Smart Comfort' | 'Boutique Luxury' | 'Ultra-Indulgent';

export type BudgetMode = 'standard' | 'pocket';

export type ActivityCategory =
  | 'All'
  | 'Romantic'
  | 'Adventure'
  | 'Dining'
  | 'Wellness'
  | 'Hidden Gems'
  | 'Day Trips';

export type TimeSlot = 'Morning' | 'Afternoon' | 'Golden Hour' | 'Evening';

export type DepartureCity = 'Mumbai (BOM)' | 'Delhi (DEL)' | 'Bengaluru (BLR)' | 'Hyderabad (HYD)';

export type CurrencyCode = 'INR' | 'USD';

export interface MapSpot {
  id: string;
  name: string;
  type: 'stay' | 'activity' | 'dining' | 'viewpoint';
  x: number; // 0-100 percentage
  y: number; // 0-100 percentage
  zone: string;
}

export interface Activity {
  id: string;
  title: string;
  category: Exclude<ActivityCategory, 'All'>;
  description: string;
  image?: string;
  duration: string;
  priceForTwoINR: number;
  bestTimeSlot: TimeSlot;
  crowdLevel: 'Intimate' | 'Moderate' | 'Lively';
  coupleRating: number;
  insiderTip: string;
  defaultDay: number;
  mapSpotId: string;
  vibes: Exclude<CoupleVibe, 'All Vibes'>[];
  highlightTag?: string;
}

export interface StayOption {
  id: string;
  name: string;
  tier: BudgetTier;
  area: string;
  image?: string;
  pricePerNightINR: number;
  rating: number;
  reviewsCount: number;
  roomType: string;
  perks: string[];
  coupleHighlight: string;
  distanceNote: string;
}

export interface FlightOption {
  id: string;
  airline: string;
  code: string;
  departTime: string;
  arriveTime: string;
  duration: string;
  stops: string;
  cabin: string;
  priceForTwoINR: number;
  recommendedFor?: DepartureCity;
}

export interface DiningSpot {
  id: string;
  name: string;
  cuisine: string;
  area: string;
  image?: string;
  priceForTwoINR: number;
  ambiance: string;
  signatureDish: string;
  reservationTip: string;
}

export interface PhotoSpot {
  id: string;
  name: string;
  bestLight: string;
  vibe: string;
  tip: string;
}

export interface CoupleTraveler {
  id: string;
  names: string;
  ages: string;
  city: string;
  initials: string;
  avatarColor: string;
  vibes: Exclude<CoupleVibe, 'All Vibes'>[];
  bio: string;
  stayingArea: string;
  lookingFor: string;
  compatibility: number;
  verified: boolean;
}

export interface CoupleGroupTrip {
  id: string;
  destinationId: string;
  title: string;
  datesLabel: string;
  nights: number;
  maxCouples: number;
  joinedCouples: CoupleTraveler[];
  hostCouple: string;
  groupPerks: string[];
  ageRange: string;
  sharedSavingsPercent: number;
  vibeFocus: Exclude<CoupleVibe, 'All Vibes'>;
}

export interface CoupleMeetup {
  id: string;
  destinationId: string;
  title: string;
  dayNumber: number;
  timeSlot: TimeSlot;
  spot: string;
  hostNames: string;
  couplesGoing: number;
  maxCouples: number;
  costPerCoupleINR: number;
  note: string;
}

export interface LoungeMessage {
  id: string;
  senderNames: string;
  senderCity: string;
  timeLabel: string;
  text: string;
}

export interface PlannedTripCard {
  id: string;
  destinationId: string;
  title: string;
  coupleNames: string;
  coupleAges: string;
  coupleCity: string;
  coupleInitials: string;
  avatarColor: string;
  coupleBio: string;
  datesLabel: string;
  nights: number;
  vibe: Exclude<CoupleVibe, 'All Vibes'>;
  budgetTier: BudgetTier;
  stayId: string;
  flightId: string;
  activityIds: string[];
  customHighlights: string[];
  spotsToVisit: string[];
  maxCouples: number;
  joinedCouplesCount: number;
  estimatedPerCoupleINR: number;
  splitSavingsPercent: number;
  lookingFor: string;
  verified: boolean;
  isUserCreated?: boolean;
}

export interface Destination {
  id: string;
  name: string;
  region: string;
  country: string;
  isInternational: boolean;
  tagline: string;
  description: string;
  heroImage: string;
  heroGradient: string;
  bestMonths: string;
  avgTemp: string;
  sunsetTime: string;
  recommendedNights: number;
  romanceScore: number;
  vibes: Exclude<CoupleVibe, 'All Vibes'>[];
  visaInfo: string;
  currencyNote: string;
  localTransport: {
    option: string;
    costPerDayINR: number;
    tip: string;
  }[];
  mapSpots: MapSpot[];
  activities: Activity[];
  stays: StayOption[];
  flights: FlightOption[];
  diningSpots: DiningSpot[];
  photoSpots: PhotoSpot[];
  packingEssentials: string[];
  coupleTips: string[];
  dailyDiningEstimateINR: number;
}

export interface PartnerVotes {
  partnerA: Record<string, boolean>;
  partnerB: Record<string, boolean>;
}

export interface SavedTripPlan {
  id: string;
  destinationId: string;
  destinationName: string;
  departureCity: DepartureCity;
  nights: number;
  vibe: CoupleVibe;
  totalCostINR: number;
  savedAt: string;
  activitiesCount: number;
  stayName: string;
  stayId: string;
  flightId: string;
  activityDays: Record<string, number>;
  sharedActivityIds: Record<string, boolean>;
  includeLocalTransport: boolean;
  selectedTransportIndex: number;
  includeDiningEstimate: boolean;
  budgetMode?: BudgetMode;
  joinedTripId: string | null;
  joinedMeetupIds: Record<string, boolean>;
  votes: PartnerVotes;
}
