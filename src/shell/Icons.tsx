// Icons.tsx — bespoke multi-tone feminine vector illustrations & cohesive icons
// for ست البيت: expressive illustrated emblems for Bride, Prep, Secondary,
// College, Housewife, plus unified soft-duotone icons for all 50 categories.
import React from 'react';

export type IconName =
  | 'home'
  | 'tools'
  | 'heart'
  | 'heartOutline'
  | 'planner'
  | 'notebook'
  | 'plan'
  | 'search'
  | 'sparkle'
  | 'meal'
  | 'pantry'
  | 'hospitality'
  | 'shopping'
  | 'wallet'
  | 'savings'
  | 'baby'
  | 'health'
  | 'school'
  | 'homeClean'
  | 'laundry'
  | 'closet'
  | 'repair'
  | 'bills'
  | 'medicine'
  | 'elder'
  | 'woman'
  | 'fitness'
  | 'mind'
  | 'family'
  | 'gift'
  | 'bride'
  | 'craft'
  | 'business'
  | 'spiritual'
  | 'book'
  | 'car'
  | 'docs'
  | 'beauty'
  | 'leaf'
  | 'travel'
  | 'prep'
  | 'secondary'
  | 'college';

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  filled?: boolean;
}

const S = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.85,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

/** Rich multi-tone feminine SVG illustrations for the 5 audience segments (Bride, Prep, Secondary, College, Housewife). */
export function SegmentEmblem({ seg, size = 48 }: { seg: string; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    'aria-hidden': true as const,
    className: 'seb-svg seb-emblem',
  };

  if (seg === 'bride') {
    // Bridal tiara, sparkling diamond ring & pink rosebuds
    return (
      <svg {...common}>
        <circle cx="32" cy="32" r="29" fill="#FFF3F7" stroke="#F4C2D2" strokeWidth="1.5" />
        {/* Champagne gold tiara crown */}
        <path
          d="M16 28l4-10 7 6 5-10 5 10 7-6 4 10Z"
          fill="#F9DF9F"
          stroke="#B87A1F"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="12" r="2.5" fill="#E0577D" />
        <circle cx="20" cy="16" r="2" fill="#E0577D" />
        <circle cx="44" cy="16" r="2" fill="#E0577D" />
        {/* Sparkling diamond ring */}
        <circle cx="32" cy="43" r="10.5" fill="none" stroke="#C98A2C" strokeWidth="3.2" />
        <path d="M27 33l5-5 5 5-5 4-5-4Z" fill="#BDE8F5" stroke="#8C5A14" strokeWidth="1.5" strokeLinejoin="round" />
        {/* Rose petals & sparkles */}
        <path d="M12 42c0-2.5 3-4.5 4.5-2 1.5-2.5 4.5-.5 4.5 2 0 3.5-4.5 6-4.5 6S12 45.5 12 42Z" fill="#F07A9B" />
        <path d="M46 43c0-2 2.4-3.6 3.6-1.6 1.2-2 3.6-.4 3.6 1.6 0 2.8-3.6 4.8-3.6 4.8S46 45.8 46 43Z" fill="#F07A9B" />
        <path d="M51 23l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5Z" fill="#D49535" />
      </svg>
    );
  }

  if (seg === 'prep') {
    // Cute pastel pink school backpack with satin bow & heart pocket
    return (
      <svg {...common}>
        <circle cx="32" cy="32" r="29" fill="#FFF0F8" stroke="#F4BEDD" strokeWidth="1.5" />
        {/* Handle & straps */}
        <path d="M25 17c0-4 14-4 14 0" fill="none" stroke="#B83B7E" strokeWidth="2.4" strokeLinecap="round" />
        {/* Main bag body */}
        <rect x="17" y="18" width="30" height="33" rx="11" fill="#F9B8DB" stroke="#B83B7E" strokeWidth="2" />
        {/* Top flap */}
        <path d="M17 27c0-5 5-9 15-9s15 4 15 9v3c0 3-6.5 5-15 5s-15-2-15-5v-3Z" fill="#F489C4" stroke="#B83B7E" strokeWidth="1.8" />
        {/* Cute bow at top */}
        <path d="M32 23c-4-4-8-2.5-7 1s5 2 7-1Zm0 0c4-4 8-2.5 7 1s-5 2-7-1Z" fill="#FFE6F3" stroke="#A62B6C" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="32" cy="23.5" r="2" fill="#E84B93" />
        {/* Heart front pocket */}
        <rect x="22" y="36" width="20" height="11" rx="5" fill="#FFF7FB" stroke="#C94E91" strokeWidth="1.6" />
        <path d="M32 44.5s-4-2.5-4-4.8c0-1.3 1-2.2 2.2-2.2.8 0 1.4.4 1.8 1 .4-.6 1-1 1.8-1 1.2 0 2.2.9 2.2 2.2 0 2.3-4 4.8-4 4.8Z" fill="#E84B93" />
        {/* Sparkle */}
        <path d="M49 16l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1 1-2.5Z" fill="#E5A235" />
      </svg>
    );
  }

  if (seg === 'secondary') {
    // Stylish stacked books tied with rose ribbon, butterfly & sparkle
    return (
      <svg {...common}>
        <circle cx="32" cy="32" r="29" fill="#F5F0FF" stroke="#D5C4F7" strokeWidth="1.5" />
        {/* Bottom lavender book */}
        <rect x="14" y="38" width="34" height="11" rx="3.5" fill="#C9B3F5" stroke="#6843B8" strokeWidth="1.8" />
        <path d="M18 43.5h24" stroke="#FFF" strokeWidth="2" strokeLinecap="round" />
        {/* Middle rose book */}
        <rect x="17" y="27" width="32" height="11" rx="3.5" fill="#F7A8C4" stroke="#B43B68" strokeWidth="1.8" />
        <path d="M21 32.5h22" stroke="#FFF7FA" strokeWidth="2" strokeLinecap="round" />
        {/* Ribbon bookmark hanging down */}
        <path d="M25 27v19l3-2.5 3 2.5V27Z" fill="#E0577D" stroke="#9B264B" strokeWidth="1.4" strokeLinejoin="round" />
        {/* Butterfly on top book */}
        <path d="M39 20c-3-4-8-3-7 1 .6 2 4 3 7 1Zm0 0c3-4 8-3 7 1-.6 2-4 3-7 1Z" fill="#FFD384" stroke="#B87A1F" strokeWidth="1.5" />
        <path d="M39 22c-2 2-5 4-3 5.5 1.5 1 3-.5 3-2.5m0-3c2 2 5 4 3 5.5-1.5 1-3-.5-3-2.5" fill="#F9B8DB" stroke="#A62B6C" strokeWidth="1.3" />
        {/* Star */}
        <path d="M20 15l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2 1.2-3Z" fill="#E5A235" />
      </svg>
    );
  }

  if (seg === 'college') {
    // Graduation cap adorned with pink blossom & ribboned diploma
    return (
      <svg {...common}>
        <circle cx="32" cy="32" r="29" fill="#FDF2F6" stroke="#EDC6D4" strokeWidth="1.5" />
        {/* Mortarboard cap */}
        <path d="M12 25 32 15l20 10-20 10-20-10Z" fill="#7D4E7B" stroke="#4D2A4C" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M21 29.5v8c0 3.2 5 5.5 11 5.5s11-2.3 11-5.5v-8" fill="#9E6A9B" stroke="#4D2A4C" strokeWidth="1.8" strokeLinejoin="round" />
        {/* Gold tassel */}
        <path d="M47 27v11" stroke="#D99B2B" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="47" cy="39" r="2.5" fill="#F2B84B" />
        {/* Pink flower accent on cap */}
        <circle cx="20" cy="24" r="3.5" fill="#F48FB1" />
        <circle cx="17" cy="27" r="3" fill="#F8BBD0" />
        <circle cx="19" cy="25.5" r="1.6" fill="#FFE082" />
        {/* Diploma scroll */}
        <rect x="20" y="46" width="24" height="7" rx="3.5" fill="#FFF8EC" stroke="#C99446" strokeWidth="1.6" />
        <path d="M31 46v7" stroke="#D6536D" strokeWidth="3.5" />
      </svg>
    );
  }

  // housewife: Cozy cottage with rose heart, floral roof accent & warm light
  return (
    <svg {...common}>
      <circle cx="32" cy="32" r="29" fill="#FFF4F0" stroke="#F2C8BE" strokeWidth="1.5" />
      {/* Cottage roof */}
      <path d="M13 31 32 15l19 16H13Z" fill="#E36D86" stroke="#9E314D" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Cottage walls */}
      <rect x="18" y="31" width="28" height="20" rx="3" fill="#FFFDF9" stroke="#C8927E" strokeWidth="1.8" />
      {/* Arched rose door */}
      <path d="M27 51V40a5 5 0 0 1 10 0v11H27Z" fill="#FAD4DF" stroke="#B8435C" strokeWidth="1.6" />
      {/* Glowing heart on gable */}
      <path d="M32 28.5s-4-2.4-4-4.7c0-1.3 1-2.3 2.2-2.3.8 0 1.4.4 1.8 1 .4-.6 1-1 1.8-1 1.2 0 2.2 1 2.2 2.3 0 2.3-4 4.7-4 4.7Z" fill="#FFF5F8" />
      {/* Floral leaves framing cottage */}
      <path d="M12 45c2-4 6-5 7-2-2 3-5 4-7 2Z" fill="#77B29F" />
      <path d="M52 45c-2-4-6-5-7-2 2 3 5 4 7 2Z" fill="#77B29F" />
      <circle cx="15" cy="40" r="2.2" fill="#F48FB1" />
      <circle cx="49" cy="40" r="2.2" fill="#F48FB1" />
    </svg>
  );
}

/** Delicate floral corner flourish for hero banners (sits behind text at z-index 0). */
export function HeroFloralOrnament() {
  return (
    <svg
      className="seb-hero-floral"
      viewBox="0 0 220 180"
      aria-hidden="true"
    >
      <path d="M20 160C65 135 95 95 145 35" fill="none" stroke="rgba(214,83,109,0.22)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M75 120c-14-14-12-30 2-32 10 12 10 24-2 32Z" fill="rgba(184,59,94,0.12)" />
      <path d="M115 80c14-14 28-10 28 4-12 10-22 8-28-4Z" fill="rgba(201,148,70,0.16)" />
      <circle cx="152" cy="34" r="14" fill="rgba(214,83,109,0.14)" />
      <circle cx="164" cy="44" r="10" fill="rgba(248,238,215,0.65)" />
      <circle cx="155" cy="38" r="5" fill="rgba(201,148,70,0.35)" />
      <circle cx="52" cy="144" r="9" fill="rgba(214,83,109,0.12)" />
      <circle cx="190" cy="75" r="4" fill="rgba(201,148,70,0.28)" />
    </svg>
  );
}

export function SebIcon({ name, size = 22, className, filled }: IconProps) {
  if (name === 'bride' || name === 'prep' || name === 'secondary' || name === 'college') {
    return <SegmentEmblem seg={name} size={size} />;
  }

  const p = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    'aria-hidden': true as const,
    className: className ? `seb-svg ${className}` : 'seb-svg',
    ...S,
  };

  switch (name) {
    case 'home':
      return (
        <svg {...p}>
          <path d="M3.5 10.5 12 3.5l8.5 7v9a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5z" fill="currentColor" fillOpacity=".14" />
          <path d="M9.5 21v-6a2.5 2.5 0 0 1 5 0v6" />
        </svg>
      );
    case 'tools':
      return (
        <svg {...p}>
          <rect x="3.5" y="3.5" width="7" height="7" rx="2.2" fill="currentColor" fillOpacity=".14" />
          <rect x="13.5" y="3.5" width="7" height="7" rx="2.2" />
          <rect x="3.5" y="13.5" width="7" height="7" rx="2.2" />
          <circle cx="17" cy="17" r="3.5" fill="currentColor" fillOpacity=".14" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...p}>
          <path
            d="M12 20.4s-7.5-4.7-9.2-9.2C1.6 7.9 3.8 4.5 7.3 4.5c2 0 3.6 1 4.7 2.6 1.1-1.6 2.7-2.6 4.7-2.6 3.5 0 5.7 3.4 4.5 6.7-1.7 4.5-9.2 9.2-9.2 9.2Z"
            fill="currentColor"
            fillOpacity={filled ? 0.92 : 0.16}
          />
        </svg>
      );
    case 'heartOutline':
      return (
        <svg {...p}>
          <path d="M12 20.4s-7.5-4.7-9.2-9.2C1.6 7.9 3.8 4.5 7.3 4.5c2 0 3.6 1 4.7 2.6 1.1-1.6 2.7-2.6 4.7-2.6 3.5 0 5.7 3.4 4.5 6.7-1.7 4.5-9.2 9.2-9.2 9.2Z" />
        </svg>
      );
    case 'planner':
      return (
        <svg {...p}>
          <rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="currentColor" fillOpacity=".14" />
          <path d="M3.5 9.5h17M8 3v4M16 3v4M8.5 14l2 2 5-4.5" />
        </svg>
      );
    case 'notebook':
      return (
        <svg {...p}>
          <rect x="5" y="3.5" width="14.5" height="17" rx="2.5" fill="currentColor" fillOpacity=".14" />
          <path d="M3.5 8h3M3.5 12h3M3.5 16h3M9.5 8.5h6M9.5 12.5h6M9.5 16.5h4" />
        </svg>
      );
    case 'plan':
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity=".12" />
          <path d="m14.8 9.2-2 5.6-5.6 2 2-5.6 5.6-2Z" fill="currentColor" fillOpacity=".22" />
        </svg>
      );
    case 'search':
      return (
        <svg {...p}>
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
      );
    case 'sparkle':
      return (
        <svg {...p}>
          <path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9L12 3Z" fill="currentColor" fillOpacity=".2" />
          <path d="M19 4v3M17.5 5.5h3M5 17v2.5M3.75 18.25h2.5" />
        </svg>
      );
    case 'meal':
      return (
        <svg {...p}>
          <path d="M4 13a8 8 0 0 1 16 0H4Z" fill="currentColor" fillOpacity=".15" />
          <path d="M12 5V3.5M10 3.5h4M3 16.5h18M7.5 16.5l1 3.5h7l1-3.5" />
        </svg>
      );
    case 'pantry':
      return (
        <svg {...p}>
          <rect x="5" y="4" width="14" height="16" rx="2.5" fill="currentColor" fillOpacity=".12" />
          <path d="M5 10h14M5 15h14M9 7h2M9 12.5h2M9 17.5h2" />
        </svg>
      );
    case 'hospitality':
      return (
        <svg {...p}>
          <path d="M5 10h11v4.5a5.5 5.5 0 0 1-11 0V10Z" fill="currentColor" fillOpacity=".15" />
          <path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16M4 20h14M9 6.5c0-1 .8-1.5.8-2.5M12.5 6.5c0-1 .8-1.5.8-2.5" />
        </svg>
      );
    case 'shopping':
      return (
        <svg {...p}>
          <path d="M5.5 8h13l-1.1 11.5a1.5 1.5 0 0 1-1.5 1.5H8.1a1.5 1.5 0 0 1-1.5-1.5L5.5 8Z" fill="currentColor" fillOpacity=".15" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2M9.5 12h5" />
        </svg>
      );
    case 'wallet':
      return (
        <svg {...p}>
          <rect x="3.5" y="6" width="17" height="13" rx="3" fill="currentColor" fillOpacity=".15" />
          <path d="M15.5 12.5h5v3h-5a1.5 1.5 0 0 1 0-3ZM6 6l9-2.5L16.5 6" />
        </svg>
      );
    case 'savings':
      return (
        <svg {...p}>
          <circle cx="12" cy="13" r="6.5" fill="currentColor" fillOpacity=".15" />
          <path d="M12 9.5v7M9.5 12.5h5M8 4.5h8" />
        </svg>
      );
    case 'baby':
      return (
        <svg {...p}>
          <circle cx="12" cy="11.5" r="7" fill="currentColor" fillOpacity=".15" />
          <path d="M12 4.5c1 0 1.8-.8 1.5-1.8M9.5 11h.01M14.5 11h.01M10 14.2a2.8 2.8 0 0 0 4 0" />
        </svg>
      );
    case 'health':
      return (
        <svg {...p}>
          <path d="M12 20s-7-4.4-8.8-8.7C2 8.2 4.2 5 7.4 5c1.9 0 3.5 1 4.6 2.5C13.1 6 14.7 5 16.6 5c3.2 0 5.4 3.2 4.2 6.3C19 15.6 12 20 12 20Z" fill="currentColor" fillOpacity=".15" />
          <path d="M12 9.5v5M9.5 12h5" />
        </svg>
      );
    case 'school':
      return (
        <svg {...p}>
          <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H12v15H6.5A2.5 2.5 0 0 0 4 21V6.5ZM20 6.5A2.5 2.5 0 0 0 17.5 4H12v15h5.5a2.5 2.5 0 0 1 2.5 2V6.5Z" fill="currentColor" fillOpacity=".14" />
        </svg>
      );
    case 'homeClean':
      return (
        <svg {...p}>
          <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3Z" fill="currentColor" fillOpacity=".18" />
          <path d="M5 19h14M8 16l-1 3M16 16l1 3" />
        </svg>
      );
    case 'laundry':
      return (
        <svg {...p}>
          <path d="M7 5.5 9.5 4h5L17 5.5l2.5 2-2 3-1.5-.8V20H8V9.7l-1.5.8-2-3 2.5-2Z" fill="currentColor" fillOpacity=".15" />
        </svg>
      );
    case 'closet':
      return (
        <svg {...p}>
          <path d="M12 6a2 2 0 1 0-2-2M12 6v2.5l8 5.2a1 1 0 0 1-.5 1.8H4.5a1 1 0 0 1-.5-1.8l8-5.2Z" fill="currentColor" fillOpacity=".15" />
        </svg>
      );
    case 'repair':
      return (
        <svg {...p}>
          <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-5 5a1.5 1.5 0 0 0 2.1 2.1l5-5a4 4 0 0 0 5.4-5.4l-2.2 2.2-2.1-2.1 2.2-2.2Z" fill="currentColor" fillOpacity=".15" />
        </svg>
      );
    case 'bills':
      return (
        <svg {...p}>
          <path d="M6 3.5h12v17l-2.5-1.5L13 20.5 10.5 19 8 20.5 6 19V3.5Z" fill="currentColor" fillOpacity=".14" />
          <path d="M9.5 8.5h5M9.5 12h5M9.5 15.5h3" />
        </svg>
      );
    case 'medicine':
      return (
        <svg {...p}>
          <rect x="6" y="7" width="12" height="13.5" rx="2.5" fill="currentColor" fillOpacity=".14" />
          <path d="M9 4h6v3H9zM12 11v5M9.5 13.5h5" />
        </svg>
      );
    case 'elder':
    case 'family':
      return (
        <svg {...p}>
          <circle cx="9" cy="8.5" r="2.8" fill="currentColor" fillOpacity=".16" />
          <circle cx="15.5" cy="9.5" r="2.2" fill="currentColor" fillOpacity=".16" />
          <path d="M4.5 19.5a4.5 4.5 0 0 1 9 0M13 19.5a3.5 3.5 0 0 1 6.5-1.8" />
        </svg>
      );
    case 'woman':
      return (
        <svg {...p}>
          <circle cx="12" cy="9" r="5" fill="currentColor" fillOpacity=".16" />
          <path d="M12 14v7M9.5 17.5h5" />
        </svg>
      );
    case 'fitness':
      return (
        <svg {...p}>
          <path d="M6.5 9v6M17.5 9v6M4 10.5v3M20 10.5v3M6.5 12h11" />
        </svg>
      );
    case 'mind':
      return (
        <svg {...p}>
          <path d="M12 19c-4.5-2-7-5.5-7-9.5A4.5 4.5 0 0 1 9.5 5c1.4 0 2.5.8 2.5 2 0-1.2 1.1-2 2.5-2A4.5 4.5 0 0 1 19 9.5c0 4-2.5 7.5-7 9.5Z" fill="currentColor" fillOpacity=".15" />
          <path d="M12 7v12" />
        </svg>
      );
    case 'gift':
      return (
        <svg {...p}>
          <rect x="4.5" y="9" width="15" height="11" rx="2" fill="currentColor" fillOpacity=".15" />
          <path d="M3.5 9h17v3h-17zM12 9v11M12 9c-1.5 0-3.5-.8-3.5-2.5S10 4.5 12 7c2-2.5 3.5-2.2 3.5-.5S13.5 9 12 9Z" />
        </svg>
      );
    case 'craft':
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="7" fill="currentColor" fillOpacity=".15" />
          <path d="M7.5 9c3.5 0 6.5 2.5 9 6M9 16.5c1.5-3.5 4-6.5 7.5-8M16.5 5.5 19 3" />
        </svg>
      );
    case 'business':
      return (
        <svg {...p}>
          <rect x="4" y="8" width="16" height="12" rx="2.5" fill="currentColor" fillOpacity=".15" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2M4 13h16" />
        </svg>
      );
    case 'spiritual':
      return (
        <svg {...p}>
          <path d="M15.5 4.5A7.5 7.5 0 1 0 19.5 15a6.2 6.2 0 0 1-4-10.5Z" fill="currentColor" fillOpacity=".18" />
          <path d="M17.5 5.5v2.5M16.25 6.75h2.5" />
        </svg>
      );
    case 'book':
      return (
        <svg {...p}>
          <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v17H7.5A2.5 2.5 0 0 1 5 17.5v-12Z" fill="currentColor" fillOpacity=".15" />
          <path d="M5 17.5A2.5 2.5 0 0 1 7.5 15H19M9 7.5h6" />
        </svg>
      );
    case 'car':
      return (
        <svg {...p}>
          <path d="M5 13l1.5-4.5A2 2 0 0 1 8.4 7h7.2a2 2 0 0 1 1.9 1.5L19 13v5h-2v-1.5H7V18H5v-5Z" fill="currentColor" fillOpacity=".15" />
          <circle cx="7.5" cy="13.5" r="1" />
          <circle cx="16.5" cy="13.5" r="1" />
        </svg>
      );
    case 'docs':
      return (
        <svg {...p}>
          <path d="M6 3.5h8l4 4V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" fill="currentColor" fillOpacity=".14" />
          <path d="M14 3.5v4h4M8.5 12h7M8.5 15.5h5" />
        </svg>
      );
    case 'beauty':
      return (
        <svg {...p}>
          <circle cx="12" cy="9.5" r="5.5" fill="currentColor" fillOpacity=".18" />
          <path d="M12 15v6M9.5 18.5h5M10 8l1.5-1.5" />
        </svg>
      );
    case 'leaf':
      return (
        <svg {...p}>
          <path d="M5 19C5 10.5 11.5 5 19.5 4.5 19 12.5 13.5 19 5 19Z" fill="currentColor" fillOpacity=".18" />
          <path d="M5 19c4-4 8-7.5 12-10.5" />
        </svg>
      );
    case 'travel':
      return (
        <svg {...p}>
          <rect x="6" y="7" width="12" height="13" rx="2.5" fill="currentColor" fillOpacity=".15" />
          <path d="M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2M10 11v5M14 11v5" />
        </svg>
      );
    default:
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity=".15" />
          <path d="M12 8v8M8 12h8" />
        </svg>
      );
  }
}

export function segmentIconName(key: string): IconName {
  if (key === 'prep') return 'prep';
  if (key === 'secondary') return 'secondary';
  if (key === 'college') return 'college';
  if (key === 'bride') return 'bride';
  return 'home';
}

export function categoryIconName(n: number, title: string): IconName {
  const byN: Record<number, IconName> = {
    1: 'meal', 2: 'meal', 3: 'pantry', 4: 'hospitality', 5: 'shopping',
    6: 'shopping', 7: 'wallet', 8: 'savings', 9: 'baby', 10: 'health',
    11: 'prep', 12: 'wallet', 13: 'secondary', 14: 'family', 15: 'mind',
    16: 'sparkle', 17: 'family', 18: 'homeClean', 19: 'laundry', 20: 'closet',
    21: 'repair', 22: 'bills', 23: 'medicine', 24: 'elder', 25: 'woman',
    26: 'woman', 27: 'meal', 28: 'fitness', 29: 'mind', 30: 'planner',
    31: 'gift', 32: 'bride', 33: 'mind', 34: 'heart', 35: 'meal',
    36: 'craft', 37: 'business', 38: 'wallet', 39: 'savings', 40: 'spiritual',
    41: 'spiritual', 42: 'college', 43: 'book', 44: 'book', 45: 'car',
    46: 'docs', 47: 'health', 48: 'beauty', 49: 'leaf', 50: 'travel',
  };
  if (byN[n]) return byN[n];
  if (/جمال|بشرة/.test(title)) return 'beauty';
  if (/نبات|حيوان/.test(title)) return 'leaf';
  return 'sparkle';
}
