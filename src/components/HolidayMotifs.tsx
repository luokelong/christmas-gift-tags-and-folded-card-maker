import React from 'react';
import type { ThemeId } from '../types/print';

export type HolidayMotifSlot = 0 | 1 | 2 | 3;

interface MotifProps {
  themeId: ThemeId;
  slot: HolidayMotifSlot;
  cx: number;
  cy: number;
  size: number;
}

/**
 * Pure inline-SVG vector holiday motifs rendered in a normalized -32..+32 coordinate space
 * and scaled cleanly around (cx, cy). Strictly uses flat fills and clean strokes only
 * (zero filters, gradients, Tailwind classes, or foreignObject) for 100% svg2pdf.js fidelity.
 */
export function HolidayMotif({ themeId, slot, cx, cy, size }: MotifProps) {
  const scale = size / 64;
  const transform = `translate(${cx} ${cy}) scale(${scale.toFixed(4)})`;

  if (themeId === 'ink-saver') {
    return (
      <g transform={transform}>
        {slot === 0 ? <NordicPineTree /> : null}
        {slot === 1 ? <NordicSnowflake /> : null}
        {slot === 2 ? <NordicStarOrnament /> : null}
        {slot === 3 ? <NordicHollySprig /> : null}
      </g>
    );
  }

  if (themeId === 'classic-holiday') {
    return (
      <g transform={transform}>
        {slot === 0 ? <ClassicWreath /> : null}
        {slot === 1 ? <ClassicPineTree /> : null}
        {slot === 2 ? <ClassicHollyCluster /> : null}
        {slot === 3 ? <ClassicHeritageStar /> : null}
      </g>
    );
  }

  if (themeId === 'cozy-gingerbread') {
    return (
      <g transform={transform}>
        {slot === 0 ? <GingerbreadPerson /> : null}
        {slot === 1 ? <GingerbreadCandyCane /> : null}
        {slot === 2 ? <GingerbreadCottage /> : null}
        {slot === 3 ? <GingerbreadCookieStar /> : null}
      </g>
    );
  }

  return (
    <g transform={transform}>
      {slot === 0 ? <WinterSnowman /> : null}
      {slot === 1 ? <WinterMitten /> : null}
      {slot === 2 ? <WinterSleighBells /> : null}
      {slot === 3 ? <WinterIceCrystal /> : null}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  1. INK SAVER — Scandinavian B&W Pine & Snowflake Line Art                 */
/* -------------------------------------------------------------------------- */

function NordicPineTree() {
  return (
    <g stroke="#111111" strokeLinecap="round" strokeLinejoin="round">
      {/* Top 4-point Scandinavian star */}
      <line x1={0} y1={-28} x2={0} y2={-20} strokeWidth={1.3} />
      <line x1={-4} y1={-24} x2={4} y2={-24} strokeWidth={1.3} />
      {/* Three crisp geometric tiers */}
      <polygon points="0,-18 -11,-4 11,-4" fill="#FFFFFF" strokeWidth={1.45} />
      <polygon points="0,-8 -16,8 16,8" fill="#FFFFFF" strokeWidth={1.45} />
      <polygon points="0,2 -21,20 21,20" fill="#FFFFFF" strokeWidth={1.45} />
      {/* Center spine and minimal Nordic stitch marks */}
      <line x1={0} y1={-15} x2={0} y2={20} strokeWidth={0.95} strokeDasharray="2.5 2.5" />
      <circle cx={-6} cy={4} r={1.3} fill="#111111" stroke="none" />
      <circle cx={6} cy={4} r={1.3} fill="#111111" stroke="none" />
      <circle cx={-9} cy={15} r={1.4} fill="#111111" stroke="none" />
      <circle cx={9} cy={15} r={1.4} fill="#111111" stroke="none" />
      {/* Trunk and ground rule */}
      <rect x={-3.5} y={20} width={7} height={7} fill="#111111" stroke="none" />
      <line x1={-14} y1={27.5} x2={14} y2={27.5} strokeWidth={1.1} />
    </g>
  );
}

function NordicSnowflake() {
  const angles = [0, 60, 120, 180, 240, 300];
  return (
    <g stroke="#111111" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {angles.map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <line x1={0} y1={0} x2={0} y2={-24} strokeWidth={1.5} />
          <polyline points="-5,-13 0,-9 5,-13" strokeWidth={1.2} />
          <polyline points="-4,-20 0,-16 4,-20" strokeWidth={1.2} />
          <circle cx={0} cy={-25.5} r={1.5} fill="#111111" stroke="none" />
        </g>
      ))}
      <polygon points="0,-6 5.2,0 0,6 -5.2,0" fill="#FFFFFF" stroke="#111111" strokeWidth={1.3} />
      <circle cx={0} cy={0} r={1.8} fill="#111111" stroke="none" />
    </g>
  );
}

function NordicStarOrnament() {
  return (
    <g stroke="#111111" strokeLinecap="round" strokeLinejoin="round">
      {/* Hanging string & cap */}
      <line x1={0} y1={-28} x2={0} y2={-20} strokeWidth={1.1} />
      <circle cx={0} cy={-18} r={2.4} fill="#FFFFFF" strokeWidth={1.25} />
      {/* Outer ornament ring */}
      <circle cx={0} cy={4} r={20} fill="#FFFFFF" strokeWidth={1.45} />
      <circle cx={0} cy={4} r={16.5} fill="none" stroke="#555555" strokeWidth={0.7} strokeDasharray="2 2.2" />
      {/* 8-point Scandinavian star */}
      <polygon
        points="0,-9 3,1 13,4 3,7 0,17 -3,7 -13,4 -3,1"
        fill="#111111"
        stroke="none"
      />
      <polygon
        points="0,-5 1.8,2.2 9,4 1.8,5.8 0,13 -1.8,5.8 -9,4 -1.8,2.2"
        fill="#FFFFFF"
        stroke="none"
      />
      <circle cx={0} cy={4} r={1.8} fill="#111111" stroke="none" />
    </g>
  );
}

function NordicHollySprig() {
  return (
    <g stroke="#111111" strokeLinecap="round" strokeLinejoin="round">
      {/* Left holly leaf */}
      <path
        d="M -2,4 C -10,-4 -19,-10 -24,-6 C -21,-1 -24,4 -21,9 C -16,9 -12,13 -6,12 Z"
        fill="#FFFFFF"
        strokeWidth={1.4}
      />
      <line x1={-4} y1={4} x2={-20} y2={-2} strokeWidth={0.9} />
      {/* Right holly leaf */}
      <path
        d="M 2,4 C 10,-4 19,-10 24,-6 C 21,-1 24,4 21,9 C 16,9 12,13 6,12 Z"
        fill="#FFFFFF"
        strokeWidth={1.4}
      />
      <line x1={4} y1={4} x2={20} y2={-2} strokeWidth={0.9} />
      {/* Upper minimal pine sprig */}
      <line x1={0} y1={2} x2={0} y2={-21} strokeWidth={1.2} />
      <polyline points="-7,-11 0,-17 7,-11" fill="none" strokeWidth={1.15} />
      <polyline points="-9,-4 0,-11 9,-4" fill="none" strokeWidth={1.15} />
      {/* Three ink berries */}
      <circle cx={0} cy={7} r={3.6} fill="#111111" stroke="#FFFFFF" strokeWidth={1} />
      <circle cx={-4.5} cy={12} r={3.4} fill="#111111" stroke="#FFFFFF" strokeWidth={1} />
      <circle cx={4.5} cy={12} r={3.4} fill="#111111" stroke="#FFFFFF" strokeWidth={1} />
      {/* Subtle bottom stem */}
      <line x1={0} y1={16} x2={0} y2={24} strokeWidth={1.1} />
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. CLASSIC HOLIDAY — Forest Green, Cranberry Red & Antique Gold           */
/* -------------------------------------------------------------------------- */

function ClassicWreath() {
  const leafAngles = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
  return (
    <g>
      <circle cx={0} cy={0} r={19.5} fill="none" stroke="#1B4332" strokeWidth={4.2} />
      <circle cx={0} cy={0} r={19.5} fill="none" stroke="#B08D4C" strokeWidth={0.75} strokeDasharray="3 3" />
      {leafAngles.map((deg) => (
        <g key={deg} transform={`rotate(${deg}) translate(0 -20)`}>
          <ellipse cx={-3} cy={0} rx={4.2} ry={2.1} transform="rotate(-24)" fill="#1B4332" />
          <ellipse cx={3} cy={0} rx={4.2} ry={2.1} transform="rotate(24)" fill="#2D6A4F" />
        </g>
      ))}
      {/* Berry accents around wreath */}
      {[45, 135, 225, 315].map((deg) => (
        <g key={`b-${deg}`} transform={`rotate(${deg}) translate(0 -19.5)`}>
          <circle cx={0} cy={0} r={2.3} fill="#8C1D2C" />
        </g>
      ))}
      {/* Classic cranberry ribbon bow at top */}
      <path d="M 0,-19 C -7,-27 -13,-23 -11,-17 C -9,-13 -3,-16 0,-19 Z" fill="#8C1D2C" />
      <path d="M 0,-19 C 7,-27 13,-23 11,-17 C 9,-13 3,-16 0,-19 Z" fill="#8C1D2C" />
      <polyline points="-3,-18 -6,-9" stroke="#8C1D2C" strokeWidth={2.2} strokeLinecap="round" />
      <polyline points="3,-18 6,-9" stroke="#8C1D2C" strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={0} cy={-18.5} r={2.6} fill="#B08D4C" />
    </g>
  );
}

function ClassicPineTree() {
  return (
    <g>
      {/* Antique gold topper star */}
      <polygon
        points="0,-28 2.2,-22.2 8,-22.2 3.3,-18.8 5,-13.2 0,-16.6 -5,-13.2 -3.3,-18.8 -8,-22.2 -2.2,-22.2"
        fill="#B08D4C"
      />
      {/* Layered forest evergreen tiers */}
      <polygon points="0,-16 -12,-3 12,-3" fill="#2D6A4F" />
      <polygon points="0,-7 -17,8 17,8" fill="#1B4332" />
      <polygon points="0,3 -22,20 22,20" fill="#1B4332" />
      {/* Subtle gold garland arcs */}
      <path d="M -9,-5 Q 0,-1 9,-5" fill="none" stroke="#B08D4C" strokeWidth={1.1} />
      <path d="M -14,5 Q 0,10 14,5" fill="none" stroke="#B08D4C" strokeWidth={1.1} />
      <path d="M -18,16 Q 0,21 18,16" fill="none" stroke="#B08D4C" strokeWidth={1.1} />
      {/* Cranberry ornaments */}
      <circle cx={-5} cy={-5} r={2} fill="#8C1D2C" />
      <circle cx={6} cy={4} r={2.2} fill="#8C1D2C" />
      <circle cx={-8} cy={14} r={2.3} fill="#8C1D2C" />
      <circle cx={9} cy={15} r={2.1} fill="#8C1D2C" />
      <circle cx={0} cy={11} r={1.8} fill="#B08D4C" />
      {/* Trunk */}
      <rect x={-3.5} y={20} width={7} height={7} fill="#6E473B" />
    </g>
  );
}

function ClassicHollyCluster() {
  return (
    <g>
      {/* Left scalloped holly leaf */}
      <path
        d="M -2,2 C -9,-8 -20,-14 -25,-8 C -21,-2 -25,5 -20,10 C -14,9 -10,14 -3,11 Z"
        fill="#1B4332"
      />
      <line x1={-4} y1={3} x2={-21} y2={-4} stroke="#B08D4C" strokeWidth={1} strokeLinecap="round" />
      {/* Right scalloped holly leaf */}
      <path
        d="M 2,2 C 9,-8 20,-14 25,-8 C 21,-2 25,5 20,10 C 14,9 10,14 3,11 Z"
        fill="#2D6A4F"
      />
      <line x1={4} y1={3} x2={21} y2={-4} stroke="#B08D4C" strokeWidth={1} strokeLinecap="round" />
      {/* Bottom leaf */}
      <path
        d="M 0,8 C -8,14 -8,23 0,26 C 8,23 8,14 0,8 Z"
        fill="#1B4332"
      />
      <line x1={0} y1={11} x2={0} y2={23} stroke="#B08D4C" strokeWidth={0.95} strokeLinecap="round" />
      {/* Three cranberry berries with tiny cream highlight */}
      <circle cx={0} cy={3} r={4.3} fill="#8C1D2C" />
      <circle cx={-4.8} cy={8.5} r={4.1} fill="#8C1D2C" />
      <circle cx={4.8} cy={8.5} r={4.1} fill="#8C1D2C" />
      <circle cx={-1.2} cy={1.8} r={1} fill="#FFFFFF" />
      <circle cx={-6} cy={7.2} r={0.95} fill="#FFFFFF" />
      <circle cx={3.6} cy={7.2} r={0.95} fill="#FFFFFF" />
    </g>
  );
}

function ClassicHeritageStar() {
  return (
    <g>
      {/* Outer hairline diamond aura */}
      <circle cx={0} cy={0} r={22} fill="none" stroke="#B08D4C" strokeWidth={0.85} strokeDasharray="2 3" />
      {/* Diagonal minor rays */}
      <polygon
        points="0,-16 4,-4 16,0 4,4 0,16 -4,4 -16,0 -4,-4"
        transform="rotate(45)"
        fill="#1B4332"
      />
      {/* Primary 4-point antique gold star */}
      <polygon
        points="0,-25 4.2,-4.2 25,0 4.2,4.2 0,25 -4.2,4.2 -25,0 -4.2,-4.2"
        fill="#B08D4C"
      />
      {/* Center cranberry jewel */}
      <polygon points="0,-6 6,0 0,6 -6,0" fill="#8C1D2C" />
      <circle cx={0} cy={0} r={2} fill="#FFFFFF" />
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. COZY GINGERBREAD — Warm Brown, Cinnamon & Cream Holiday Icons          */
/* -------------------------------------------------------------------------- */

function GingerbreadPerson() {
  return (
    <g>
      {/* Head */}
      <circle cx={0} cy={-16} r={9.5} fill="#8B542F" />
      {/* Arms */}
      <rect x={-21} y={-6} width={42} height={8.5} rx={4.2} fill="#8B542F" />
      {/* Torso */}
      <rect x={-9.5} y={-6} width={19} height={21} rx={6} fill="#8B542F" />
      {/* Legs */}
      <rect x={-10.5} y={9} width={8.2} height={17} rx={4} transform="rotate(8 -6 14)" fill="#8B542F" />
      <rect x={2.3} y={9} width={8.2} height={17} rx={4} transform="rotate(-8 6 14)" fill="#8B542F" />
      {/* Cream icing face & smile */}
      <circle cx={-3.2} cy={-17.5} r={1.4} fill="#FCF7EF" />
      <circle cx={3.2} cy={-17.5} r={1.4} fill="#FCF7EF" />
      <path d="M -3.8,-13.2 Q 0,-10 3.8,-13.2" fill="none" stroke="#FCF7EF" strokeWidth={1.4} strokeLinecap="round" />
      {/* Berry bow tie */}
      <polygon points="0,-6 -5.5,-9 -5.5,-3" fill="#A63A3A" />
      <polygon points="0,-6 5.5,-9 5.5,-3" fill="#A63A3A" />
      <circle cx={0} cy={-6} r={1.5} fill="#FCF7EF" />
      {/* Gumdrop buttons */}
      <circle cx={0} cy={1.5} r={2.1} fill="#4F6D4E" />
      <circle cx={0} cy={7.5} r={2.1} fill="#A63A3A" />
      {/* Cream icing cuffs on wrists & ankles */}
      <line x1={-16} y1={-4.8} x2={-16} y2={1.2} stroke="#FCF7EF" strokeWidth={1.6} strokeLinecap="round" />
      <line x1={16} y1={-4.8} x2={16} y2={1.2} stroke="#FCF7EF" strokeWidth={1.6} strokeLinecap="round" />
      <line x1={-10.5} y1={21} x2={-4.5} y2={21} stroke="#FCF7EF" strokeWidth={1.6} strokeLinecap="round" />
      <line x1={4.5} y1={21} x2={10.5} y2={21} stroke="#FCF7EF" strokeWidth={1.6} strokeLinecap="round" />
    </g>
  );
}

function GingerbreadCandyCane() {
  return (
    <g transform="rotate(-12)">
      {/* Base cream cane stroke */}
      <path
        d="M -10,-12 A 10,10 0 0 1 10,-12 L 10,23"
        fill="none"
        stroke="#8B542F"
        strokeWidth={10.5}
        strokeLinecap="round"
      />
      <path
        d="M -10,-12 A 10,10 0 0 1 10,-12 L 10,23"
        fill="none"
        stroke="#FCF7EF"
        strokeWidth={7.8}
        strokeLinecap="round"
      />
      {/* Peppermint berry stripes */}
      <path
        d="M -10,-12 A 10,10 0 0 1 10,-12 L 10,23"
        fill="none"
        stroke="#A63A3A"
        strokeWidth={7.8}
        strokeDasharray="4.5 6.5"
        strokeLinecap="butt"
      />
      {/* Cozy sage bow around the stem */}
      <path d="M 10,2 C 3,-4 -1,0 1,5 C 3,8 7,5 10,2 Z" fill="#4F6D4E" />
      <path d="M 10,2 C 17,-4 21,0 19,5 C 17,8 13,5 10,2 Z" fill="#4F6D4E" />
      <circle cx={10} cy={2} r={2.3} fill="#A63A3A" />
    </g>
  );
}

function GingerbreadCottage() {
  return (
    <g>
      {/* Chimney */}
      <rect x={10} y={-23} width={6} height={12} rx={1} fill="#A85D34" />
      {/* House base */}
      <rect x={-19} y={-4} width={38} height={27} rx={2} fill="#8B542F" />
      {/* Roof triangle */}
      <polygon points="0,-24 -24,-2 24,-2" fill="#A85D34" />
      {/* Cream icing roof trim */}
      <polyline
        points="-23,-2 0,-23 23,-2"
        fill="none"
        stroke="#FCF7EF"
        strokeWidth={3.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Door */}
      <path d="M -5,23 L -5,11 A 5,5 0 0 1 5,11 L 5,23 Z" fill="#FCF7EF" />
      <path d="M -3.5,23 L -3.5,11.5 A 3.5,3.5 0 0 1 3.5,11.5 L 3.5,23 Z" fill="#A63A3A" />
      {/* Side windows */}
      <rect x={-15} y={4} width={6.5} height={6.5} rx={1} fill="#FCF7EF" />
      <rect x={8.5} y={4} width={6.5} height={6.5} rx={1} fill="#FCF7EF" />
      {/* Gable peppermint button */}
      <circle cx={0} cy={-10} r={3.2} fill="#FCF7EF" />
      <circle cx={0} cy={-10} r={1.8} fill="#4F6D4E" />
      {/* Icing ground snow */}
      <line x1={-24} y1={24} x2={24} y2={24} stroke="#C89F7B" strokeWidth={1.6} strokeLinecap="round" />
    </g>
  );
}

function GingerbreadCookieStar() {
  return (
    <g>
      {/* Warm gingerbread 5-point cookie */}
      <polygon
        points="0,-25 6.8,-8.8 24.4,-7.8 10.8,3.4 15.2,20.4 0,10.8 -15.2,20.4 -10.8,3.4 -24.4,-7.8 -6.8,-8.8"
        fill="#8B542F"
        stroke="#7B4B2A"
        strokeWidth={1.2}
        strokeLinejoin="round"
      />
      {/* Cream icing stitched inner star */}
      <polygon
        points="0,-19.5 5.2,-6.8 18.8,-6 8.3,2.6 11.7,15.6 0,8.2 -11.7,15.6 -8.3,2.6 -18.8,-6 -5.2,-6.8"
        fill="none"
        stroke="#FCF7EF"
        strokeWidth={1.7}
        strokeDasharray="3.2 2.4"
        strokeLinejoin="round"
      />
      {/* Berry center & icing dots */}
      <circle cx={0} cy={-1} r={3.4} fill="#A63A3A" />
      <circle cx={0} cy={-1} r={1.3} fill="#FCF7EF" />
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. WINTER FROST — Deep Navy, Icy Blue & Silver-Gray Winter Icons          */
/* -------------------------------------------------------------------------- */

function WinterSnowman() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* Twig arms */}
      <line x1={-11} y1={-1} x2={-22} y2={-7} stroke="#1D3557" strokeWidth={1.35} />
      <line x1={-18} y1={-5} x2={-21} y2={-10} stroke="#1D3557" strokeWidth={1.1} />
      <line x1={11} y1={-1} x2={22} y2={-7} stroke="#1D3557" strokeWidth={1.35} />
      <line x1={18} y1={-5} x2={21} y2={-10} stroke="#1D3557" strokeWidth={1.1} />
      {/* Lower body & middle torso */}
      <circle cx={0} cy={13.5} r={12.5} fill="#FFFFFF" stroke="#1D3557" strokeWidth={1.4} />
      <circle cx={0} cy={-1} r={9.2} fill="#FFFFFF" stroke="#1D3557" strokeWidth={1.4} />
      {/* Head */}
      <circle cx={0} cy={-13} r={6.8} fill="#FFFFFF" stroke="#1D3557" strokeWidth={1.4} />
      {/* Icy blue scarf */}
      <rect x={-7.5} y={-8.2} width={15} height={3.6} rx={1.6} fill="#6A9BC3" />
      <polygon points="3,-5 8.5,-5 10.5,4.5 5,4.5" fill="#6A9BC3" />
      <line x1={6.2} y1={-1} x2={8.8} y2={-1} stroke="#DCEAF5" strokeWidth={1} />
      {/* Navy top hat */}
      <rect x={-9.5} y={-19.5} width={19} height={2.4} rx={1.1} fill="#1D3557" />
      <rect x={-6.2} y={-27.5} width={12.4} height={8.5} rx={1.2} fill="#1D3557" />
      <rect x={-6.2} y={-21.6} width={12.4} height={2.1} fill="#6A9BC3" />
      {/* Face & buttons */}
      <circle cx={-2.3} cy={-14.2} r={1.05} fill="#1D3557" />
      <circle cx={2.3} cy={-14.2} r={1.05} fill="#1D3557" />
      <polygon points="0,-12.5 5.2,-11.5 0,-10.5" fill="#6A9BC3" />
      <circle cx={0} cy={-1.5} r={1.35} fill="#1D3557" />
      <circle cx={0} cy={3} r={1.35} fill="#1D3557" />
      <circle cx={0} cy={11} r={1.45} fill="#6A9BC3" />
      {/* Crisp frost base line */}
      <line x1={-15} y1={26.2} x2={15} y2={26.2} stroke="#94A3B8" strokeWidth={1.2} />
    </g>
  );
}

function WinterMitten() {
  return (
    <g transform="rotate(-10)" strokeLinecap="round" strokeLinejoin="round">
      {/* Hanging loop */}
      <path
        d="M -2,-23 C -2,-28 4,-28 4,-23"
        fill="none"
        stroke="#94A3B8"
        strokeWidth={1.3}
      />
      {/* Main mitten hand */}
      <path
        d="M -11,8 L -11,-8 A 11,11 0 0 1 11,-8 L 11,8 Z"
        fill="#6A9BC3"
        stroke="#1D3557"
        strokeWidth={1.35}
      />
      {/* Side thumb */}
      <path
        d="M 10,-2 L 17,-6 A 4.2,4.2 0 0 1 20.5,1.2 L 11,7 Z"
        fill="#6A9BC3"
        stroke="#1D3557"
        strokeWidth={1.35}
      />
      {/* Nordic frost knit band across palm */}
      <rect x={-10.3} y={-8} width={20.6} height={5.2} fill="#DCEAF5" />
      <polyline
        points="-8.5,-5.4 -5.5,-7.2 -2.5,-5.4 0.5,-7.2 3.5,-5.4 6.5,-7.2 9,-5.4"
        fill="none"
        stroke="#1D3557"
        strokeWidth={1}
      />
      {/* Ribbed winter cuff */}
      <rect
        x={-13}
        y={8}
        width={26}
        height={10.5}
        rx={2.5}
        fill="#FFFFFF"
        stroke="#1D3557"
        strokeWidth={1.35}
      />
      {[-8, -4, 0, 4, 8].map((rx) => (
        <line
          key={rx}
          x1={rx}
          y1={10}
          x2={rx}
          y2={16.5}
          stroke="#94A3B8"
          strokeWidth={1}
        />
      ))}
      {/* Subtle frost dot accent */}
      <circle cx={0} cy={-13.5} r={1.6} fill="#FFFFFF" />
    </g>
  );
}

function WinterSleighBells() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* Left bell */}
      <g transform="translate(-10 8) rotate(-14)">
        <circle cx={0} cy={0} r={11.5} fill="#DCEAF5" stroke="#1D3557" strokeWidth={1.4} />
        <path d="M -9.5,-2 Q 0,3 9.5,-2" fill="none" stroke="#6A9BC3" strokeWidth={1.2} />
        <line x1={-5.5} y1={4.5} x2={5.5} y2={4.5} stroke="#1D3557" strokeWidth={1.5} />
        <circle cx={-5.5} cy={4.5} r={1.7} fill="#1D3557" />
        <circle cx={5.5} cy={4.5} r={1.7} fill="#1D3557" />
        <circle cx={-3.8} cy={-4.5} r={1.6} fill="#FFFFFF" />
      </g>
      {/* Right bell */}
      <g transform="translate(10 10) rotate(14)">
        <circle cx={0} cy={0} r={11.5} fill="#6A9BC3" stroke="#1D3557" strokeWidth={1.4} />
        <path d="M -9.5,-2 Q 0,3 9.5,-2" fill="none" stroke="#DCEAF5" strokeWidth={1.2} />
        <line x1={-5.5} y1={4.5} x2={5.5} y2={4.5} stroke="#1D3557" strokeWidth={1.5} />
        <circle cx={-5.5} cy={4.5} r={1.7} fill="#1D3557" />
        <circle cx={5.5} cy={4.5} r={1.7} fill="#1D3557" />
        <circle cx={-3.8} cy={-4.5} r={1.6} fill="#DCEAF5" />
      </g>
      {/* Top winter navy ribbon bow */}
      <path d="M 0,-11 C -9,-21 -18,-17 -15,-10 C -12,-5 -4,-8 0,-11 Z" fill="#1D3557" />
      <path d="M 0,-11 C 9,-21 18,-17 15,-10 C 12,-5 4,-8 0,-11 Z" fill="#1D3557" />
      <polyline points="-3,-10 -8,-1" stroke="#1D3557" strokeWidth={2.2} />
      <polyline points="3,-10 8,-1" stroke="#1D3557" strokeWidth={2.2} />
      <circle cx={0} cy={-11} r={3} fill="#DCEAF5" stroke="#1D3557" strokeWidth={1.2} />
      {/* Tiny frost stars */}
      <circle cx={-19} cy={-19} r={1.3} fill="#94A3B8" />
      <circle cx={19} cy={-18} r={1.3} fill="#94A3B8" />
    </g>
  );
}

function WinterIceCrystal() {
  const mainAngles = [0, 60, 120, 180, 240, 300];
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {/* Subtle silver halo ring */}
      <circle
        cx={0}
        cy={0}
        r={22}
        fill="none"
        stroke="#94A3B8"
        strokeWidth={0.75}
        strokeDasharray="2 3"
      />
      {/* Six primary winter navy crystal arms */}
      {mainAngles.map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          <line x1={0} y1={0} x2={0} y2={-24} stroke="#1D3557" strokeWidth={1.55} />
          <polyline
            points="-5.5,-13 0,-9 5.5,-13"
            fill="none"
            stroke="#6A9BC3"
            strokeWidth={1.35}
          />
          <polyline
            points="-4,-20 0,-16.5 4,-20"
            fill="none"
            stroke="#1D3557"
            strokeWidth={1.25}
          />
          <polygon points="0,-27 2.2,-24 0,-21 -2.2,-24" fill="#6A9BC3" />
        </g>
      ))}
      {/* Inner faceted hexagonal core */}
      <polygon
        points="0,-9 7.8,-4.5 7.8,4.5 0,9 -7.8,4.5 -7.8,-4.5"
        fill="#DCEAF5"
        stroke="#1D3557"
        strokeWidth={1.25}
      />
      <polygon points="0,-4.5 3.9,-2.2 3.9,2.2 0,4.5 -3.9,2.2 -3.9,-2.2" fill="#1D3557" />
      <circle cx={0} cy={0} r={1.5} fill="#FFFFFF" />
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  Hero Cover Centerpiece for Half-Fold Greeting Cards                       */
/* -------------------------------------------------------------------------- */

interface CoverHeroProps {
  themeId: ThemeId;
  cx: number;
  cy: number;
  scale?: number;
}

export function CardCoverCenterpiece({ themeId, cx, cy, scale = 1 }: CoverHeroProps) {
  const transform = `translate(${cx} ${cy}) scale(${scale.toFixed(4)})`;

  if (themeId === 'ink-saver') {
    return (
      <g transform={transform}>
        {/* Scandinavian trio: flanking snowflakes + central pine tree */}
        <g transform="translate(-76 -4) scale(0.58)">
          <NordicSnowflake />
        </g>
        <g transform="translate(0 0) scale(1.22)">
          <NordicPineTree />
        </g>
        <g transform="translate(76 -4) scale(0.58)">
          <NordicSnowflake />
        </g>
        {/* Minimalist star dots */}
        <circle cx={-44} cy={-26} r={1.6} fill="#111111" />
        <circle cx={44} cy={-26} r={1.6} fill="#111111" />
        <line x1={-96} y1={34} x2={96} y2={34} stroke="#111111" strokeWidth={0.85} />
      </g>
    );
  }

  if (themeId === 'classic-holiday') {
    return (
      <g transform={transform}>
        {/* Botanical wreath centerpiece flanked by subtle gold stars */}
        <g transform="translate(-78 0) scale(0.54)">
          <ClassicHeritageStar />
        </g>
        <g transform="translate(0 0) scale(1.28)">
          <ClassicWreath />
        </g>
        <g transform="translate(78 0) scale(0.54)">
          <ClassicHeritageStar />
        </g>
        {/* Fine gold horizontal rule accents */}
        <line x1={-114} y1={0} x2={-96} y2={0} stroke="#B08D4C" strokeWidth={0.9} />
        <line x1={96} y1={0} x2={114} y2={0} stroke="#B08D4C" strokeWidth={0.9} />
      </g>
    );
  }

  if (themeId === 'cozy-gingerbread') {
    return (
      <g transform={transform}>
        {/* Cozy gingerbread holiday scene: cottage flanked by gingerbread man & candy cane */}
        <g transform="translate(-78 4) scale(0.72)">
          <GingerbreadPerson />
        </g>
        <g transform="translate(0 0) scale(1.18)">
          <GingerbreadCottage />
        </g>
        <g transform="translate(78 4) scale(0.72)">
          <GingerbreadCandyCane />
        </g>
        {/* Floating gingerbread icing stars */}
        <circle cx={-44} cy={-26} r={2} fill="#C89F7B" />
        <circle cx={44} cy={-26} r={2} fill="#C89F7B" />
        <line
          x1={-106}
          y1={31}
          x2={106}
          y2={31}
          stroke="#C89F7B"
          strokeWidth={1.1}
          strokeDasharray="3 3"
        />
      </g>
    );
  }

  return (
    <g transform={transform}>
      {/* Winter Frost trio: central ice crystal flanked by snowman & knit mitten */}
      <g transform="translate(-78 2) scale(0.74)">
        <WinterSnowman />
      </g>
      <g transform="translate(0 -1) scale(1.22)">
        <WinterIceCrystal />
      </g>
      <g transform="translate(78 2) scale(0.74)">
        <WinterMitten />
      </g>
      {/* Frost dots & silver snowline */}
      <circle cx={-44} cy={-25} r={1.8} fill="#6A9BC3" />
      <circle cx={44} cy={-25} r={1.8} fill="#6A9BC3" />
      <line
        x1={-104}
        y1={33}
        x2={104}
        y2={33}
        stroke="#94A3B8"
        strokeWidth={0.95}
        strokeDasharray="3 3"
      />
    </g>
  );
}
