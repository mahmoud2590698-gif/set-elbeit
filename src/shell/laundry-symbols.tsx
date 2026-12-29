import React from 'react';

const stroke = { fill: 'none', stroke: '#3b2a32', strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export function LaundrySymbol({ code }: { code: string }) {
  const wash = code[0] === 'W';
  const bleach = code[0] === 'B';
  const dry = code[0] === 'D';
  const iron = code[0] === 'I';
  const pro = code[0] === 'P';
  const banned = /X$/.test(code) || code === 'WX' || code === 'BX' || code === 'DX' || code === 'IX' || code === 'PX';
  return (
    <svg className="seb-laundry-symbol" viewBox="0 0 48 48" width="36" height="36" aria-hidden="true">
      {wash && <path d="M8 16h32l-3 22c-6 5-20 5-26 0z" {...stroke} />}
      {wash && <path d="M12 22c8 5 16 5 24 0" {...stroke} />}
      {wash && code !== 'WH' && code !== 'WX' && <text x="24" y="34" textAnchor="middle" fontSize="11" fill="#3b2a32">{code.slice(1)}</text>}
      {code === 'WH' && <path d="M18 30c4-5 8-5 12 0" {...stroke} />}
      {bleach && <path d="M24 8 40 38H8z" {...stroke} />}
      {dry && <rect x="10" y="10" width="28" height="28" {...stroke} />}
      {dry && code !== 'DX' && <circle cx="24" cy="24" r="8" {...stroke} />}
      {code === 'DL' && <circle cx="24" cy="24" r="3" fill="#3b2a32" />}
      {iron && <path d="M10 32h28l-4-14c-6-6-14-6-20 0z" {...stroke} />}
      {iron && code === 'I110' && <circle cx="20" cy="26" r="1.6" fill="#3b2a32" />}
      {iron && code === 'I150' && <><circle cx="18" cy="26" r="1.6" fill="#3b2a32" /><circle cx="24" cy="26" r="1.6" fill="#3b2a32" /></>}
      {iron && code === 'I200' && <><circle cx="16" cy="26" r="1.6" fill="#3b2a32" /><circle cx="24" cy="26" r="1.6" fill="#3b2a32" /><circle cx="32" cy="26" r="1.6" fill="#3b2a32" /></>}
      {pro && <circle cx="24" cy="24" r="14" {...stroke} />}
      {banned && <><path d="M12 12 36 36" {...stroke} /><path d="M36 12 12 36" {...stroke} /></>}
    </svg>
  );
}
