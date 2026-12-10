import React from 'react';
import type {
  HostTier,
  PaperConfig,
  PrintableMode,
  ThemeId,
  ThemeOption,
} from '../types/print';
import {
  CardCoverCenterpiece,
  HolidayMotif,
  type HolidayMotifSlot,
} from './HolidayMotifs';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Scandinavian B&W pine & snowflake line art',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#666666]'],
  },
  {
    id: 'classic-holiday',
    name: 'Classic Holiday',
    description: 'Forest green & cranberry red serif frames',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1B4332]', 'bg-[#8C1D2C]'],
  },
  {
    id: 'cozy-gingerbread',
    name: 'Cozy Gingerbread',
    description: 'Warm brown & cream holiday vector icons',
    isPro: true,
    swatchClasses: ['bg-[#FCF7EF]', 'bg-[#7B4B2A]', 'bg-[#A63A3A]'],
  },
  {
    id: 'winter-frost',
    name: 'Winter Frost',
    description: 'Crisp navy, icy blue & silver winter icons',
    isPro: true,
    swatchClasses: ['bg-[#F7FAFD]', 'bg-[#1D3557]', 'bg-[#6A9BC3]'],
  },
];

interface HolidayPalette {
  pageFill: string;
  tagFill: string;
  frameStroke: string;
  innerFrameStroke: string | null;
  accentStroke: string;
  cutStroke: string;
  holeRingStroke: string;
  headingFill: string;
  bodyFill: string;
  labelFill: string;
  ruleStroke: string;
  titleFont: string;
  bodyFont: string;
}

const HOLIDAY_PALETTES: Record<ThemeId, HolidayPalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    tagFill: '#FFFFFF',
    frameStroke: '#111111',
    innerFrameStroke: null,
    accentStroke: '#444444',
    cutStroke: '#7A7A7A',
    holeRingStroke: '#111111',
    headingFill: '#111111',
    bodyFill: '#1A1A1A',
    labelFill: '#555555',
    ruleStroke: '#888888',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
  },
  'classic-holiday': {
    pageFill: '#FFFFFF',
    tagFill: '#FFFFFF',
    frameStroke: '#1B4332',
    innerFrameStroke: '#B08D4C',
    accentStroke: '#8C1D2C',
    cutStroke: '#7D8F85',
    holeRingStroke: '#B08D4C',
    headingFill: '#8C1D2C',
    bodyFill: '#1B4332',
    labelFill: '#526B5F',
    ruleStroke: '#B4ABA0',
    titleFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
  },
  'cozy-gingerbread': {
    pageFill: '#FCF7EF',
    tagFill: '#FCF7EF',
    frameStroke: '#7B4B2A',
    innerFrameStroke: '#C89F7B',
    accentStroke: '#A63A3A',
    cutStroke: '#A07E62',
    holeRingStroke: '#7B4B2A',
    headingFill: '#6D3E20',
    bodyFill: '#7B4B2A',
    labelFill: '#9B6B47',
    ruleStroke: '#C5A487',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
  },
  'winter-frost': {
    pageFill: '#F7FAFD',
    tagFill: '#F7FAFD',
    frameStroke: '#1D3557',
    innerFrameStroke: '#94A3B8',
    accentStroke: '#6A9BC3',
    cutStroke: '#8EA2B6',
    holeRingStroke: '#6A9BC3',
    headingFill: '#1D3557',
    bodyFill: '#1D3557',
    labelFill: '#546E8A',
    ruleStroke: '#9DB4C9',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
  },
};

const TAG_MOTIF_ORDER: HolidayMotifSlot[] = [0, 1, 2, 3, 1, 0, 3, 2];

function clampSingleLine(text: string, maxChars: number): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}

/**
 * Deterministic word-wrapper for pure SVG <text> blocks (PDF-safe without foreignObject).
 */
function wrapSvgText(text: string, maxCharsPerLine: number, maxLines: number): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) {
    return [];
  }

  const words = normalized.split(' ');
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i += 1) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;

    if (candidate.length <= maxCharsPerLine) {
      current = candidate;
    } else if (!current) {
      lines.push(word.slice(0, maxCharsPerLine));
      current = word.slice(maxCharsPerLine);
    } else {
      lines.push(current);
      current = word;
    }

    if (lines.length === maxLines - 1 && i < words.length - 1) {
      // Let loop continue building the final line, then clamp below if needed
    }
  }

  if (current) {
    lines.push(current);
  }

  if (lines.length <= maxLines) {
    return lines;
  }

  const kept = lines.slice(0, maxLines);
  const overflowTail = lines.slice(maxLines - 1).join(' ');
  kept[maxLines - 1] = clampSingleLine(overflowTail, maxCharsPerLine);
  return kept;
}

/**
 * Builds an 8-point chamfered luggage-tag polygon string (angled left shoulders + subtle right bevels).
 */
function buildTagPolygonPoints(
  x: number,
  y: number,
  w: number,
  h: number,
  leftChamfer: number,
  rightChamfer: number
): string {
  const pts: [number, number][] = [
    [x + leftChamfer, y],
    [x + w - rightChamfer, y],
    [x + w, y + rightChamfer],
    [x + w, y + h - rightChamfer],
    [x + w - rightChamfer, y + h],
    [x + leftChamfer, y + h],
    [x, y + h - leftChamfer],
    [x, y + leftChamfer],
  ];
  return pts.map(([px, py]) => `${px.toFixed(2)},${py.toFixed(2)}`).join(' ');
}

export interface ChristmasPrintCanvasProps {
  mode: PrintableMode;
  toName: string;
  fromName: string;
  greetingMessage: string;
  showGuides: boolean;
  cardPageCount: 1 | 2;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function ChristmasPrintCanvas({
  mode,
  toName,
  fromName,
  greetingMessage,
  showGuides,
  cardPageCount,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: ChristmasPrintCanvasProps) {
  const palette = HOLIDAY_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  const cleanTo = toName.trim();
  const cleanFrom = fromName.trim();
  const cleanGreeting = greetingMessage.trim() || 'Merry Christmas';

  if (mode === 'gift-tags') {
    const innerX = marginPt;
    const innerY = marginPt;
    const innerW = widthPt - marginPt * 2;
    const innerH = heightPt - marginPt * 2;
    const footerReserve = 16;
    const gridH = innerH - footerReserve;

    const colGap = 16;
    const rowGap = 14;
    const tagW = (innerW - colGap) / 2;
    const tagH = (gridH - rowGap * 3) / 4;

    const leftChamfer = 24;
    const rightChamfer = 7;

    const tagGreetingLines = wrapSvgText(cleanGreeting, 21, 2);
    const tagGreetingFontSize =
      tagGreetingLines.length === 1 && tagGreetingLines[0].length <= 15 ? 12.5 : 10.8;

    return (
      <div
        key={`tags-${paper.id}`}
        className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_2px_12px_rgba(15,23,42,0.08),0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/5`}
      >
        <svg
          ref={(el) => onRegisterSvg(0, el)}
          xmlns="http://www.w3.org/2000/svg"
          width={widthPt}
          height={heightPt}
          viewBox={`0 0 ${widthPt} ${heightPt}`}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-auto block"
          role="img"
          aria-label="Printable 8-Up Christmas Gift Tags Sheet"
        >
          {/* Full-bleed flat paper background */}
          <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

          {/* 2 x 4 Tiled Vector Gift Tags */}
          {Array.from({ length: 8 }, (_, index) => {
            const col = index % 2;
            const row = Math.floor(index / 2);
            const x = innerX + col * (tagW + colGap);
            const y = innerY + row * (tagH + rowGap);
            const motifSlot = TAG_MOTIF_ORDER[index];

            const outerPoints = buildTagPolygonPoints(
              x,
              y,
              tagW,
              tagH,
              leftChamfer,
              rightChamfer
            );
            const innerInset = 5.5;
            const innerPoints = buildTagPolygonPoints(
              x + innerInset,
              y + innerInset,
              tagW - innerInset * 2,
              tagH - innerInset * 2,
              leftChamfer - 2.5,
              Math.max(4, rightChamfer - 1.5)
            );
            const secondInset = 8.5;
            const secondInnerPoints = buildTagPolygonPoints(
              x + secondInset,
              y + secondInset,
              tagW - secondInset * 2,
              tagH - secondInset * 2,
              leftChamfer - 4,
              Math.max(3, rightChamfer - 2.5)
            );

            const holeCx = x + 17.5;
            const holeCy = y + tagH / 2;

            const motifCx = x + 64;
            const motifCy = y + tagH / 2;
            const motifSize = 54;

            const textX = x + 104;
            const textRight = x + tagW - 16;
            const toLineStart = textX + 20;
            const toLineMid = (toLineStart + textRight) / 2;
            const fromLineStart = textX + 31;
            const fromLineMid = (fromLineStart + textRight) / 2;
            const greetingBaseY = tagGreetingLines.length > 1 ? y + 40 : y + 47;
            const dividerY = y + 66;
            const toY = y + tagH - 54;
            const fromY = y + tagH - 27;

            return (
              <g key={index}>
                {/* Outer angled tag silhouette & optional dashed cut guide */}
                <polygon
                  points={outerPoints}
                  fill={palette.tagFill}
                  stroke={showGuides ? palette.cutStroke : 'none'}
                  strokeWidth={showGuides ? 0.85 : 0}
                  strokeDasharray={showGuides ? '4 3' : undefined}
                  strokeLinejoin="miter"
                />

                {/* Theme-tailored minimalist inner border */}
                {themeId === 'ink-saver' ? (
                  <polygon
                    points={innerPoints}
                    fill="none"
                    stroke={palette.frameStroke}
                    strokeWidth={0.85}
                  />
                ) : themeId === 'classic-holiday' ? (
                  <>
                    <polygon
                      points={innerPoints}
                      fill="none"
                      stroke={palette.frameStroke}
                      strokeWidth={1.15}
                    />
                    <polygon
                      points={secondInnerPoints}
                      fill="none"
                      stroke={palette.innerFrameStroke ?? '#B08D4C'}
                      strokeWidth={0.55}
                    />
                  </>
                ) : themeId === 'cozy-gingerbread' ? (
                  <polygon
                    points={innerPoints}
                    fill="none"
                    stroke={palette.frameStroke}
                    strokeWidth={1}
                    strokeDasharray="3.5 2.5"
                  />
                ) : (
                  <>
                    <polygon
                      points={innerPoints}
                      fill="none"
                      stroke={palette.frameStroke}
                      strokeWidth={1.05}
                    />
                    <polygon
                      points={secondInnerPoints}
                      fill="none"
                      stroke={palette.accentStroke}
                      strokeWidth={0.55}
                    />
                  </>
                )}

                {/* Optional Hole-Punch Circle & Reinforcing Ring */}
                {showGuides ? (
                  <g>
                    <circle
                      cx={holeCx}
                      cy={holeCy}
                      r={7.5}
                      fill="none"
                      stroke={palette.holeRingStroke}
                      strokeWidth={0.85}
                    />
                    <circle
                      cx={holeCx}
                      cy={holeCy}
                      r={4.2}
                      fill="#FFFFFF"
                      stroke={palette.cutStroke}
                      strokeWidth={0.85}
                    />
                  </g>
                ) : null}

                {/* Coordinated Theme Holiday Vector Motif */}
                <HolidayMotif
                  themeId={themeId}
                  slot={motifSlot}
                  cx={motifCx}
                  cy={motifCy}
                  size={motifSize}
                />

                {/* Greeting Message */}
                {tagGreetingLines.map((line, lineIdx) => (
                  <text
                    key={lineIdx}
                    x={textX}
                    y={greetingBaseY + lineIdx * 14.5}
                    fill={palette.headingFill}
                    fontFamily={palette.titleFont}
                    fontSize={tagGreetingFontSize}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    {line}
                  </text>
                ))}

                {/* Minimal Accent Divider */}
                <line
                  x1={textX}
                  y1={dividerY}
                  x2={textX + 34}
                  y2={dividerY}
                  stroke={palette.accentStroke}
                  strokeWidth={0.85}
                />

                {/* "To:" Field (centered on line or crisp handwriting line) */}
                <text
                  x={textX}
                  y={toY}
                  fill={palette.labelFill}
                  fontFamily={palette.bodyFont}
                  fontSize={8.5}
                  fontWeight={700}
                  dominantBaseline="alphabetic"
                >
                  To:
                </text>
                {cleanTo ? (
                  <text
                    x={toLineMid}
                    y={toY}
                    fill={palette.bodyFill}
                    fontFamily={palette.bodyFont}
                    fontSize={10}
                    fontWeight={400}
                    textAnchor="middle"
                    dominantBaseline="alphabetic"
                  >
                    {clampSingleLine(cleanTo, 20)}
                  </text>
                ) : null}
                <line
                  x1={toLineStart}
                  y1={toY + 3}
                  x2={textRight}
                  y2={toY + 3}
                  stroke={palette.ruleStroke}
                  strokeWidth={0.7}
                />

                {/* "From:" Field (centered on line or crisp handwriting line) */}
                <text
                  x={textX}
                  y={fromY}
                  fill={palette.labelFill}
                  fontFamily={palette.bodyFont}
                  fontSize={8.5}
                  fontWeight={700}
                  dominantBaseline="alphabetic"
                >
                  From:
                </text>
                {cleanFrom ? (
                  <text
                    x={fromLineMid}
                    y={fromY}
                    fill={palette.bodyFill}
                    fontFamily={palette.bodyFont}
                    fontSize={10}
                    fontWeight={400}
                    textAnchor="middle"
                    dominantBaseline="alphabetic"
                  >
                    {clampSingleLine(cleanFrom, 18)}
                  </text>
                ) : null}
                <line
                  x1={fromLineStart}
                  y1={fromY + 3}
                  x2={textRight}
                  y2={fromY + 3}
                  stroke={palette.ruleStroke}
                  strokeWidth={0.7}
                />
              </g>
            );
          })}

          {/* Conditional Free-Tier Footer Credit (Free theme + Free tier only) */}
          {showFreeWatermark ? (
            <text
              x={widthPt / 2}
              y={heightPt - marginPt - 2}
              fill="#999999"
              fontFamily={palette.bodyFont}
              fontSize={7.8}
              fontWeight={400}
              letterSpacing={0.4}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              PrintReadyTool.com
            </text>
          ) : null}
        </svg>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /*  HALF-FOLD GREETING CARD MODE (Page 1 Outer + Optional Page 2 Inside)    */
  /* ------------------------------------------------------------------------ */

  const midY = heightPt / 2;
  const centerX = widthPt / 2;

  const panelInsetTop = 26;
  const coverX = marginPt;
  const coverY = midY + panelInsetTop;
  const coverW = widthPt - marginPt * 2;
  const coverH = midY - panelInsetTop - marginPt;

  // Cover headline wrap
  const coverLines = wrapSvgText(cleanGreeting, 26, 3);
  const coverFontSize =
    coverLines.length === 1
      ? coverLines[0].length <= 17
        ? 28
        : 23
      : coverLines.length === 2
        ? 22
        : 18;
  const coverLineHeight = coverFontSize * 1.26;
  const coverTextStartY =
    coverY +
    coverH * 0.67 -
    ((coverLines.length - 1) * coverLineHeight) / 2;

  const coverCaption =
    cleanTo && cleanFrom
      ? `For ${clampSingleLine(cleanTo, 24)}  ·  From ${clampSingleLine(cleanFrom, 24)}`
      : cleanTo
        ? `Especially for ${clampSingleLine(cleanTo, 34)}`
        : cleanFrom
          ? `Warm wishes from ${clampSingleLine(cleanFrom, 34)}`
          : 'Wishing you peace, warmth & joy';

  // Inside message wrap (Page 2)
  const insideLines = wrapSvgText(cleanGreeting, 38, 4);
  const insideFontSize = insideLines.length <= 2 ? 15.5 : 13.5;
  const insideLineHeight = insideFontSize * 1.48;
  const insideBlockCenterY = coverY + coverH * 0.46;
  const insideStartY =
    insideBlockCenterY - ((insideLines.length - 1) * insideLineHeight) / 2;

  const renderCardFrame = (fx: number, fy: number, fw: number, fh: number) => {
    if (themeId === 'ink-saver') {
      return (
        <rect
          x={fx}
          y={fy}
          width={fw}
          height={fh}
          fill="none"
          stroke={palette.frameStroke}
          strokeWidth={0.95}
        />
      );
    }

    if (themeId === 'classic-holiday') {
      const d = 5.5;
      return (
        <g>
          <rect
            x={fx}
            y={fy}
            width={fw}
            height={fh}
            fill="none"
            stroke={palette.frameStroke}
            strokeWidth={1.6}
          />
          <rect
            x={fx + d}
            y={fy + d}
            width={fw - d * 2}
            height={fh - d * 2}
            fill="none"
            stroke={palette.innerFrameStroke ?? '#B08D4C'}
            strokeWidth={0.7}
          />
          {/* Minimalist gold corner diamonds */}
          {[
            [fx + d + 8, fy + d + 8],
            [fx + fw - d - 8, fy + d + 8],
            [fx + d + 8, fy + fh - d - 8],
            [fx + fw - d - 8, fy + fh - d - 8],
          ].map(([cx, cy], idx) => (
            <polygon
              key={idx}
              points={`${cx},${cy - 3} ${cx + 3},${cy} ${cx},${cy + 3} ${cx - 3},${cy}`}
              fill="#B08D4C"
            />
          ))}
        </g>
      );
    }

    if (themeId === 'cozy-gingerbread') {
      return (
        <g>
          <rect
            x={fx}
            y={fy}
            width={fw}
            height={fh}
            rx={4}
            fill="none"
            stroke={palette.frameStroke}
            strokeWidth={1.2}
            strokeDasharray="5 3.5"
          />
          <rect
            x={fx + 6}
            y={fy + 6}
            width={fw - 12}
            height={fh - 12}
            rx={2}
            fill="none"
            stroke={palette.innerFrameStroke ?? '#C89F7B'}
            strokeWidth={0.65}
          />
        </g>
      );
    }

    const frostInset = 6;
    return (
      <g>
        <rect
          x={fx}
          y={fy}
          width={fw}
          height={fh}
          fill="none"
          stroke={palette.frameStroke}
          strokeWidth={1.35}
        />
        <rect
          x={fx + frostInset}
          y={fy + frostInset}
          width={fw - frostInset * 2}
          height={fh - frostInset * 2}
          fill="none"
          stroke={palette.accentStroke}
          strokeWidth={0.65}
        />
        {/* Crisp frosty corner accents */}
        {[
          [fx + frostInset + 8, fy + frostInset + 8],
          [fx + fw - frostInset - 8, fy + frostInset + 8],
          [fx + frostInset + 8, fy + fh - frostInset - 8],
          [fx + fw - frostInset - 8, fy + fh - frostInset - 8],
        ].map(([cx, cy], idx) => (
          <circle key={idx} cx={cx} cy={cy} r={2.2} fill="#6A9BC3" />
        ))}
      </g>
    );
  };

  const renderMidpointFoldLine = () => {
    if (!showGuides) {
      return null;
    }
    return (
      <g>
        {/* Subtle horizontal fold guide at exact y = height / 2 */}
        <line
          x1={24}
          y1={midY}
          x2={widthPt - 24}
          y2={midY}
          stroke={palette.cutStroke}
          strokeWidth={0.8}
          strokeDasharray="5 4"
        />
        {/* Crisp left & right alignment ticks */}
        <line
          x1={10}
          y1={midY}
          x2={20}
          y2={midY}
          stroke={palette.cutStroke}
          strokeWidth={0.9}
        />
        <line
          x1={widthPt - 20}
          y1={midY}
          x2={widthPt - 10}
          y2={midY}
          stroke={palette.cutStroke}
          strokeWidth={0.9}
        />
        <text
          x={widthPt - marginPt}
          y={midY - 5}
          fill={palette.cutStroke}
          fontFamily={palette.bodyFont}
          fontSize={6.5}
          letterSpacing={0.8}
          textAnchor="end"
          dominantBaseline="alphabetic"
        >
          FOLD LINE
        </text>
      </g>
    );
  };

  return (
    <>
      {/* PAGE 1: Outer Folded Card (Top = 180° Back Panel, Bottom = Upright Front Cover) */}
      <div
        key={`card-p1-${paper.id}`}
        className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_2px_12px_rgba(15,23,42,0.08),0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/5`}
      >
        <svg
          ref={(el) => onRegisterSvg(0, el)}
          xmlns="http://www.w3.org/2000/svg"
          width={widthPt}
          height={heightPt}
          viewBox={`0 0 ${widthPt} ${heightPt}`}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-auto block"
          role="img"
          aria-label="Printable Half-Fold Christmas Greeting Card - Outer Cover and Back"
        >
          {/* Full-bleed flat background */}
          <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

          {/* TOP PANEL (0 .. height/2): Back of Card, rotated 180° for top-fold alignment */}
          <g transform={`rotate(180 ${centerX} ${midY / 2})`}>
            <HolidayMotif
              themeId={themeId}
              slot={3}
              cx={centerX}
              cy={midY - 122}
              size={38}
            />
            <line
              x1={centerX - 36}
              y1={midY - 94}
              x2={centerX + 36}
              y2={midY - 94}
              stroke={palette.ruleStroke}
              strokeWidth={0.7}
            />
            <text
              x={centerX}
              y={midY - 76}
              fill={palette.labelFill}
              fontFamily={palette.bodyFont}
              fontSize={9.5}
              fontWeight={400}
              letterSpacing={0.3}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {cleanFrom
                ? `Holiday Wishes from ${clampSingleLine(cleanFrom, 34)}`
                : 'Made with Holiday Cheer'}
            </text>

            {/* Conditional Free-Tier Watermark centered in back panel footer */}
            {showFreeWatermark ? (
              <text
                x={centerX}
                y={midY - marginPt - 6}
                fill="#999999"
                fontFamily={palette.bodyFont}
                fontSize={7.8}
                fontWeight={400}
                letterSpacing={0.4}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                PrintReadyTool.com
              </text>
            ) : null}
          </g>

          {/* Horizontal Midpoint Fold Line (y = height / 2) */}
          {renderMidpointFoldLine()}

          {/* BOTTOM PANEL (height/2 .. height): Upright Front Cover */}
          <g>
            {renderCardFrame(coverX, coverY, coverW, coverH)}

            {/* Cover Hero Vector Illustration */}
            <CardCoverCenterpiece
              themeId={themeId}
              cx={centerX}
              cy={coverY + coverH * 0.34}
              scale={1.15}
            />

            {/* Primary Festive Greeting Headline */}
            {coverLines.map((line, idx) => (
              <text
                key={idx}
                x={centerX}
                y={coverTextStartY + idx * coverLineHeight}
                fill={palette.headingFill}
                fontFamily={palette.titleFont}
                fontSize={coverFontSize}
                fontWeight={700}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {line}
              </text>
            ))}

            {/* Subtle Recipient / Sender Cover Accent */}
            <text
              x={centerX}
              y={coverY + coverH - 28}
              fill={palette.labelFill}
              fontFamily={palette.bodyFont}
              fontSize={10.5}
              fontWeight={400}
              letterSpacing={0.4}
              textAnchor="middle"
              dominantBaseline="alphabetic"
            >
              {coverCaption}
            </text>
          </g>
        </svg>
      </div>

      {/* OPTIONAL PAGE 2: Inside Spread for Double-Sided Printing */}
      {cardPageCount === 2 ? (
        <div
          key={`card-p2-${paper.id}`}
          className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_2px_12px_rgba(15,23,42,0.08),0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/5`}
        >
          <svg
            ref={(el) => onRegisterSvg(1, el)}
            xmlns="http://www.w3.org/2000/svg"
            width={widthPt}
            height={heightPt}
            viewBox={`0 0 ${widthPt} ${heightPt}`}
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto block"
            role="img"
            aria-label="Printable Half-Fold Christmas Greeting Card - Inside Message Panels"
          >
            {/* Full-bleed flat background */}
            <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

            {/* TOP INSIDE PANEL (0 .. height/2): Quiet space with subtle centered motif */}
            <g>
              <HolidayMotif
                themeId={themeId}
                slot={1}
                cx={centerX}
                cy={midY * 0.5}
                size={36}
              />
            </g>

            {/* Horizontal Midpoint Fold Line (y = height / 2) */}
            {renderMidpointFoldLine()}

            {/* BOTTOM INSIDE PANEL (height/2 .. height): Personalized Message & Sign-Off */}
            <g>
              {renderCardFrame(coverX, coverY, coverW, coverH)}

              {/* Salutation / "To" line */}
              {cleanTo ? (
                <text
                  x={centerX}
                  y={coverY + 66}
                  fill={palette.bodyFill}
                  fontFamily={palette.titleFont}
                  fontSize={15}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {`Dear ${clampSingleLine(cleanTo, 34)},`}
                </text>
              ) : (
                <g>
                  <text
                    x={centerX - 102}
                    y={coverY + 66}
                    fill={palette.labelFill}
                    fontFamily={palette.bodyFont}
                    fontSize={11}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    To:
                  </text>
                  <line
                    x1={centerX - 78}
                    y1={coverY + 69}
                    x2={centerX + 102}
                    y2={coverY + 69}
                    stroke={palette.ruleStroke}
                    strokeWidth={0.8}
                  />
                </g>
              )}

              {/* Subtle ornament accent above message */}
              <line
                x1={centerX - 28}
                y1={coverY + 86}
                x2={centerX + 28}
                y2={coverY + 86}
                stroke={palette.accentStroke}
                strokeWidth={0.8}
              />

              {/* Centered Greeting Message Body */}
              {insideLines.map((line, idx) => (
                <text
                  key={idx}
                  x={centerX}
                  y={insideStartY + idx * insideLineHeight}
                  fill={palette.headingFill}
                  fontFamily={palette.bodyFont}
                  fontSize={insideFontSize}
                  fontWeight={400}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {line}
                </text>
              ))}

              {/* Closing & "From" Sign-Off */}
              <text
                x={centerX}
                y={coverY + coverH - 78}
                fill={palette.labelFill}
                fontFamily={palette.bodyFont}
                fontSize={10.5}
                fontWeight={400}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                With warmest holiday wishes,
              </text>

              {cleanFrom ? (
                <text
                  x={centerX}
                  y={coverY + coverH - 54}
                  fill={palette.bodyFill}
                  fontFamily={palette.titleFont}
                  fontSize={14.5}
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {clampSingleLine(cleanFrom, 36)}
                </text>
              ) : (
                <g>
                  <text
                    x={centerX - 102}
                    y={coverY + coverH - 54}
                    fill={palette.labelFill}
                    fontFamily={palette.bodyFont}
                    fontSize={11}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    From:
                  </text>
                  <line
                    x1={centerX - 64}
                    y1={coverY + coverH - 51}
                    x2={centerX + 102}
                    y2={coverY + coverH - 51}
                    stroke={palette.ruleStroke}
                    strokeWidth={0.8}
                  />
                </g>
              )}

              {/* Conditional Free-Tier Footer Credit (Free theme + Free tier only) */}
              {showFreeWatermark ? (
                <text
                  x={centerX}
                  y={coverY + coverH - 12}
                  fill="#999999"
                  fontFamily={palette.bodyFont}
                  fontSize={7.8}
                  fontWeight={400}
                  letterSpacing={0.4}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  PrintReadyTool.com
                </text>
              ) : null}
            </g>
          </svg>
        </div>
      ) : null}
    </>
  );
}
