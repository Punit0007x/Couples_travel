import React from 'react';

/**
 * Custom editorial romantic illustration rendered in the first-look showcase:
 * vintage sunset Polaroid memories, a wax-sealed postcard, twinkling gold stars,
 * and an animated paper-airplane heart trail.
 */
export const LoveJourneyIllustration: React.FC<{ className?: string }> = ({
  className = '',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`relative select-none ${className}`}
    >
      <svg
        viewBox="0 0 340 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full drop-shadow-[0_14px_28px_rgba(225,29,72,0.12)]"
      >
        <defs>
          <linearGradient id="dv-sunset-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDA4AF" />
            <stop offset="55%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="dv-lagoon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#9D174D" />
          </linearGradient>
          <linearGradient id="dv-stamp" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF1F5" />
            <stop offset="100%" stopColor="#FFE4EC" />
          </linearGradient>
          <linearGradient id="dv-wax" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F43F5E" />
            <stop offset="100%" stopColor="#BE123C" />
          </linearGradient>
        </defs>

        {/* Soft Pastel Aura Blob */}
        <ellipse
          cx="172"
          cy="115"
          rx="145"
          ry="82"
          fill="#FFE4EE"
          fillOpacity="0.55"
        />

        {/* Animated Dashed Heart Flight Path */}
        <path
          d="M28 158 C 52 98, 92 72, 128 84 C 156 93, 165 62, 195 45 C 228 26, 274 34, 306 58"
          stroke="#E11D48"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinecap="round"
          className="animate-dash-flight"
        />

        {/* Tiny Paper Airplane at top-right tip of flight trail */}
        <g transform="translate(298, 45) rotate(18)" className="animate-float-slow">
          <path
            d="M0 10 L26 2 L14 22 L10 14 L0 10 Z"
            fill="#FFFFFF"
            stroke="#E11D48"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M26 2 L10 14 L13 18"
            stroke="#FB7185"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>

        {/* Back Tilted Postcard */}
        <g transform="translate(152, 44) rotate(8)" className="animate-float-reverse">
          <rect
            x="0"
            y="0"
            width="124"
            height="136"
            rx="14"
            fill="url(#dv-stamp)"
            stroke="#F9A8D4"
            strokeWidth="1.5"
          />
          {/* Postcard photo window */}
          <rect x="12" y="12" width="100" height="82" rx="9" fill="url(#dv-lagoon)" />
          {/* Crescent moon + mountain waves inside second frame */}
          <circle cx="88" cy="34" r="10" fill="#FEF3C7" fillOpacity="0.92" />
          <path
            d="M12 72 Q 36 52, 62 68 T 112 64 L 112 94 L 12 94 Z"
            fill="#500724"
            fillOpacity="0.45"
          />
          <path
            d="M12 80 Q 45 64, 76 78 T 112 76 L 112 94 L 12 94 Z"
            fill="#3B0D24"
            fillOpacity="0.65"
          />
          {/* Tiny caption lines */}
          <rect x="14" y="106" width="58" height="5" rx="2.5" fill="#BE185D" fillOpacity="0.35" />
          <rect x="14" y="116" width="38" height="4" rx="2" fill="#9D174D" fillOpacity="0.22" />
          {/* Wax seal corner badge */}
          <circle cx="98" cy="112" r="13" fill="url(#dv-wax)" />
          <path
            d="M98 117.5 C98 117.5 92 113.5 92 109.8 C92 107.9 93.5 106.5 95.3 106.5 C96.5 106.5 97.5 107.2 98 108.1 C98.5 107.2 99.5 106.5 100.7 106.5 C102.5 106.5 104 107.9 104 109.8 C104 113.5 98 117.5 98 117.5 Z"
            fill="#FFFFFF"
          />
        </g>

        {/* Front Sunset Polaroid Snapshot */}
        <g transform="translate(56, 36) rotate(-7)" className="animate-float-slow">
          <rect
            x="0"
            y="0"
            width="128"
            height="148"
            rx="16"
            fill="#FFFFFF"
            stroke="#FBCFE8"
            strokeWidth="1.8"
          />
          <rect x="11" y="11" width="106" height="96" rx="10" fill="url(#dv-sunset-sky)" />
          {/* Warm Sun & Sea shimmer */}
          <circle cx="64" cy="52" r="19" fill="#FFFBEB" fillOpacity="0.9" />
          <path
            d="M11 76 Q 38 66, 64 76 T 117 74 L 117 107 L 11 107 Z"
            fill="#9D174D"
            fillOpacity="0.35"
          />
          {/* Couple silhouettes standing together at sunset */}
          <g fill="#3B0D24">
            <circle cx="57" cy="68" r="4.8" />
            <path d="M51 86 C51 76, 63 76, 63 86 Z" />
            <circle cx="70" cy="69" r="4.5" />
            <path d="M64 86 C64 77, 76 77, 76 86 Z" />
          </g>
          {/* Cute floating heart above couple */}
          <path
            d="M63.5 60 C63.5 60 58 56.5 58 53 C58 51.3 59.3 50 61 50 C62.1 50 63 50.6 63.5 51.4 C64 50.6 64.9 50 66 50 C67.7 50 69 51.3 69 53 C69 56.5 63.5 60 63.5 60 Z"
            fill="#FFFFFF"
          />
          {/* Handwritten Polaroid footer */}
          <rect x="16" y="119" width="70" height="6" rx="3" fill="#E11D48" fillOpacity="0.65" />
          <rect x="16" y="130" width="46" height="4.5" rx="2.25" fill="#9D174D" fillOpacity="0.28" />
          <circle cx="104" cy="126" r="8" fill="#FFE4E6" />
          <path
            d="M104 129.5 C104 129.5 100 126.9 100 124.5 C100 123.3 101 122.3 102.2 122.3 C102.9 122.3 103.6 122.7 104 123.4 C104.4 122.7 105.1 122.3 105.8 122.3 C107 122.3 108 123.3 108 124.5 C108 126.9 104 129.5 104 129.5 Z"
            fill="#E11D48"
          />
        </g>

        {/* Twinkling Sparkles */}
        <g className="animate-twinkle" style={{ transformOrigin: '34px 58px' }}>
          <path
            d="M34 46 L36.6 55.4 L46 58 L36.6 60.6 L34 70 L31.4 60.6 L22 58 L31.4 55.4 Z"
            fill="#F59E0B"
          />
        </g>
        <g className="animate-twinkle" style={{ transformOrigin: '292px 158px', animationDelay: '1.1s' }}>
          <path
            d="M292 149 L294 156 L301 158 L294 160 L292 167 L290 160 L283 158 L290 156 Z"
            fill="#F43F5E"
          />
        </g>
        <g className="animate-twinkle" style={{ transformOrigin: '202px 24px', animationDelay: '0.6s' }}>
          <path
            d="M202 18 L203.5 22.5 L208 24 L203.5 25.5 L202 30 L200.5 25.5 L196 24 L200.5 22.5 Z"
            fill="#FB7185"
          />
        </g>
      </svg>
    </div>
  );
};

/**
 * Editorial floating doodles flanking the Swipe Card stack on wider viewports.
 */
export const DeckSideDoodles: React.FC = () => {
  return (
    <>
      {/* Left Floating Romantic Compass & Heart Note */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-44 top-14 hidden w-36 select-none opacity-85 xl:block"
      >
        <div className="animate-float-slow rounded-2xl border border-pink-200/80 bg-white/85 p-3 shadow-sm backdrop-blur-md">
          <svg viewBox="0 0 110 72" fill="none" className="h-auto w-full">
            <circle cx="24" cy="34" r="18" fill="#FFE4EC" stroke="#FB7185" strokeWidth="1.5" strokeDasharray="3 3" />
            <path d="M24 21 L27.5 30.5 L37 34 L27.5 37.5 L24 47 L20.5 37.5 L11 34 L20.5 30.5 Z" fill="#E11D48" />
            <rect x="50" y="20" width="48" height="6" rx="3" fill="#BE185D" fillOpacity="0.65" />
            <rect x="50" y="31" width="36" height="5" rx="2.5" fill="#9D174D" fillOpacity="0.3" />
            <rect x="50" y="41" width="42" height="5" rx="2.5" fill="#F59E0B" fillOpacity="0.55" />
          </svg>
          <p className="mt-1 text-center font-romance text-base leading-none text-rose-600">
            two tickets, one story
          </p>
        </div>
      </div>

      {/* Right Floating Boarding Pass / Shared Savings Doodle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-44 bottom-24 hidden w-36 select-none opacity-85 xl:block"
      >
        <div className="animate-float-reverse rounded-2xl border border-pink-200/80 bg-white/85 p-3 shadow-sm backdrop-blur-md">
          <svg viewBox="0 0 110 64" fill="none" className="h-auto w-full">
            <rect x="4" y="6" width="102" height="52" rx="10" fill="#FFF1F5" stroke="#F472B6" strokeWidth="1.4" />
            <line x1="72" y1="6" x2="72" y2="58" stroke="#F9A8D4" strokeWidth="1.4" strokeDasharray="3 3" />
            <circle cx="24" cy="26" r="9" fill="#F43F5E" />
            <path d="M24 29.8 C24 29.8 19.5 27 19.5 24.4 C19.5 23 20.6 22 21.9 22 C22.8 22 23.6 22.5 24 23.3 C24.4 22.5 25.2 22 26.1 22 C27.4 22 28.5 23 28.5 24.4 C28.5 27 24 29.8 24 29.8 Z" fill="#FFFFFF" />
            <rect x="38" y="21" width="26" height="5" rx="2.5" fill="#881337" fillOpacity="0.65" />
            <rect x="38" y="30" width="20" height="4" rx="2" fill="#9D174D" fillOpacity="0.3" />
            <path d="M16 46 Q 42 38, 64 46" stroke="#E11D48" strokeOpacity="0.45" strokeWidth="1.6" strokeDasharray="3 3" />
            <text x="79" y="35" fill="#BE123C" fontSize="10" fontWeight="700" fontFamily="monospace">-30%</text>
          </svg>
          <p className="mt-1 text-center font-romance text-base leading-none text-rose-600">
            split & wander together
          </p>
        </div>
      </div>
    </>
  );
};

const BURST_PARTICLES = [
  { id: 0, left: '34%', tx: '-46px', rot: '-22deg', delay: '0ms', color: 'text-rose-500', size: 'h-5 w-5' },
  { id: 1, left: '46%', tx: '-18px', rot: '-8deg', delay: '40ms', color: 'text-pink-500', size: 'h-6 w-6' },
  { id: 2, left: '54%', tx: '24px', rot: '16deg', delay: '20ms', color: 'text-rose-600', size: 'h-7 w-7' },
  { id: 3, left: '65%', tx: '50px', rot: '26deg', delay: '60ms', color: 'text-amber-400', size: 'h-5 w-5' },
  { id: 4, left: '42%', tx: '-32px', rot: '-14deg', delay: '90ms', color: 'text-rose-400', size: 'h-4 w-4' },
  { id: 5, left: '58%', tx: '36px', rot: '18deg', delay: '110ms', color: 'text-pink-400', size: 'h-5 w-5' },
];

/**
 * Brief upward celebration burst of hearts whenever a user swipes right on a couple card.
 */
export const HeartBurstOverlay: React.FC<{ burstId: number }> = ({ burstId }) => {
  if (burstId <= 0) return null;

  return (
    <div
      key={burstId}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-20 z-30 h-28 overflow-visible"
    >
      {BURST_PARTICLES.map((p) => (
        <svg
          key={p.id}
          viewBox="0 0 24 24"
          fill="currentColor"
          style={
            {
              left: p.left,
              animationDelay: p.delay,
              '--tx': p.tx,
              '--rot': p.rot,
            } as React.CSSProperties
          }
          className={`animate-heart-burst absolute bottom-0 ${p.color} ${p.size}`}
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      ))}
    </div>
  );
};

/**
 * Vintage circular postmark watermark accent for banners and card previews.
 */
export const LovePostmarkStamp: React.FC<{ label?: string; className?: string }> = ({
  label = 'CURATED FOR TWO',
  className = '',
}) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 100 100"
    fill="none"
    className={`pointer-events-none select-none ${className}`}
  >
    <circle
      cx="50"
      cy="50"
      r="44"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeDasharray="4 3"
    />
    <circle cx="50" cy="50" r="35" stroke="currentColor" strokeWidth="1" />
    <path
      d="M50 61 C50 61 38 53.5 38 45.5 C38 41.5 41.2 38.5 44.8 38.5 C47.1 38.5 49 39.7 50 41.6 C51 39.7 52.9 38.5 55.2 38.5 C58.8 38.5 62 41.5 62 45.5 C62 53.5 50 61 50 61 Z"
      fill="currentColor"
      fillOpacity="0.85"
    />
    <text
      x="50"
      y="28"
      textAnchor="middle"
      fill="currentColor"
      fontSize="7"
      fontWeight="700"
      letterSpacing="1.6"
    >
      {label}
    </text>
    <text
      x="50"
      y="76"
      textAnchor="middle"
      fill="currentColor"
      fontSize="6.5"
      fontWeight="600"
      letterSpacing="1.5"
    >
      DUOVOYAGE
    </text>
  </svg>
);
