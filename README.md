# DuoVoyage — Couples Travel Explorer & Group Trip Dashboard

A MakeMyTrip-inspired couples travel planner where duos pick a destination, build a day-by-day itinerary, compare stays and flights, connect with other couples visiting the same place, split group charters, and manage their shared trip budget.

---

## Quick Overview

| Aspect | Details |
|--------|---------|
| **Framework** | React 19 + TypeScript + Vite 8 |
| **Styling** | Tailwind CSS 4 (CSS-first config) |
| **Icons** | Lucide React |
| **State** | Custom reducer + `useLocalStorage` hooks |
| **Persistence** | localStorage (trips, preferences, swipes, likes, joins) |
| **Testing** | Node native test runner (`--experimental-strip-types`) |

---

## Getting Started

### Prerequisites
- **Node.js ≥ 20** (see `engines` in package.json)
- npm / pnpm / yarn

### Installation & Commands

```bash
# Install dependencies
npm install

# ──────────────────────────────────────────────
# DEVELOPMENT
# ──────────────────────────────────────────────
# Local only (localhost:5173)
npm run dev

# LAN accessible — use this for phone/tablet testing on same Wi-Fi
npm run dev -- --host
# → Network URL printed (e.g., http://130.1.41.2:5173/)

# Type-check without emit
npm run typecheck

# Run unit tests (utils/compatibility/format)
npm run test

# Lint (alias for typecheck)
npm run lint

# ──────────────────────────────────────────────
# PRODUCTION BUILD & PREVIEW
# ──────────────────────────────────────────────
# Type-check + bundle to dist/
npm run build

# Preview production build locally (localhost:4173)
npm run preview

# Preview production build on LAN
npm run preview -- --host
```

### Network Access (LAN)

When you run with `--host`, Vite binds to `0.0.0.0` and prints two URLs:

```
➜  Local:   http://localhost:5173/
➜  Network: http://130.1.41.2:5173/  en0
```

- **Local** — works only on this machine
- **Network** — works from any device on the same Wi-Fi/LAN (phone, tablet, partner's laptop)

> Note: The network IP (`130.1.41.2` above) may change on restart. Always check the terminal output for the current address.

---

## Project Structure

```
couples-travel-dashboard/
├── public/
│   ├── sw.js                 # Service worker (PWA)
│   └── manifest.webmanifest  # PWA manifest
├── src/
│   ├── components/           # 18 React components (see Components section)
│   ├── data/                 # Static destination/activity/stay/flight data
│   │   ├── destinations.ts           # Barrel export + async loaders
│   │   ├── indiaDestinations.ts      # 6 India destinations
│   │   ├── globalDestinations.ts     # 6 International destinations
│   │   ├── destinationPhotos.ts      # Photo gallery images per destination
│   │   ├── plannedTripCards.ts       # 8 pre-seeded couple trip cards
│   │   ├── stopoverExtensions.ts     # Stopover options per destination
│   │   └── couplesCommunity.ts       # Mock community data (trips, meetups, couples)
│   ├── hooks/
│   │   ├── useTripPlanner.ts   # Main reducer + trip state (400+ lines)
│   │   └── useLocalStorage.ts  # Typed localStorage with sanitization
│   ├── utils/
│   │   ├── compatibility.ts    # Match-score algorithm (0–100)
│   │   ├── tripTools.ts        # ICS calendar export, shareable URLs
│   │   └── format.ts           # Currency, dates, number formatting
│   ├── types.ts                # 245 lines of TypeScript interfaces
│   ├── App.tsx                 # Root: 3 modes, routing, modals, bottom nav
│   ├── main.tsx                # Entry point + CSS import
│   ├── index.css               # Tailwind v4 + custom design tokens
│   └── vite-env.d.ts           # Vite type declarations
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## Core Features (Deep Dive)

### Three App Modes (Bottom Nav on Mobile)

| Mode | Route / State | Purpose |
|------|---------------|---------|
| **Discover** (`appMode === 'discover'`) | Swipe deck of planned couple trips | Tinder-style discovery of curated & user-posted trips |
| **Post** (`appMode === 'post'`) | CreateTripCardStudio modal | Build & publish your own couple trip card to the deck |
| **Planner** (`appMode === 'planner'`) | Full trip planner with tabs | Deep-dive itinerary builder for a selected destination |

---

### 1. Discover Mode — Swipe Deck

**Component:** `TripCardSwipeDeck` + `TripCardDetailModal`

- **Cards shown:** 8 pre-seeded + any user-published cards (`customCards`)
- **Filters (sticky ribbon):**
  - Region: **All / India / Global / Pocket** (Budget Cozy only)
  - Destination pills: horizontal scroll, one per destination
  - Vibe dropdown: 6 vibes + "All Vibes"
- **Swipe actions:**
  - **Right (Like)** → saves to `likedCardIds` (localStorage)
  - **Left (Pass)** → saves to `passedCardIds` (localStorage)
  - **Undo** last swipe (history stack)
  - **Reset deck** clears all swipes + filters
- **Card detail modal** (zoom-in on tap):
  - Full itinerary preview (stay, flight, activities)
  - **Compatibility score** (0–100) vs your current planner prefs
  - **Join trip** button (increments `joinedCouplesCount`)
  - **Customize in Planner** → copies card into Planner mode
  - Lounge chat preview for that destination
- **Persistence:** All swipes, likes, passes, joins survive reload via localStorage

---

### 2. Post Mode — Create Trip Card Studio

**Component:** `CreateTripCardStudio` (lazy-loaded)

Step-by-step form to publish a new card to the swipe deck:

1. **Destination** — pick from 12 destinations
2. **Couple Info** — names, ages, city, bio, vibe, avatar initials/color
3. **Dates & Nights** — flexible date label + night count
4. **Stay & Flight** — select from destination's options
5. **Activities** — multi-select from destination activities
6. **Highlights & Spots** — custom text tags + map spots to visit
7. **Budget Tier** — Budget Cozy / Smart Comfort / Boutique Luxury / Ultra-Indulgent
8. **Group Settings** — max couples, looking-for text
9. **Publish** → prepends to `customCards`, clears filters, shows toast banner

Published cards are indistinguishable from seeded cards in the deck.

---

### 3. Planner Mode — Full Trip Builder

**Entry:** `DestinationSelectorCard` (in-page, not header) → pick destination, departure city, nights, vibe, season

#### Tabbed Sections (Desktop sidebar + sticky summary cart)

| Tab | Component | Key Features |
|-----|-----------|--------------|
| **Our Story** (Itinerary) | `ItineraryView` | Day-by-day timeline, drag-to-reorder activities, partner voting (A/B), shared activity toggle, reset to default plan |
| **Couples Joining** | `CouplesCommunityTab` | Group trips (hosted by couples), join/leave, create new group trip, meetups (day-specific), wave to couples, destination lounge chat |
| **Date Ideas** (Activities) | `ActivitiesExplorer` | Filter by vibe/category/day, price for two, crowd level, couple rating, insider tips, add/remove to day, partner voting |
| **Romantic Stays** | `StaysAndFlights` | Stay cards (tier, price/night, perks, couple highlight), flight options (airline, time, stops, cabin), local transport toggle, season price factor |
| **Dining & Packing** | `FoodAndEssentials` | Dining spots (cuisine, ambiance, signature dish, reservation tip), packing templates (Romantic/Adventure/Wellness/Family), custom items, check/uncheck |

#### Right Sidebar — Trip Summary Cart (`TripSummaryCart`)

- **Live cost breakdown** (stay × nights + flight × 2 + activities + transport + dining estimate)
- **Budget mode toggle** (Standard / Pocket) → filters Pocket tier stays/flights
- **Season selector** (Peak / Shoulder / Off) → applies `seasonFactor` multiplier
- **Stopover extension** — add 1–2 night stopover (Dubai, Singapore, etc.) with extra cost
- **Save Trip** → persists to `savedTrips` (localStorage) with full state snapshot
- **Shareable URL** — `getShareablePlanUrl()` encodes plan in URL hash
- **Download .ics** — calendar file with stay + activities
- **Print / PDF** — `window.print()` optimized styles

---

## Data Model (TypeScript)

### Core Entities (from `src/types.ts`)

```typescript
// 12 Destinations (6 India + 6 Global)
interface Destination {
  id: string;
  name: string;
  region: string;
  country: string;
  isInternational: boolean;
  tagline: string;
  description: string;
  heroImage: string;          // Unsplash URL
  heroGradient: string;       // Tailwind gradient for hero overlay
  bestMonths: string;
  avgTemp: string;
  sunsetTime: string;
  recommendedNights: number;
  romanceScore: number;       // 0-100
  vibes: CoupleVibe[];        // e.g., ['Romantic Escape', 'Foodie & Wine']
  visaInfo: string;
  currencyNote: string;
  dailyDiningEstimateINR: number;
  localTransport: TransportOption[];
  mapSpots: MapSpot[];        // For interactive map (x/y percentages)
  activities: Activity[];     // 8-12 per destination
  stays: StayOption[];        // 4 per destination (one per budget tier)
  flights: FlightOption[];    // 3-4 per destination
  diningSpots: DiningSpot[];  // 4-6 per destination
  photoSpots: PhotoSpot[];    // 4-6 per destination
  packingEssentials: string[];
  coupleTips: string[];
}

// Activity (8-12 per destination)
interface Activity {
  id: string;
  title: string;
  category: ActivityCategory; // Romantic, Adventure, Dining, Wellness, Hidden Gems, Day Trips
  description: string;
  image?: string;
  duration: string;
  priceForTwoINR: number;
  bestTimeSlot: TimeSlot;     // Morning, Afternoon, Golden Hour, Evening
  crowdLevel: 'Intimate' | 'Moderate' | 'Lively';
  coupleRating: number;       // 4.5-5.0
  insiderTip: string;
  defaultDay: number;
  mapSpotId: string;
  vibes: CoupleVibe[];
  highlightTag?: string;      // e.g., "Signature Couple Experience"
}

// Stay (4 per destination — one per BudgetTier)
interface StayOption {
  id: string;
  name: string;
  tier: BudgetTier;           // Budget Cozy | Smart Comfort | Boutique Luxury | Ultra-Indulgent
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

// Flight (3-4 per destination)
interface FlightOption {
  id: string;
  airline: string;
  code: string;               // e.g., "6E 2341"
  departTime: string;
  arriveTime: string;
  duration: string;
  stops: string;              // "Non-stop", "1 stop (BKK)"
  cabin: string;              // "Economy", "Premium Economy", "Business"
  priceForTwoINR: number;
  recommendedFor?: DepartureCity;
}

// Planned Trip Card (Swipe Deck)
interface PlannedTripCard {
  id: string;
  destinationId: string;
  title: string;
  coupleNames: string;
  coupleAges: string;
  coupleCity: string;
  coupleInitials: string;
  avatarColor: string;
  coupleBio: string;
  datesLabel: string;         // e.g., "12-16 Dec 2025"
  nights: number;
  vibe: CoupleVibe;
  budgetTier: BudgetTier;
  stayId: string;
  flightId: string;
  activityIds: string[];
  customHighlights: string[];
  spotsToVisit: string[];
  maxCouples: number;
  joinedCouplesCount: number;
  estimatedPerCoupleINR: number;
  splitSavingsPercent: number; // e.g., 30% for group excursions
  lookingFor: string;
  verified: boolean;
  isUserCreated?: boolean;
}
```

### Planner State (managed by `useTripPlanner` reducer)

```typescript
interface PlannerState {
  // Identity
  coupleNames: string;           // "Aisha & Rohan"
  activePartner: 'A' | 'B' | 'both';
  votes: PartnerVotes;           // { partnerA: {activityId: true}, partnerB: {...} }
  sharedActivityIds: Record<string, boolean>;

  // Destination & Dates
  destinationId: string;         // e.g., "udaipur"
  departureCity: DepartureCity;  // Mumbai/Delhi/BLR/HYD
  nights: number;                // 2-10
  season: 'peak' | 'shoulder' | 'off';
  seasonFactor: number;          // 1.0 | 1.15 | 0.85
  includeStopover: boolean;
  stopoverExtension: StopoverOption | null;

  // Preferences
  selectedVibe: CoupleVibe;
  budgetMode: BudgetMode;        // 'standard' | 'pocket'
  currency: CurrencyCode;        // 'INR' | 'USD'
  includeLocalTransport: boolean;
  selectedTransportIndex: number;
  includeDiningEstimate: boolean;

  // Selections
  selectedStayId: string;
  selectedFlightId: string;
  selectedActivityIds: string[];
  activityDays: Record<string, number>; // activityId -> dayNumber
  joinedTripId: string | null;
  joinedMeetupIds: Record<string, boolean>;
  wavedCoupleIds: string[];
  loungeByDest: Record<string, LoungeMessage[]>;

  // UI
  activeTab: MainTab;            // 'itinerary' | 'couples' | 'activities' | 'stays' | 'essentials'
  darkMode: boolean;
  // ... savedTrips, justSaved, etc.
}
```

---

## Destinations Catalog (12 Total)

### India (Domestic) — 6 Destinations

| ID | Name | Region | Nights | Romance | Key Vibes |
|----|------|--------|--------|---------|-----------|
| `udaipur` | Udaipur | Rajasthan | 4 | 98 | Romantic Escape, Cultural Wanderers, Foodie & Wine, Slow & Cozy |
| `jaipur` | Jaipur | Rajasthan | 3 | 92 | Cultural Wanderers, Foodie & Wine, Romantic Escape |
| `goa` | Goa (North & South) | Goa | 5 | 95 | Slow & Cozy, Foodie & Wine, Adventure Duo, Wellness & Spa |
| `kerala` | Kerala (Munnar & Alleppey) | Kerala | 5 | 97 | Romantic Escape, Wellness & Spa, Slow & Cozy, Cultural Wanderers |
| `andaman` | Andaman Islands (Havelock & Neil) | Andaman | 5 | 96 | Adventure Duo, Romantic Escape, Slow & Cozy |
| `shimla` | Shimla & Manali | Himachal | 4 | 90 | Adventure Duo, Slow & Cozy, Romantic Escape, Cultural Wanderers |

### International — 6 Destinations

| ID | Name | Country | Nights | Romance | Key Vibes |
|----|------|---------|--------|---------|-----------|
| `bali` | Bali (Ubud & Uluwatu) | Indonesia | 6 | 99 | Romantic Escape, Wellness & Spa, Adventure Duo, Foodie & Wine |
| `maldives` | Maldives (North & South Malé) | Maldives | 5 | 100 | Romantic Escape, Ultra-Indulgent, Wellness & Spa |
| `santorini` | Santorini | Greece | 4 | 98 | Romantic Escape, Foodie & Wine, Cultural Wanderers |
| `paris` | Paris | France | 5 | 97 | Romantic Escape, Cultural Wanderers, Foodie & Wine, Slow & Cozy |
| `kyoto` | Kyoto | Japan | 4 | 96 | Cultural Wanderers, Wellness & Spa, Slow & Cozy, Romantic Escape |
| `dubai` | Dubai | UAE | 4 | 91 | Foodie & Wine, Adventure Duo, Ultra-Indulgent, Romantic Escape |

> Each destination includes: 8-12 activities, 4 stays (one per budget tier), 3-4 flights, 4-6 dining spots, 4-6 photo spots, packing essentials, couple tips, local transport options, and map spots for the interactive hero map.

---

## Component Catalog (18 Components)

| Component | File | Lazy? | Description |
|-----------|------|-------|-------------|
| `SearchHeader` | `SearchHeader.tsx` | No | Sticky 60px header: mode switch, budget, currency, dark mode, saved trips, command palette (Cmd+K), auto-plan |
| `DestinationSelectorCard` | `DestinationSelectorCard.tsx` | No | In-page destination picker with gallery link, departure city, nights, vibe, season |
| `DestinationHero` | `DestinationHero.tsx` | No | Hero image + gradient overlay, map spots, couples preview, CTA buttons |
| `ItineraryView` | `ItineraryView.tsx` | No | Day timeline, drag-reorder, partner voting, shared toggle, reset default |
| `TripSummaryCart` | `TripSummaryCart.tsx` | No | Live cost breakdown, budget/season/stopover controls, save/share/ics/print |
| `TripCardSwipeDeck` | `TripCardSwipeDeck.tsx` | No | Tinder-style swipe deck with filters, undo, reset, detail modal trigger |
| `TripCardDetailModal` | `TripCardDetailModal.tsx` | No | Zoom-in card details: compatibility score, join, customize, lounge preview |
| `CreateTripCardStudio` | `CreateTripCardStudio.tsx` | **Yes** | Multi-step form to publish new trip card to deck |
| `ActivitiesExplorer` | `ActivitiesExplorer.tsx` | **Yes** | Filterable activity grid with vibe/category/day filters |
| `StaysAndFlights` | `StaysAndFlights.tsx` | **Yes** | Stay cards + flight options + local transport toggle |
| `FoodAndEssentials` | `FoodAndEssentials.tsx` | **Yes** | Dining spots + packing templates + custom items |
| `CouplesCommunityTab` | `CouplesCommunityTab.tsx` | **Yes** | Group trips, meetups, wave, lounge chat |
| `DestinationGalleryModal` | `DestinationGalleryModal.tsx` | **Yes** | Full-screen photo gallery with destination cards |
| `CommandPaletteModal` | `CommandPaletteModal.tsx` | **Yes** | Cmd+K palette: jump to destination, tab, export ICS, print, dark mode |
| `AutoPlanModal` | `AutoPlanModal.tsx` | **Yes** | AI-assisted one-click plan generator (vibe-based) |
| `LoveJourneyIllustration` | `RomanticIllustrations.tsx` | No | Decorative SVG illustration for Discover hero |
| `PhotoFrame` | `PhotoFrame.tsx` | No | Reusable image frame with loading/error states |
| `SkeletonLoaders` | `SkeletonLoaders.tsx` | No | Shimmer placeholders for async components |
| `Accessibility` | `Accessibility.tsx` | No | SkipLink + focus-visible utilities |

---

## Design System & Styling

### Tailwind CSS v4 (CSS-first)

```css
/* src/index.css — key design tokens */
@import "tailwindcss";

@theme {
  /* Colors */
  --color-ink: #1A1A2E;
  --color-surface: #FFF8F5;
  --color-muted: #6B5B5B;
  --color-subtle: #A89B9B;
  --color-rose-600: #E11D48;
  --color-emerald-500: #10B981;
  --color-plum-950: #2D0A2A;

  /* Fonts */
  --font-editorial: "Playfair Display", serif;
  --font-romance: "Great Vibes", cursive;
  --font-sans: "Inter", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", monospace;

  /* Animations */
  --animate-panel-enter: panel-enter 0.4s ease-out;
  --animate-shimmer: shimmer 1.5s infinite;
}

@layer utilities {
  .text-balance { text-wrap: balance; }
  .bg-linear-to-br { background-image: linear-gradient(to bottom right, var(--tw-gradient-stops)); }
}
```

### Key Visual Patterns

- **Hero gradients** per destination (defined in `heroGradient`)
- **Romantic color palette:** Rose/Plum/Amber/Emerald accents on warm neutral base
- **Editorial typography:** Playfair Display (headings) + Inter (body) + Great Vibes (accent)
- **Dark mode:** Full support via `dark:` variants + CSS custom properties
- **Micro-interactions:** Panel enter animation, shimmer loaders, hover/tap transitions
- **Responsive:** Mobile-first, bottom nav on `<md`, sidebar cart on `lg+`

---

## Advanced Features

### Compatibility Scoring Algorithm (`utils/compatibility.ts`)

```typescript
// Computes 0-100 match between a trip card and your planner preferences
// Weights: vibe (40%), budget tier (30%), nights (20%), activities overlap (10%)
export function computeCardCompatibility(card, prefs): number
```

### Shareable Plan URLs (`utils/tripTools.ts`)

```typescript
// Encodes full planner state into URL hash
export function getShareablePlanUrl(state): string
// Decodes on load → hydrates planner
export function parsePlanFromUrl(hash): PlannerState | null
```

### ICS Calendar Export (`utils/tripTools.ts`)

```typescript
// Generates .ics file with stay check-in/out + activities as timed events
export function buildTripIcsContent({ destination, stayName, activities }): string
```

### LocalStorage Persistence (`hooks/useLocalStorage.ts`)

```typescript
// Typed, sanitized localStorage with default + migration
function useLocalStorage<T>(key, defaultValue, sanitizer): [T, React.Dispatch<SetStateAction<T>>]

// Sanitizers prevent corrupted data:
sanitizeStringArray    // string[]
sanitizeBooleanMap     // Record<string, boolean>
sanitizeTripCards      // PlannedTripCard[] (validates required fields)
```

### Code Splitting

Heavy components are lazy-loaded with `React.lazy` + `Suspense`:
- `CreateTripCardStudio`, `ActivitiesExplorer`, `StaysAndFlights`
- `FoodAndEssentials`, `CouplesCommunityTab`
- `DestinationGalleryModal`, `CommandPaletteModal`, `AutoPlanModal`

---

## Accessibility

- **Skip Link** — first focusable element, jumps to `#main-content`
- **ARIA roles** — tablist/tabs/panels, dialog/modal, live regions for toasts
- **Keyboard navigation** — arrow keys in tabs, Cmd+K command palette, Escape to close modals
- **Focus management** — focus trapped in modals, restored on close
- **Semantic HTML** — `<nav>`, `<main>`, `<section>`, `<article>`, `<button>`
- **Color contrast** — WCAG AA compliant in both light/dark modes
- **Reduced motion** — respects `prefers-reduced-motion`

---

## Testing

```bash
# Run all tests
npm run test

# Test files:
src/utils/compatibility.test.ts   # 12 tests for match scoring
src/utils/format.test.ts          # 8 tests for currency/date formatting
src/utils/tripTools.test.ts       # 6 tests for ICS generation + URL encoding
```

Uses **Node native test runner** (`node --experimental-strip-types --test`) — no Jest/Vitest dependency.

---

## Deployment

### Static Hosting (Recommended)

The `dist/` folder contains pure static assets — works on any static host:

| Platform | Deploy Command |
|----------|----------------|
| **Vercel** | `vercel --prod` (auto-detects Vite) |
| **Netlify** | `netlify deploy --prod --dir=dist` |
| **Cloudflare Pages** | Connect repo → build: `npm run build`, output: `dist` |
| **GitHub Pages** | Push `dist/` to `gh-pages` branch |
| **Firebase Hosting** | `firebase deploy --only hosting` |
| **Surge.sh** | `surge dist/` |

### Build Output

```
dist/
├── index.html
├── assets/
│   ├── index-<hash>.css
│   ├── index-<hash>.js
│   └── <chunk>-<hash>.js          # Lazy-loaded chunks
├── sw.js                          # Service worker
├── manifest.webmanifest           # PWA manifest
└── <hashed-assets>                # Images, fonts (if any)
```

### PWA Support

- `public/manifest.webmanifest` — installable, standalone display
- `public/sw.js` — caches static assets for offline viewing
- Run `npm run build` then `npm run preview` to test PWA locally

---

## Development Tips

### Hot Module Replacement (HMR)
- Works out of the box with `npm run dev`
- Preserves planner state during edits (thanks to localStorage)

### Adding a New Destination

1. Create data in `src/data/indiaDestinations.ts` OR `globalDestinations.ts`
2. Follow `Destination` interface exactly (see `types.ts`)
3. Add Unsplash hero image + gradient
4. Include 8-12 activities, 4 stays (one per tier), 3-4 flights, dining, photo spots
5. Run `npm run typecheck` to validate

### Adding a New Activity Category

1. Update `ActivityCategory` in `types.ts`
2. Add filter button in `ActivitiesExplorer.tsx`
3. Update any vibe mappings in `destinations.ts` data

### Debugging Planner State

Open DevTools Console:
```js
// Access the planner state (from React DevTools or console)
// The useTripPlanner hook exposes everything via returned object
// For quick debug, add temporarily in App.tsx:
// console.log({ state, dispatch })
```

---

## License

Private project — not licensed for public reuse.

---

## Credits

- **Design inspiration:** MakeMyTrip, Airbnb Experiences, Tinder UX patterns
- **Images:** Unsplash (via direct URLs in data files)
- **Icons:** Lucide React
- **Fonts:** Google Fonts (Playfair Display, Inter, Great Vibes, JetBrains Mono)
- **Algorithms:** Custom compatibility scoring, ICS generation, URL state encoding

---

*Built with love for couples who plan together, stay together.*