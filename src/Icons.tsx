import React from 'react';

// Minimal line icons (24x24 viewBox, stroke-based) for motion graphics.
type P = {size?: number; color?: string; stroke?: number};
const Base: React.FC<P & {children: React.ReactNode}> = ({size = 48, color = '#fff', stroke = 2, children}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

export const Calendar: React.FC<P> = (p) => (
  <Base {...p}>
    <rect x="3" y="5" width="18" height="16" rx="3" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </Base>
);
export const Code: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
  </Base>
);
export const Pen: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3" />
  </Base>
);
export const Film: React.FC<P> = (p) => (
  <Base {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" />
  </Base>
);
export const Mic: React.FC<P> = (p) => (
  <Base {...p}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0014 0M12 18v3" />
  </Base>
);
export const Camera: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
    <circle cx="12" cy="13" r="3.5" />
  </Base>
);
export const Chart: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6" />
  </Base>
);
export const Palette: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M12 3a9 9 0 100 18c1.5 0 2-1 2-2s-1-1.5-1-2.5S14 15 15 15h2a4 4 0 004-4c0-4.5-4-8-9-8z" />
    <circle cx="7.5" cy="11" r="1" />
    <circle cx="10" cy="7" r="1" />
    <circle cx="15" cy="7.5" r="1" />
  </Base>
);
export const Megaphone: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M3 10v4h4l8 5V5L7 10H3zM18 9a4 4 0 010 6" />
  </Base>
);
export const Globe: React.FC<P> = (p) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
  </Base>
);
export const Cart: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M3 4h2l2.5 11h10L20 7H6.5" />
    <circle cx="9" cy="19" r="1.5" />
    <circle cx="17" cy="19" r="1.5" />
  </Base>
);
export const Layers: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5" />
  </Base>
);
export const Bulb: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z" />
  </Base>
);
export const Sparkle: React.FC<P> = (p) => (
  <Base {...p}>
    <path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
  </Base>
);

export const SKILL_ICONS = [Code, Pen, Film, Mic, Camera, Chart, Palette, Megaphone, Globe, Cart, Layers, Sparkle];
