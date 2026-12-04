export interface StopoverExtension {
  destinationId: string;
  cityName: string;
  extraNights: number;
  tagline: string;
  transferNote: string;
  packageCostForTwoINR: number;
  highlights: string[];
}

export const STOPOVER_EXTENSIONS: Record<string, StopoverExtension> = {
  udaipur: {
    destinationId: 'udaipur',
    cityName: 'Jaipur (Pink City)',
    extraNights: 2,
    tagline: 'Amber Fort sunrise & Bar Palladio cocktails',
    transferNote: 'Scenic 5.5h private sedan or 55-min hopper flight',
    packageCostForTwoINR: 28000,
    highlights: [
      'Candlelight evening at Bar Palladio blue pavilion',
      'Early morning Amber Fort & Nahargarh sunset',
    ],
  },
  goa: {
    destinationId: 'goa',
    cityName: 'Gokarna & Om Beach',
    extraNights: 2,
    tagline: 'Cliffside trails & bohemian seaside shacks',
    transferNote: '2.5h coastal drive south from Agonda',
    packageCostForTwoINR: 19500,
    highlights: [
      'Kudle-to-Paradise cliff trek at golden hour',
      'Private sunset café table overlooking Om Beach',
    ],
  },
  manali: {
    destinationId: 'manali',
    cityName: 'Jibhi & Tirthan Valley',
    extraNights: 2,
    tagline: 'Treehouses beside crystal trout streams',
    transferNote: '3h pine-valley drive via Aut tunnel',
    packageCostForTwoINR: 18500,
    highlights: [
      'Cozy riverside cedar treehouse stay',
      'Jalori Pass ridge walk to Serolsar Lake',
    ],
  },
  andaman: {
    destinationId: 'andaman',
    cityName: 'Ross Island & Chidiya Tapu',
    extraNights: 2,
    tagline: 'Colonial rainforest ruins & Sunset Point',
    transferNote: 'Short ferry back to Port Blair + coastal cab',
    packageCostForTwoINR: 21000,
    highlights: [
      'Chidiya Tapu golden hour mangrove trail',
      'Heritage boat ride to Ross Island deer trails',
    ],
  },
  bali: {
    destinationId: 'bali',
    cityName: 'Nusa Lembongan',
    extraNights: 2,
    tagline: 'Cliffside boutique villas & Devil’s Tear sunset',
    transferNote: '35-min fast boat from Sanur Harbour',
    packageCostForTwoINR: 29000,
    highlights: [
      'Golf-cart island hopping to Ceningan Blue Lagoon',
      'Mangrove paddleboard sunrise for two',
    ],
  },
  santorini: {
    destinationId: 'santorini',
    cityName: 'Athens Riviera & Acropolis',
    extraNights: 2,
    tagline: 'Rooftop Parthenon views & Plaka wine bars',
    transferNote: '45-min Aegean flight or SeaJets ferry',
    packageCostForTwoINR: 52000,
    highlights: [
      'Sunset stroll through lantern-lit Anafiotika',
      'Acropolis twilight dinner overlooking the Parthenon',
    ],
  },
  amalfi: {
    destinationId: 'amalfi',
    cityName: 'Rome & Trastevere',
    extraNights: 2,
    tagline: 'Vespa twilight tour & candlelit trattorias',
    transferNote: '1h 10m Frecciarossa high-speed train from Naples',
    packageCostForTwoINR: 56000,
    highlights: [
      'Trevi Fountain dawn wish before crowds',
      'Evening pasta & gelato walk in Trastevere',
    ],
  },
  kyoto: {
    destinationId: 'kyoto',
    cityName: 'Hakone Mt. Fuji Onsen',
    extraNights: 2,
    tagline: 'Open-air ryokan baths facing Mt. Fuji',
    transferNote: '2h Shinkansen + scenic Romancecar train',
    packageCostForTwoINR: 64000,
    highlights: [
      'Lake Ashi pirate-ship & cedar avenue walk',
      'Private balcony volcanic hot-spring soak',
    ],
  },
};

export const PACKING_TEMPLATES: {
  id: string;
  label: string;
  items: string[];
}[] = [
  {
    id: 'beach',
    label: 'Beach Escape',
    items: [
      'Reef-safe sunscreen & after-sun aloe gel',
      '2 linen resort outfits + sunset dress/shirt',
      'Waterproof phone pouch & polarized sunglasses',
    ],
  },
  {
    id: 'mountain',
    label: 'Mountain Cozy',
    items: [
      'Thermal base layers, fleece & packable puffer',
      'Grippy walking boots & warm woollen socks',
      'Portable power bank & lip balm for dry mountain air',
    ],
  },
  {
    id: 'heritage',
    label: 'City & Heritage',
    items: [
      'Broken-in cushioned walking sneakers',
      'Smart evening attire for rooftop / fine dining',
      'Crossbody daypack + Polaroid/mirrorless camera',
    ],
  },
  {
    id: 'intl',
    label: 'International Docs',
    items: [
      'Passports (6+ months validity) + printed visa/hotel PDFs',
      'Zero-forex travel card + universal Type-C/G/A adapter',
      'eSIM activated + offline Google Maps downloaded',
    ],
  },
];
