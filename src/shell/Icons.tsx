// Icons.tsx — original duo-tone icons for ست البيت.
// Soft rounded stroke plus a pastel fill, drawn for this app. No icon font,
// no raster images, and no third-party icon paths.
import React from 'react';

export type IconName =
  | 'home' | 'tools' | 'heart' | 'heartOutline' | 'planner' | 'notebook' | 'plan' | 'search' | 'sparkle'
  | 'meal' | 'recipe' | 'pantry' | 'hospitality' | 'shopping' | 'prices' | 'wallet' | 'savings'
  | 'baby' | 'childHealth' | 'school' | 'kidsMoney' | 'tutoring' | 'parenting' | 'screens' | 'play'
  | 'chores' | 'homeClean' | 'laundry' | 'closet' | 'repair' | 'bills' | 'medicine' | 'elder'
  | 'pregnancy' | 'woman' | 'nutrition' | 'fitness' | 'mind' | 'calendar' | 'gift' | 'bride'
  | 'divorce' | 'marriage' | 'homeFood' | 'craft' | 'orders' | 'profit' | 'charity' | 'worship'
  | 'quran' | 'learning' | 'earlyLearn' | 'reading' | 'car' | 'docs' | 'clinic' | 'beauty'
  | 'pets' | 'leaf' | 'travel' | 'family' | 'health' | 'business' | 'spiritual' | 'book'
  | 'prep' | 'secondary' | 'college';

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  filled?: boolean;
}

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function wash(d: string) {
  return <path d={d} fill="currentColor" fillOpacity=".46" stroke="none" />;
}

/** Audience emblems stay illustrated, in the same rounded duo-tone language. */
export function SegmentEmblem({ seg, size = 48 }: { seg: string; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 64 64',
    'aria-hidden': true as const,
    className: 'seb-svg seb-emblem',
  };
  if (seg === 'bride') {
    return (
      <svg {...common}>
        <circle cx="32" cy="38" r="14" fill="#F8D5E0" stroke="#9C3350" strokeWidth="2.4" />
        <circle cx="32" cy="38" r="8" fill="#FFF7F4" stroke="#9C3350" strokeWidth="2" />
        <path d="M26 24 32 16l6 8-6 5-6-5Z" fill="#F4C2D2" stroke="#9C3350" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M46 16l1.2 2.6 2.6 1.2-2.6 1.2L46 23.6l-1.2-2.6-2.6-1.2 2.6-1.2L46 16Z" fill="#E7B15A" />
      </svg>
    );
  }
  if (seg === 'prep') {
    return (
      <svg {...common}>
        <rect x="16" y="18" width="32" height="30" rx="10" fill="#F6D5EA" stroke="#8A3D6E" strokeWidth="2" />
        <path d="M24 18c0-5 16-5 16 0" fill="none" stroke="#8A3D6E" strokeWidth="2" strokeLinecap="round" />
        <path d="M32 30c-1.2-2-4.4-1.6-4.4 1.2 0 2.4 4.4 4.8 4.4 4.8s4.4-2.4 4.4-4.8c0-2.8-3.2-3.2-4.4-1.2Z" fill="#C4466F" />
        <path d="M48 16l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1 1-2.2Z" fill="#E7B15A" />
      </svg>
    );
  }
  if (seg === 'secondary') {
    return (
      <svg {...common}>
        <rect x="14" y="34" width="36" height="12" rx="4" fill="#E4D7FA" stroke="#5D3A9B" strokeWidth="2" />
        <rect x="17" y="22" width="32" height="12" rx="4" fill="#F8D5E0" stroke="#9C3350" strokeWidth="2" />
        <path d="M28 22v22l4-3 4 3V22" fill="#C4466F" stroke="#9C3350" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M46 16l1.1 2.4 2.4 1.1-2.4 1.1L46 23l-1.1-2.4-2.4-1.1 2.4-1.1L46 16Z" fill="#E7B15A" />
      </svg>
    );
  }
  if (seg === 'college') {
    return (
      <svg {...common}>
        <path d="M10 28 32 16l22 12-22 12L10 28Z" fill="#D9EFE6" stroke="#1F5A4B" strokeWidth="2" strokeLinejoin="round" />
        <path d="M20 33v9c0 3 5.5 6 12 6s12-3 12-6v-9" fill="#F4FBF8" stroke="#1F5A4B" strokeWidth="2" />
        <path d="M50 30v12" stroke="#C68D34" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="50" cy="44" r="2.4" fill="#E7B15A" />
        <circle cx="24" cy="26" r="3" fill="#F4A8BE" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M12 32 32 16l20 16v18H12V32Z" fill="#F8D5E0" stroke="#9C3350" strokeWidth="2" strokeLinejoin="round" />
      <path d="M27 50V38a5 5 0 0 1 10 0v12" fill="#FFF7F4" stroke="#9C3350" strokeWidth="1.8" />
      <path d="M32 30c-1-1.8-3.6-1.4-3.6 1 0 2.2 3.6 4.2 3.6 4.2s3.6-2 3.6-4.2c0-2.4-2.6-2.8-3.6-1Z" fill="#C4466F" />
      <path d="M46 22c2 3 1 6-2 7" fill="none" stroke="#1F5A4B" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function HeroFloralOrnament() {
  return (
    <svg className="seb-hero-floral" viewBox="0 0 220 180" aria-hidden="true">
      <path d="M20 160C65 135 95 95 145 35" fill="none" stroke="rgba(214,83,109,0.22)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M75 120c-14-14-12-30 2-32 10 12 10 24-2 32Z" fill="rgba(184,59,94,0.12)" />
      <path d="M115 80c14-14 28-10 28 4-12 10-22 8-28-4Z" fill="rgba(201,148,70,0.16)" />
      <circle cx="152" cy="34" r="14" fill="rgba(214,83,109,0.14)" />
      <circle cx="164" cy="44" r="10" fill="rgba(248,238,215,0.65)" />
      <circle cx="155" cy="38" r="5" fill="rgba(201,148,70,0.35)" />
    </svg>
  );
}

const heart = 'M12 19.6S5.2 15.4 3.8 11.2C2.8 8.2 4.8 5.4 7.8 5.4c1.8 0 3.2.9 4.2 2.3 1-1.4 2.4-2.3 4.2-2.3 3 0 5 2.8 4 5.8-1.4 4.2-8.2 8.4-8.2 8.4Z';

function art(name: IconName, filled?: boolean): React.ReactNode {
  switch (name) {
    case 'home':
      return <>{wash('M4 11.2 12 4.4l8 6.8V20H4v-8.8Z')}<path d="M4 11.2 12 4.4l8 6.8V20H4v-8.8Z" /><path d="M9.2 20v-5.2a2.8 2.8 0 0 1 5.6 0V20" /><path d="M12 12.4c-.7-1.2-2.5-1-2.5.5 0 1.3 2.5 2.7 2.5 2.7s2.5-1.4 2.5-2.7c0-1.5-1.8-1.7-2.5-.5Z" fill="currentColor" stroke="none" /></>;
    case 'tools':
      return <>{wash('M4 4.5h7v7H4z')}<rect x="4" y="4.5" width="7" height="7" rx="2.2" /><rect x="13" y="4.5" width="7" height="7" rx="2.2" /><rect x="4" y="13" width="7" height="7" rx="2.2" /><circle cx="16.5" cy="16.5" r="3.4" fill="currentColor" fillOpacity=".46" /><path d="M18.6 8.2 20 6.6" /></>;
    case 'heart':
      return <path d={heart} fill="currentColor" fillOpacity={filled ? 0.95 : 0.62} />;
    case 'heartOutline':
      return <path d={heart} fill="currentColor" fillOpacity=".28" />;
    case 'planner':
      return <>{wash('M4 6.2h16v13.4H4z')}<rect x="4" y="6.2" width="16" height="13.4" rx="3" /><path d="M4 10.2h16M8.2 4.2v3.4M15.8 4.2v3.4" /><path d="M8.4 14.2c.8 1.4 2.4 1.4 3.2 0" /><circle cx="15.4" cy="14.4" r="1.1" fill="currentColor" stroke="none" /><path d="M17.6 7.4c1.2.2 1.8 1.2 1.4 2.2" /></>;
    case 'notebook':
      return <>{wash('M6 3.8h12.4v16.4H6z')}<rect x="6" y="3.8" width="12.4" height="16.4" rx="2.4" /><path d="M4.2 8h2.4M4.2 12h2.4M4.2 16h2.4M9.4 8.4h6M9.4 12h6M9.4 15.6h4" /><path d="M15.2 3.8v6.2l1.6-1.2 1.6 1.2V3.8" fill="currentColor" fillOpacity=".35" /></>;
    case 'plan':
      return <><circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity=".4" /><path d="m14.6 9.4-1.8 5.2-5.2 1.8 1.8-5.2 5.2-1.8Z" /></>;
    case 'search':
      return <><circle cx="11" cy="11" r="6.2" fill="currentColor" fillOpacity=".14" /><path d="m15.6 15.6 4.2 4.2" /></>;
    case 'sparkle':
      return <>{wash('M12 3.6 14.2 9l5.4 1.2-4.2 3.6.8 5.4L12 16.6 7.8 19.2l.8-5.4L4.4 10.2 9.8 9 12 3.6Z')}<path d="M7.2 8.2 12 4.2l4.8 4-1.6 8.2H8.8L7.2 8.2Z" /><path d="M9.2 8.4h5.6M12 4.2v12.4" /><path d="M18.6 5.2v2.4M17.4 6.4h2.4" /></>;
    case 'meal':
      return <>{wash('M4.6 10.6h14.8v6.2a3.2 3.2 0 0 1-3.2 3.2H7.8a3.2 3.2 0 0 1-3.2-3.2v-6.2Z')}<path d="M4.6 10.6h14.8v6.2a3.2 3.2 0 0 1-3.2 3.2H7.8a3.2 3.2 0 0 1-3.2-3.2v-6.2Z" /><path d="M3.6 10.6h16.8M8 10.6V8.6M16 10.6V8.6" /><path d="M8.6 6.4c0-1.3.9-1.7.9-2.8M12 5.8c0-1.3.9-1.7.9-2.8M15.4 6.4c0-1.3.9-1.7.9-2.8" /><path d="M12 14.6c-.9-1.4-3.1-1.1-3.1.8 0 1.6 3.1 3.2 3.1 3.2s3.1-1.6 3.1-3.2c0-1.9-2.2-2.2-3.1-.8Z" fill="currentColor" stroke="none" /></>;
    case 'recipe':
      return <>{wash('M5.2 12.6c0 3.6 3 6.2 6.8 6.2s6.8-2.6 6.8-6.2H5.2Z')}<path d="M5.2 12.6h13.6c0 3.6-3 6.2-6.8 6.2s-6.8-2.6-6.8-6.2Z" /><path d="M8.4 12.6c.2-2.4 1.8-4 3.6-4s3.4 1.6 3.6 4" /><path d="M16.2 7.2 19.2 4.2M17.4 4.6l1.6 1.6" /></>;
    case 'pantry':
      return <>{wash('M7 6.2h10v13.2H7z')}<path d="M8.2 6.2h7.6v2.2H8.2z" /><rect x="7" y="8.2" width="10" height="11.2" rx="2.2" /><path d="M9.2 12.2h5.6M9.2 15.4h3.6" /><path d="M16.8 5.2c1 .8.8 2-.2 2.4" /></>;
    case 'hospitality':
      return <>{wash('M5.2 10.2h11.2v4.2a5.2 5.2 0 0 1-11.2 0v-4.2Z')}<path d="M5.2 10.2h11.2v4.2a5.2 5.2 0 0 1-11.2 0v-4.2Z" /><path d="M16.4 11.2h1.4a2.3 2.3 0 0 1 0 4.6h-1.4M4.4 19.4h13.2" /><path d="M9 7.2c0-1 .7-1.4.7-2.3M12.4 7.2c0-1 .7-1.4.7-2.3" /><path d="M18.8 7.4c1.4.2 2 1.4 1.4 2.4" /></>;
    case 'shopping':
      return <>{wash('M4.8 10.2h14.4l-1.2 8.4a1.8 1.8 0 0 1-1.8 1.5H7.8a1.8 1.8 0 0 1-1.8-1.5L4.8 10.2Z')}<path d="M4.8 10.2h14.4l-1.2 8.4a1.8 1.8 0 0 1-1.8 1.5H7.8a1.8 1.8 0 0 1-1.8-1.5L4.8 10.2Z" /><path d="M8.6 10.2V8.2a3.4 3.4 0 0 1 6.8 0v2" /><path d="M8.2 13.4c1.2-.2 1.8.8 1.4 1.8M12 13.2c0 1.4.8 2.2 2 2.2M15.2 13.6c.8.6.8 1.6 0 2.2" /></>;
    case 'prices':
      return <>{wash('M5 7.2h9.2l4.6 4.6-6.4 6.4L5 11.4V7.2Z')}<path d="M5 7.2h9.2l4.6 4.6-6.4 6.4L5 11.4V7.2Z" /><circle cx="8.4" cy="10.2" r="1.1" fill="currentColor" stroke="none" /><path d="M13.2 12.4h3.2" /></>;
    case 'wallet':
      return <>{wash('M3.8 7.2h16.4v11.2H3.8z')}<rect x="3.8" y="7.2" width="16.4" height="11.2" rx="3" /><path d="M14.6 12.6h5.2v3.2h-5.2a1.6 1.6 0 0 1 0-3.2Z" fill="currentColor" fillOpacity=".55" /><circle cx="16.6" cy="14.2" r=".7" fill="currentColor" stroke="none" /><path d="M6.4 7.2 14.8 4.8 16.2 7.2" /><path d="M18.8 6.2c.8.2 1.2 1 1 1.7" /></>;
    case 'savings':
      return <>{wash('M4.8 13.2c0-3.8 3.2-6.4 7.2-6.4 2.2 0 4.1.8 5.4 2.2l2.2.2-1.2 2.2c.4.6.6 1.3.6 2 0 3.2-3 5.6-6.8 5.6-4.2 0-7.4-2.4-7.4-5.8Z')}<path d="M4.8 13.2c0-3.8 3.2-6.4 7.2-6.4 2.2 0 4.1.8 5.4 2.2l2.2.2-1.2 2.2c.4.6.6 1.3.6 2 0 3.2-3 5.6-6.8 5.6-4.2 0-7.4-2.4-7.4-5.8Z" /><path d="M16.8 12.2h2.4" /><circle cx="14.2" cy="11.6" r=".8" fill="currentColor" stroke="none" /><path d="M8.2 18.6v1.6M14.6 18.8v1.4M10.6 6.8c.2-1.2 1.2-1.8 2.2-1.4" /><circle cx="13.4" cy="4.2" r="2.1" fill="currentColor" fillOpacity=".7" /><path d="M13.4 2.6v3.2M12 4.2h2.8" /></>;
    case 'baby':
      return <><circle cx="12" cy="12.2" r="6.6" fill="currentColor" fillOpacity=".42" /><path d="M12 5.2c.8 0 1.4-.7 1.2-1.5" /><path d="M9.6 11.4h.01M14.4 11.4h.01M10.2 14.4a2.6 2.6 0 0 0 3.6 0" /><path d="M17.8 7.2c1 .8.8 2-.2 2.4" /></>;
    case 'childHealth':
      return <><path d={heart} fill="currentColor" fillOpacity=".42" /><path d="M12 9.2v5.2M9.4 11.8h5.2" /></>;
    case 'school':
      return <>{wash('M5 7.2 12 4.4l7 2.8v10.4L12 20.2 5 17.6V7.2Z')}<path d="M5 7.2 12 4.4l7 2.8v10.4L12 20.2 5 17.6V7.2Z" /><path d="M12 4.4v15.8M8.2 10.2h2.4M13.4 10.2h2.4" /></>;
    case 'kidsMoney':
      return <>{wash('M6 8.2h12v10.4H6z')}<rect x="6" y="8.2" width="12" height="10.4" rx="2.2" /><path d="M9 8.2V6.6A3 3 0 0 1 15 6.6v1.6" /><circle cx="12" cy="13.2" r="2" /><path d="M12 12.2v2" /></>;
    case 'tutoring':
      return <>{wash('M4.6 6.2h14.8v11.2H4.6z')}<rect x="4.6" y="6.2" width="14.8" height="11.2" rx="2" /><path d="M8 10h8M8 13.2h5.2" /><path d="M16.6 16.8 19 19.2" /></>;
    case 'parenting':
      return <><circle cx="9" cy="8.6" r="2.5" fill="currentColor" fillOpacity=".46" /><circle cx="15.2" cy="9.4" r="2" fill="currentColor" fillOpacity=".46" /><path d="M4.8 18.6a4.2 4.2 0 0 1 8.4 0M13.2 18.6a3.4 3.4 0 0 1 6.2-1.6" /><path d="M12 6.2c-.6-1-2-.8-2 .4 0 1 2 2 2 2s2-1 2-2c0-1.2-1.4-1.4-2-.4Z" fill="currentColor" stroke="none" /></>;
    case 'screens':
      return <>{wash('M4.2 5.4h15.6v10.4H4.2z')}<rect x="4.2" y="5.4" width="15.6" height="10.4" rx="2.2" /><path d="M9 18.6h6M12 15.8v2.8" /><path d="M8.2 10.4h7.6" /></>;
    case 'play':
      return <>{wash('M6.2 8.4h11.6v8.8H6.2z')}<rect x="6.2" y="8.4" width="11.6" height="8.8" rx="2.4" /><circle cx="9.4" cy="12.6" r="1.2" /><path d="M13.2 11.4h2.4v2.6h-2.4z" /><path d="M12 5.2v3.2M10.4 6.8h3.2" /></>;
    case 'chores':
      return <><circle cx="8" cy="8" r="2.3" fill="currentColor" fillOpacity=".48" /><circle cx="16" cy="8" r="2.3" fill="currentColor" fillOpacity=".48" /><path d="M4.4 18.4a3.8 3.8 0 0 1 7.2 0M12.4 18.4a3.8 3.8 0 0 1 7.2 0" /><path d="M12 10.6c-.9-1.4-3.1-1.1-3.1.8 0 1.6 3.1 3.2 3.1 3.2s3.1-1.6 3.1-3.2c0-1.9-2.2-2.2-3.1-.8Z" fill="currentColor" stroke="none" /></>;
    case 'homeClean':
      return <>{wash('M8.2 9.2h6.2l1 9.4H7.2l1-9.4Z')}<path d="M8.2 9.2h6.2l1 9.4H7.2l1-9.4Z" /><path d="M10 9.2V7.2h3.2v2M9.2 5.6h4.8" /><path d="M14.8 6.4h3.2l1.2 1.6" /><path d="M19.2 4.4v3M17.7 5.9h3M4.8 6.4v2.6M3.5 7.7h2.6" /></>;
    case 'laundry':
      return <>{wash('M7.2 5.6 9.4 4.4h5.2l2.2 1.2 2.2 2-1.8 2.6-1.4-.7V19.4H8.2V9.5l-1.4.7-1.8-2.6 2.2-2Z')}<path d="M7.2 5.6 9.4 4.4h5.2l2.2 1.2 2.2 2-1.8 2.6-1.4-.7V19.4H8.2V9.5l-1.4.7-1.8-2.6 2.2-2Z" /><path d="M10.2 13.2c1.2 1 2.4 1 3.6 0" /></>;
    case 'closet':
      return <>{wash('M5 4.6h14v15.2H5z')}<rect x="5" y="4.6" width="14" height="15.2" rx="2" /><path d="M12 4.6v15.2M8.4 12h.01M15.6 12h.01" /><path d="M12 8.2a1.6 1.6 0 1 0-1.5-1.6" /></>;
    case 'repair':
      return <>{wash('M14.4 6.6a3.6 3.6 0 0 0-4.8 4.8l-4.6 4.6a1.5 1.5 0 0 0 2.1 2.1l4.6-4.6a3.6 3.6 0 0 0 4.8-4.8l-2 2-1.9-1.9 2-2Z')}<path d="M14.4 6.6a3.6 3.6 0 0 0-4.8 4.8l-4.6 4.6a1.5 1.5 0 0 0 2.1 2.1l4.6-4.6a3.6 3.6 0 0 0 4.8-4.8l-2 2-1.9-1.9 2-2Z" /><path d="M17.8 16.4c.8.8.6 2-.4 2.4" /></>;
    case 'bills':
      return <>{wash('M6.2 3.8h11.6v16.2l-2.2-1.3-2.2 1.3-2.2-1.3-2.2 1.3-2.8-1.6V3.8Z')}<path d="M6.2 3.8h11.6v16.2l-2.2-1.3-2.2 1.3-2.2-1.3-2.2 1.3-2.8-1.6V3.8Z" /><path d="M9.2 8.4h5.6M9.2 11.6h5.6M9.2 14.8h3.4" /></>;
    case 'medicine':
      return <>{wash('M7 7.4h10v12.2H7z')}<rect x="7" y="7.4" width="10" height="12.2" rx="2.4" /><path d="M9.2 4.6h5.6v2.8H9.2z" /><path d="M12 11.2v4.4M9.8 13.4h4.4" /></>;
    case 'elder':
      return <><circle cx="9.2" cy="8.2" r="2.4" fill="currentColor" fillOpacity=".46" /><circle cx="15.4" cy="9" r="2" fill="currentColor" fillOpacity=".46" /><path d="M5 18.6a4.2 4.2 0 0 1 8.4 0M13.4 18.6a3.4 3.4 0 0 1 6-1.4" /><path d="M7.2 6.2c.4-1.2 1.6-1.6 2.4-.8" /></>;
    case 'pregnancy':
      return <><circle cx="12" cy="7.2" r="2.4" fill="currentColor" fillOpacity=".46" /><path d="M8.2 18.8c.4-4.2 2-6.2 3.8-6.2s3.4 2 3.8 6.2" /><path d="M12 12.8c2.4.2 3.8 1.8 3.6 4" /><path d="M12 15.2c-.6-1-2-.8-2 .4 0 1 2 2 2 2s2-1 2-2c0-1.2-1.4-1.4-2-.4Z" fill="currentColor" stroke="none" /></>;
    case 'woman':
      return <><circle cx="12" cy="8.4" r="3.4" fill="currentColor" fillOpacity=".46" /><path d="M7.2 19.2c.6-3.6 2.4-5.4 4.8-5.4s4.2 1.8 4.8 5.4" /><path d="M12 13.6c-.6-1-2-.8-2 .4 0 1 2 2 2 2s2-1 2-2c0-1.2-1.4-1.4-2-.4Z" fill="currentColor" stroke="none" /></>;
    case 'nutrition':
      return <>{wash('M12 19.2c-4.2-1.2-6.4-4.2-6.4-7.6 2.6.2 4.6 1.4 6.4 3.6 1.8-2.2 3.8-3.4 6.4-3.6 0 3.4-2.2 6.4-6.4 7.6Z')}<path d="M12 19.2c-4.2-1.2-6.4-4.2-6.4-7.6 2.6.2 4.6 1.4 6.4 3.6 1.8-2.2 3.8-3.4 6.4-3.6 0 3.4-2.2 6.4-6.4 7.6Z" /><path d="M12 11.4V6.2M12 6.2c1.6.2 2.6 1.4 2.4 2.8" /></>;
    case 'fitness':
      return <><path d="M6.4 9.2v5.6M17.6 9.2v5.6M4.2 10.6v2.8M19.8 10.6v2.8M6.4 12h11.2" /><path d="M12 6.2c-.6-1-2-.8-2 .4 0 1 2 2 2 2s2-1 2-2c0-1.2-1.4-1.4-2-.4Z" fill="currentColor" stroke="none" /></>;
    case 'mind':
      return <>{wash('M12 18.6c-4.2-1.8-6.6-5-6.6-8.6A4.2 4.2 0 0 1 9.6 5.8c1.2 0 2.2.7 2.4 1.8.2-1.1 1.2-1.8 2.4-1.8A4.2 4.2 0 0 1 18.6 10c0 3.6-2.4 6.8-6.6 8.6Z')}<path d="M12 18.6c-4.2-1.8-6.6-5-6.6-8.6A4.2 4.2 0 0 1 9.6 5.8c1.2 0 2.2.7 2.4 1.8.2-1.1 1.2-1.8 2.4-1.8A4.2 4.2 0 0 1 18.6 10c0 3.6-2.4 6.8-6.6 8.6Z" /><path d="M12 8.2v8.2" /></>;
    case 'calendar':
      return <>{wash('M4.2 6.4h15.6v13H4.2z')}<rect x="4.2" y="6.4" width="15.6" height="13" rx="2.6" /><path d="M4.2 10.2h15.6M8.2 4.4v3.2M15.8 4.4v3.2M8 13.4h2.2M13.8 13.4H16M8 16.4h2.2" /></>;
    case 'gift':
      return <>{wash('M5 10h14v9.2H5z')}<rect x="5" y="10" width="14" height="9.2" rx="2" /><path d="M4 10h16v2.8H4zM12 10v9.2" /><path d="M12 10c-1.4 0-3.2-.8-3.2-2.3S10.4 5.6 12 7.6c1.6-2 3.2-1.6 3.2-.1S13.4 10 12 10Z" /></>;
    case 'bride':
      return <><circle cx="12" cy="13.2" r="5.2" fill="currentColor" fillOpacity=".4" /><path d="M8.2 8.2 12 4.8l3.8 3.4" /><path d="M12 10.6c-.7-1.2-2.5-1-2.5.5 0 1.3 2.5 2.7 2.5 2.7s2.5-1.4 2.5-2.7c0-1.5-1.8-1.7-2.5-.5Z" fill="currentColor" stroke="none" /><path d="M17.8 6.4v2.2M16.7 7.5h2.2" /></>;
    case 'divorce':
      return <>{wash('M5 5.2h14v14.2H5z')}<path d="M5 5.2h14v14.2H5z" /><path d="M12 5.2v14.2" /><path d="M8.2 10.2h1.8M14 13.6h1.8" /><path d="M8.4 15.6c.8-.8 1.8-.8 2.4 0" /></>;
    case 'marriage':
      return <><path d="M8.2 13.4a3.4 3.4 0 1 1 0-4.6" /><path d="M15.8 8.8a3.4 3.4 0 1 1 0 4.6" /><path d="M12 16.8c-.7-1.2-2.5-1-2.5.5 0 1.3 2.5 2.7 2.5 2.7s2.5-1.4 2.5-2.7c0-1.5-1.8-1.7-2.5-.5Z" fill="currentColor" stroke="none" /></>;
    case 'homeFood':
      return <>{wash('M4.4 11.4 12 5.2l7.6 6.2V19.4H4.4v-8Z')}<path d="M4.4 11.4 12 5.2l7.6 6.2" /><path d="M8.2 19.4v-4.2h7.6v4.2" /><path d="M9.4 13.4h5.2" /><path d="M12 9.2c-.5-1-1.8-.8-1.8.4 0 .9 1.8 1.9 1.8 1.9s1.8-1 1.8-1.9c0-1.2-1.3-1.4-1.8-.4Z" fill="currentColor" stroke="none" /></>;
    case 'craft':
      return <><circle cx="12" cy="12.4" r="6.4" fill="currentColor" fillOpacity=".4" /><path d="M7.6 9.4c3.2 0 6 2.2 8.2 5.4M9.2 16.2c1.4-3.2 3.6-5.8 6.8-7.2" /><path d="M16.2 6.2 18.4 4" /><circle cx="18.6" cy="3.8" r="1" fill="currentColor" stroke="none" /></>;
    case 'orders':
      return <>{wash('M5.2 7.2h13.6v11.2H5.2z')}<rect x="5.2" y="7.2" width="13.6" height="11.2" rx="2.2" /><path d="M8.4 7.2V5.8A3.6 3.6 0 0 1 15.6 5.8v1.4" /><path d="M8.6 12.2h6.8M8.6 15h4.4" /></>;
    case 'profit':
      return <>{wash('M4.6 16.8 9 12.2l3 2.4 6.4-7')}<path d="M4.6 16.8 9 12.2l3 2.4 6.4-7" /><path d="M15.2 7.6h3.2v3.2" /><circle cx="7.2" cy="7.2" r="2" fill="currentColor" fillOpacity=".55" /></>;
    case 'charity':
      return <>{wash('M7.2 11.2h9.6v7.2H7.2z')}<path d="M7.2 11.2h9.6v7.2H7.2z" /><path d="M12 11.2V8.4" /><path d="M9.2 8.4h5.6" /><path d="M12 6.2c-.6-1-2-.8-2 .4 0 1 2 2 2 2s2-1 2-2c0-1.2-1.4-1.4-2-.4Z" fill="currentColor" stroke="none" /></>;
    case 'worship':
      return <><path d="M15.2 5.2A7 7 0 1 0 18.8 15a5.8 5.8 0 0 1-3.6-9.8Z" fill="currentColor" fillOpacity=".46" /><path d="M15.2 5.2A7 7 0 1 0 18.8 15a5.8 5.8 0 0 1-3.6-9.8Z" /><path d="M17.4 6.2v2.2M16.3 7.3h2.2" /></>;
    case 'quran':
      return <>{wash('M5.2 5.4A2.4 2.4 0 0 1 7.6 3.2H19v16.4H7.6A2.4 2.4 0 0 0 5.2 22V5.4Z')}<path d="M5.2 5.4A2.4 2.4 0 0 1 7.6 3.2H19v16.4H7.6A2.4 2.4 0 0 0 5.2 22V5.4Z" /><path d="M5.2 18.2A2.4 2.4 0 0 1 7.6 16H19" /><path d="M9.2 8h6.2M9.2 11h4.4" /></>;
    case 'learning':
      return <>{wash('M4.6 7.2h14.8v10.2H4.6z')}<path d="M4.6 7.2h14.8v10.2H4.6z" /><path d="M8 7.2V5.4h8v1.8" /><path d="M8.2 11.2h7.6M8.2 14h5" /><path d="M17.6 5.2c1 .8.8 2-.2 2.4" /></>;
    case 'earlyLearn':
      return <><circle cx="8.4" cy="9" r="2.6" fill="currentColor" fillOpacity=".46" /><path d="M4.8 18.4a3.8 3.8 0 0 1 7.2 0" /><path d="M14.2 8.2h5.2v7.4h-5.2z" fill="currentColor" fillOpacity=".4" /><path d="M15.4 11h2.8M15.4 13.4h2" /></>;
    case 'reading':
      return <>{wash('M4.4 6.2A2.4 2.4 0 0 1 6.8 4H12v15.2H6.8A2.4 2.4 0 0 0 4.4 21.4V6.2ZM19.6 6.2A2.4 2.4 0 0 0 17.2 4H12v15.2h5.2a2.4 2.4 0 0 1 2.4 2.2V6.2Z')}<path d="M4.4 6.2A2.4 2.4 0 0 1 6.8 4H12v15.2H6.8A2.4 2.4 0 0 0 4.4 21.4V6.2ZM19.6 6.2A2.4 2.4 0 0 0 17.2 4H12v15.2h5.2a2.4 2.4 0 0 1 2.4 2.2V6.2Z" /></>;
    case 'car':
      return <>{wash('M5 13.2 6.4 9A1.8 1.8 0 0 1 8.1 7.8h7.8A1.8 1.8 0 0 1 17.6 9L19 13.2v4.4h-2V16H7v1.6H5v-4.4Z')}<path d="M5 13.2 6.4 9A1.8 1.8 0 0 1 8.1 7.8h7.8A1.8 1.8 0 0 1 17.6 9L19 13.2v4.4h-2V16H7v1.6H5v-4.4Z" /><circle cx="8" cy="13.4" r=".8" fill="currentColor" stroke="none" /><circle cx="16" cy="13.4" r=".8" fill="currentColor" stroke="none" /></>;
    case 'docs':
      return <>{wash('M6.2 3.8h7.4l4.2 4.2V20a1 1 0 0 1-1 1H6.2a1 1 0 0 1-1-1V4.8a1 1 0 0 1 1-1Z')}<path d="M6.2 3.8h7.4l4.2 4.2V20a1 1 0 0 1-1 1H6.2a1 1 0 0 1-1-1V4.8a1 1 0 0 1 1-1Z" /><path d="M13.6 3.8v4.2h4.2M8.6 12.2h6.4M8.6 15.4h4.4" /></>;
    case 'clinic':
      return <>{wash('M5 8.2h14v11.2H5z')}<path d="M5 8.2h14v11.2H5z" /><path d="M9 8.2V5.6h6v2.6" /><path d="M12 11.4v4.4M9.8 13.6h4.4" /></>;
    case 'beauty':
      return <><circle cx="12" cy="9.2" r="4.6" fill="currentColor" fillOpacity=".42" /><path d="M12 13.8v6.2M9.6 17.4h4.8" /><path d="M15.8 6.4c1 .8.8 2-.2 2.4" /><circle cx="10.2" cy="8.4" r=".6" fill="currentColor" stroke="none" /></>;
    case 'pets':
      return <><circle cx="8" cy="9.2" r="1.5" fill="currentColor" fillOpacity=".3" /><circle cx="12" cy="7.6" r="1.5" fill="currentColor" fillOpacity=".3" /><circle cx="16" cy="9.2" r="1.5" fill="currentColor" fillOpacity=".3" /><path d="M8.2 15.6c0-2.4 1.6-4 3.8-4s3.8 1.6 3.8 4-1.6 3.4-3.8 3.4-3.8-1-3.8-3.4Z" fill="currentColor" fillOpacity=".42" /><path d="M8.2 15.6c0-2.4 1.6-4 3.8-4s3.8 1.6 3.8 4-1.6 3.4-3.8 3.4-3.8-1-3.8-3.4Z" /></>;
    case 'leaf':
      return <>{wash('M5.2 18.6C5.2 10.6 11.2 5.4 19 5c-.4 7.6-5.6 13.2-13.8 13.6Z')}<path d="M5.2 18.6C5.2 10.6 11.2 5.4 19 5c-.4 7.6-5.6 13.2-13.8 13.6Z" /><path d="M5.2 18.6c3.8-3.8 7.6-7 11.4-9.6" /></>;
    case 'travel':
      return <>{wash('M6.2 8h11.6v11.2H6.2z')}<rect x="6.2" y="8" width="11.6" height="11.2" rx="2.4" /><path d="M9.2 8V6.2A1.6 1.6 0 0 1 10.8 4.6h2.4A1.6 1.6 0 0 1 14.8 6.2V8" /><path d="M10.2 12v4.2M13.8 12v4.2" /><path d="M17.8 6.2c1 .8.8 2-.2 2.4" /></>;
    case 'family':
      return art('parenting', filled);
    case 'health':
      return art('childHealth', filled);
    case 'business':
      return art('orders', filled);
    case 'spiritual':
      return art('worship', filled);
    case 'book':
      return art('reading', filled);
    case 'prep':
      return <>{wash('M6.2 8.2h11.6v10.4H6.2z')}<rect x="6.2" y="8.2" width="11.6" height="10.4" rx="3" /><path d="M9.2 8.2V6.6a2.8 2.8 0 0 1 5.6 0v1.6" /><path d="M12 12.2c-.6-1-2-.8-2 .4 0 1 2 2 2 2s2-1 2-2c0-1.2-1.4-1.4-2-.4Z" fill="currentColor" stroke="none" /></>;
    case 'secondary':
      return art('reading', filled);
    case 'college':
      return <><path d="M3.8 10.2 12 6.2l8.2 4-8.2 4-8.2-4Z" fill="currentColor" fillOpacity=".46" /><path d="M3.8 10.2 12 6.2l8.2 4-8.2 4-8.2-4Z" /><path d="M7.2 12.2v3.4c0 1.4 2.2 2.6 4.8 2.6s4.8-1.2 4.8-2.6v-3.4" /><path d="M18.4 11.2v4.2" /></>;
    default:
      return <><circle cx="12" cy="12" r="7.2" fill="currentColor" fillOpacity=".4" /><path d="M12 8.4v7.2M8.4 12h7.2" /></>;
  }
}

export function SebIcon({ name, size = 22, className, filled }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className ? `seb-svg ${className}` : 'seb-svg'}
      {...stroke}
    >
      {art(name, filled)}
    </svg>
  );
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
    1: 'meal', 2: 'recipe', 3: 'pantry', 4: 'hospitality', 5: 'shopping',
    6: 'prices', 7: 'wallet', 8: 'savings', 9: 'baby', 10: 'childHealth',
    11: 'school', 12: 'kidsMoney', 13: 'tutoring', 14: 'parenting', 15: 'screens',
    16: 'play', 17: 'chores', 18: 'homeClean', 19: 'laundry', 20: 'closet',
    21: 'repair', 22: 'bills', 23: 'medicine', 24: 'elder', 25: 'pregnancy',
    26: 'woman', 27: 'nutrition', 28: 'fitness', 29: 'mind', 30: 'calendar',
    31: 'gift', 32: 'bride', 33: 'divorce', 34: 'marriage', 35: 'homeFood',
    36: 'craft', 37: 'orders', 38: 'profit', 39: 'charity', 40: 'worship',
    41: 'quran', 42: 'learning', 43: 'earlyLearn', 44: 'reading', 45: 'car',
    46: 'docs', 47: 'clinic', 48: 'beauty', 49: 'pets', 50: 'travel',
  };
  if (byN[n]) return byN[n];
  if (/جمال|بشرة/.test(title)) return 'beauty';
  if (/نبات|حيوان/.test(title)) return 'pets';
  return 'sparkle';
}
