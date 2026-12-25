import React, { useId } from 'react';
import { motion } from 'framer-motion';
import type { AestaticDoc } from '../../types/aestatic';
import { ThemePalette, formatValue } from '../../lib/themes';
import { SPRINGS } from '../../lib/motion';

export interface ChartProps {
  doc: AestaticDoc;
  theme: ThemePalette;
  compact?: boolean;
}

const getPalette = (doc: AestaticDoc, theme: ThemePalette) =>
  doc.paletteOverride && doc.paletteOverride.length >= 3 ? doc.paletteOverride : theme.series;

/** Largest-remainder method guarantees counts sum to EXACTLY 100 every single time. */
function allocateTo100(values: number[]): number[] {
  const safe = values.map((v) => Math.max(0, Number.isFinite(v) ? v : 0));
  const total = safe.reduce((a, b) => a + b, 0);
  if (total <= 0) return safe.map((_, i) => (i === 0 ? 100 : 0));

  const exact = safe.map((v) => (v / total) * 100);
  const floors = exact.map((e) => Math.floor(e));
  const remainder = 100 - floors.reduce((a, b) => a + b, 0);
  const order = exact
    .map((e, i) => ({ i, frac: e - floors[i] }))
    .sort((a, b) => b.frac - a.frac);

  for (let k = 0; k < remainder; k++) {
    floors[order[k % order.length].i] += 1;
  }
  return floors;
}

function wrapText(text: string, maxChars: number, maxLines = 2): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if (!current) {
      current = w;
    } else if ((current + ' ' + w).length <= maxChars) {
      current += ' ' + w;
    } else {
      lines.push(current);
      current = w;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    const usedCount = lines.join(' ').split(/\s+/).filter(Boolean).length;
    const remaining = words.slice(usedCount).join(' ');
    lines.push(remaining.length > maxChars ? remaining.slice(0, maxChars - 1) + '…' : remaining);
  }
  return lines.length ? lines : ['Key inflection point'];
}

function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

function getInitials(label: string, override?: string): string {
  if (override && override.trim()) return override.trim().slice(0, 2).toUpperCase();
  return label
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function formatCompactAxis(val: number): string {
  if (Math.abs(val) >= 1000) return `${(val / 1000).toFixed(val >= 10000 ? 0 : 1)}k`;
  return Number.isInteger(val) ? String(val) : val.toFixed(1);
}

/* -------------------------------------------------------------------------- */
/* 01. Guilloché Ranked Ledger (Refined Engraved Editorial Table)             */
/* -------------------------------------------------------------------------- */
export const GuillocheRankChart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
  const isWide = doc.aspect === '16:9';
  const maxRows = compact ? 4 : isWide ? 4 : 6;
  const rows = doc.data.slice(0, maxRows);
  const colors = getPalette(doc, theme);
  const waveStroke = theme.isDark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(20, 20, 28, 0.09)';

  return (
    <div className="flex h-full min-h-0 flex-col justify-between overflow-hidden">
      <div className="flex h-full min-h-0 flex-col justify-between border-t" style={{ borderColor: theme.ink }}>
        {rows.map((item, idx) => {
          const initials = getInitials(item.label, item.initials);
          const badgeColor = colors[idx % colors.length];
          const isNeg = Boolean(item.delta?.trim().startsWith('-'));
          const deltaBg = isNeg
            ? theme.isDark ? 'rgba(217, 79, 61, 0.18)' : 'rgba(184, 58, 42, 0.09)'
            : theme.isDark ? 'rgba(84, 168, 120, 0.18)' : 'rgba(30, 102, 66, 0.09)';
          const deltaInk = isNeg
            ? theme.isDark ? '#f29b90' : '#9c2d20'
            : theme.isDark ? '#8ed9b0' : '#1b5e3c';

          return (
            <motion.div
              key={item.id || idx}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRINGS.datum, delay: idx * 0.03 }}
              className="flex min-h-0 flex-1 items-center gap-3 border-b last:border-b-0"
              style={{
                borderColor: theme.rule,
                paddingBlock: compact || isWide ? '3px' : '5px',
              }}
            >
              {/* Clean editorial rank numeral column */}
              <span
                className="w-5 shrink-0 font-mono text-[10px] font-medium tabular-nums"
                style={{ color: theme.mutedInk }}
              >
                {String(idx + 1).padStart(2, '0')}
              </span>

              {/* Delicate engraved guilloché emblem plate */}
              <div
                className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-[4px] border"
                style={{
                  width: compact || isWide ? 44 : 56,
                  height: compact || isWide ? 30 : 38,
                  borderColor: theme.rule,
                  backgroundColor: theme.surfaceAlt,
                }}
              >
                <svg viewBox="0 0 100 70" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
                  {[0, 1, 2, 3, 4].map((w) => (
                    <path
                      key={w}
                      d={`M -10 ${10 + w * 13} Q 20 ${-2 + w * 13}, 50 ${12 + w * 13} T 110 ${10 + w * 13}`}
                      fill="none"
                      stroke={waveStroke}
                      strokeWidth="0.7"
                    />
                  ))}
                  {[0, 1, 2, 3, 4].map((w) => (
                    <path
                      key={`b-${w}`}
                      d={`M -10 ${16 + w * 13} Q 20 ${28 + w * 13}, 50 ${14 + w * 13} T 110 ${16 + w * 13}`}
                      fill="none"
                      stroke={waveStroke}
                      strokeWidth="0.6"
                    />
                  ))}
                </svg>
                <span
                  className="relative z-10 flex h-5 w-5 items-center justify-center rounded-full font-editorial-italic text-[10.5px] font-medium text-white shadow-xs sm:h-6 sm:w-6 sm:text-[12px]"
                  style={{
                    backgroundColor: badgeColor,
                    boxShadow: `0 0 0 1.5px ${theme.surfaceAlt}`,
                  }}
                >
                  {initials}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div
                  className="truncate font-editorial-italic leading-tight"
                  style={{ color: theme.ink, fontSize: compact ? 14 : isWide ? 17 : 19 }}
                >
                  {item.label}
                </div>
                <div className="truncate font-ui text-[9.5px]" style={{ color: theme.mutedInk }}>
                  {item.sublabel || item.group || 'Ranked entry'}
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-0.5 text-right">
                <div
                  className="font-display-expanded font-semibold tracking-tight tabular-nums leading-none"
                  style={{ color: theme.ink, fontSize: compact ? 14 : isWide ? 18 : 20 }}
                >
                  {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
                </div>
                {item.delta && (
                  <span
                    className="inline-flex items-center rounded-[3px] px-1.5 py-[1.5px] font-mono text-[8.5px] font-medium tabular-nums leading-none"
                    style={{ backgroundColor: deltaBg, color: deltaInk }}
                  >
                    {item.delta}
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 02. Horizon Photo Bar (Atmospheric Fade, ES-Imported Asset, Crisp Axis)    */
/* -------------------------------------------------------------------------- */
export const HorizonBarChart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
  const isWide = doc.aspect === '16:9';
  const items = doc.data.slice(0, compact ? 8 : 12);
  const maxVal = Math.max(...items.map((d) => Math.max(0, d.value)), 1);
  const colors = getPalette(doc, theme);
  const barBase = theme.isDark ? theme.accent : colors[0] || theme.accent;

  return (
    <div
      className="relative flex h-full min-h-0 flex-col justify-between overflow-hidden rounded-[6px] border"
      style={{
        borderColor: theme.rule,
        backgroundColor: theme.surfaceAlt,
      }}
    >
      {/* Subtle architectural peak pill top-right */}
      {!compact && (
        <div
          className="absolute right-3 top-2.5 z-20 flex items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-[8.5px]"
          style={{
            backgroundColor: theme.isDark ? 'rgba(20,20,28,0.72)' : 'rgba(255,255,255,0.82)',
            borderColor: theme.rule,
            color: theme.ink,
          }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: barBase }} />
          <span style={{ color: theme.mutedInk }}>PEAK</span>
          <span className="font-semibold tabular-nums">{formatValue(maxVal, doc.unitPrefix, doc.unitSuffix)}</span>
        </div>
      )}

      {/* Horizontal subtle guide hairlines */}
      <div className="pointer-events-none absolute inset-x-3 top-10 bottom-12 z-0 flex flex-col justify-between">
        {[0, 1, 2].map((l) => (
          <div key={l} className="w-full border-t border-dashed" style={{ borderColor: theme.rule, opacity: 0.7 }} />
        ))}
      </div>

      {/* Bars */}
      <div className={`relative z-10 flex min-h-0 flex-1 items-end gap-1.5 px-3 ${isWide ? 'pt-9' : 'pt-12'}`}>
        {items.map((item, idx) => {
          const ratio = Math.max(0, item.value) / maxVal;
          const pct = Math.max(6, ratio * 92);
          const isPeak = item.value === maxVal;
          return (
            <div key={item.id || idx} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
              <span
                className="truncate font-mono text-[7.5px] font-medium tabular-nums"
                style={{ color: isPeak ? theme.ink : theme.mutedInk, fontWeight: isPeak ? 600 : 500 }}
              >
                {compact ? '' : formatCompactAxis(item.value)}
              </span>
              <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                style={{
                  height: `${pct}%`,
                  transformOrigin: 'bottom',
                  backgroundColor: barBase,
                  opacity: isPeak ? 0.96 : 0.42 + ratio * 0.42,
                }}
                transition={{ ...SPRINGS.datum, delay: idx * 0.025 }}
                className="w-full rounded-t-[2px]"
              />
            </div>
          );
        })}
      </div>

      {/* Clean horizontal axis baseline + label strip */}
      <div
        className="relative z-20 flex shrink-0 items-center gap-1.5 border-t px-3 py-1.5"
        style={{ borderColor: theme.rule, backgroundColor: theme.canvas }}
      >
        {items.map((item, idx) => {
          const shortLbl =
            item.label.length > 5 && item.initials
              ? item.initials
              : item.label.length > 5
              ? getInitials(item.label)
              : item.label.slice(0, 3);
          return (
            <span
              key={item.id || idx}
              className="min-w-0 flex-1 truncate text-center font-mono text-[7.5px] uppercase tracking-wide"
              style={{ color: theme.mutedInk }}
            >
              {shortLbl}
            </span>
          );
        })}
      </div>

      {/* Crisp layered vector mountain horizon footer (zero external image failures, sharp PDF export) */}
      <div className="pointer-events-none relative z-10 h-10 w-full shrink-0 overflow-hidden sm:h-11" style={{ backgroundColor: theme.canvas }}>
        <svg viewBox="0 0 400 54" className="h-full w-full" preserveAspectRatio="none">
          <path
            d="M 0 38 L 36 22 L 74 31 L 122 14 L 166 28 L 214 10 L 258 26 L 304 16 L 348 29 L 400 18 L 400 54 L 0 54 Z"
            fill={barBase}
            fillOpacity={theme.isDark ? 0.16 : 0.11}
          />
          <path
            d="M 0 44 L 48 30 L 96 40 L 148 22 L 198 37 L 246 21 L 296 36 L 346 26 L 400 38 L 400 54 L 0 54 Z"
            fill={barBase}
            fillOpacity={theme.isDark ? 0.28 : 0.2}
          />
          <path
            d="M 0 50 L 62 39 L 118 46 L 178 33 L 236 44 L 294 34 L 352 45 L 400 39 L 400 54 L 0 54 Z"
            fill={barBase}
            fillOpacity={theme.isDark ? 0.42 : 0.34}
          />
        </svg>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 03. Curved Arc Ribbon (True SVG textPath + Constant-Arc-Length Values)     */
/* -------------------------------------------------------------------------- */
export const CurvedArcChart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
  const uid = useId().replace(/:/g, '');
  const items = doc.data.slice(0, compact ? 7 : 10);
  const maxVal = Math.max(...items.map((d) => Math.max(0, d.value)), 1);
  const colors = getPalette(doc, theme);
  const primaryBase = colors[0] || theme.accent;

  const originX = 304;
  const originY = 278;
  const baseRadius = 246;
  const step = Math.min(20, 168 / Math.max(items.length, 1));
  const thickness = Math.max(9.5, step - 3.5);

  return (
    <div className="flex h-full min-h-0 w-full items-center justify-center overflow-hidden">
      <svg viewBox="0 0 348 314" className="h-full max-h-full w-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          {items.map((item, idx) => {
            const r = baseRadius - idx * step;
            const fraction = Math.max(0.24, Math.min(0.96, Math.max(0, item.value) / maxVal));
            const sweepDeg = fraction * 80;
            const endDeg = 180 + sweepDeg;
            const endRad = (endDeg * Math.PI) / 180;
            const endX = originX + r * Math.cos(endRad);
            const endY = originY + r * Math.sin(endRad);
            return (
              <path
                key={`tp-${idx}`}
                id={`arc-tp-${uid}-${idx}`}
                d={`M ${originX - r} ${originY} A ${r} ${r} 0 0 1 ${endX} ${endY}`}
              />
            );
          })}
        </defs>

        {/* Outer compass guide arc */}
        <path
          d={`M ${originX - baseRadius - 10} ${originY} A ${baseRadius + 10} ${baseRadius + 10} 0 0 1 ${originX} ${originY - baseRadius - 10}`}
          fill="none"
          stroke={theme.rule}
          strokeDasharray="2 4"
          strokeWidth="0.8"
        />

        {/* Subtle inner reference ring */}
        <path
          d={`M ${originX - (baseRadius - items.length * step + step * 0.4)} ${originY} A ${baseRadius - items.length * step + step * 0.4} ${baseRadius - items.length * step + step * 0.4} 0 0 1 ${originX} ${originY - (baseRadius - items.length * step + step * 0.4)}`}
          fill="none"
          stroke={theme.rule}
          strokeOpacity="0.6"
          strokeWidth="0.7"
        />

        {items.map((item, idx) => {
          const r = baseRadius - idx * step;
          const fraction = Math.max(0.24, Math.min(0.96, Math.max(0, item.value) / maxVal));
          const sweepDeg = fraction * 80;
          const endDeg = 180 + sweepDeg;
          const endRad = (endDeg * Math.PI) / 180;
          const endX = originX + r * Math.cos(endRad);
          const endY = originY + r * Math.sin(endRad);
          const startX = originX - r;
          const startY = originY;

          // Constant arc-length offset (in px) prevents inner-ring label collisions
          const arcLengthPx = (sweepDeg * Math.PI * r) / 180;
          const showInlineLabel = !compact && arcLengthPx > 52;
          const badgeR = Math.max(5.2, thickness * 0.46);
          const tipOffsetDeg = ((badgeR + 14) / r) * (180 / Math.PI);
          const tipRad = ((endDeg + tipOffsetDeg) * Math.PI) / 180;
          const tipX = originX + r * Math.cos(tipRad);
          const tipY = originY + r * Math.sin(tipRad);

          const badgeFill = idx === 0 ? colors[1] || theme.accent : colors[(idx + 1) % colors.length];
          const init = getInitials(item.label, item.initials);
          const strokeOpacity = Math.max(0.38, 0.96 - idx * 0.055);

          return (
            <g key={item.id || idx}>
              {/* Subtle background track */}
              <path
                d={`M ${startX} ${startY} A ${r} ${r} 0 0 1 ${originX} ${originY - r}`}
                fill="none"
                stroke={theme.rule}
                strokeOpacity="0.28"
                strokeWidth={thickness}
              />

              {/* Data ribbon */}
              <motion.path
                d={`M ${startX} ${startY} A ${r} ${r} 0 0 1 ${endX} ${endY}`}
                fill="none"
                stroke={primaryBase}
                strokeOpacity={strokeOpacity}
                strokeWidth={thickness}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, delay: idx * 0.035, ease: [0.16, 1, 0.3, 1] }}
              />

              {/* True curved textPath label seated cleanly inside the ribbon */}
              {showInlineLabel && (
                <text
                  fill="#ffffff"
                  fontSize={Math.max(5.5, Math.min(7.2, thickness * 0.46))}
                  fontWeight="500"
                  fontFamily="Inter, sans-serif"
                  letterSpacing="0.02em"
                >
                  <textPath
                    href={`#arc-tp-${uid}-${idx}`}
                    startOffset="89%"
                    textAnchor="end"
                    dominantBaseline="central"
                  >
                    {item.label.length > 13 ? item.label.slice(0, 12) + '…' : item.label}
                  </textPath>
                </text>
              )}

              {/* End monogram disc */}
              <circle
                cx={endX}
                cy={endY}
                r={badgeR}
                fill={badgeFill}
                stroke={theme.canvas}
                strokeWidth="1.2"
              />
              <text
                x={endX}
                y={endY + 0.3}
                textAnchor="middle"
                dominantBaseline="central"
                fill="#ffffff"
                fontSize={Math.max(4.4, badgeR * 0.66)}
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="600"
              >
                {init}
              </text>

              {/* Constant-offset tabular readout */}
              <text
                x={tipX}
                y={tipY + 0.3}
                textAnchor="middle"
                dominantBaseline="central"
                fill={theme.ink}
                fontSize="7.8"
                fontWeight="600"
                fontFamily="IBM Plex Mono, monospace"
              >
                {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
              </text>
            </g>
          );
        })}

        {/* Baseline axis rule */}
        <line
          x1={originX - baseRadius - 12}
          y1={originY + 12}
          x2={originX + 12}
          y2={originY + 12}
          stroke={theme.rule}
          strokeWidth="0.9"
        />
        <text x={originX - baseRadius - 12} y={originY + 25} fill={theme.mutedInk} fontSize="8" fontFamily="IBM Plex Mono, monospace" letterSpacing="0.05em">
          RANK 01 → {String(items.length).padStart(2, '0')}
        </text>
        <text x={originX + 12} y={originY + 25} textAnchor="end" fill={theme.mutedInk} fontSize="8" fontFamily="IBM Plex Mono, monospace" letterSpacing="0.05em">
          MAX {formatValue(maxVal, doc.unitPrefix, doc.unitSuffix)}
        </text>
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 04. 100-Square Waffle Matrix (Crisp Architectural Proportion Grid)         */
/* -------------------------------------------------------------------------- */
export const Waffle100Chart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
  const isWide = doc.aspect === '16:9';
  const colors = getPalette(doc, theme);
  const rawItems = doc.data.slice(0, 6);
  const counts = allocateTo100(rawItems.map((d) => d.value));

  const cells: { color: string; label: string }[] = [];
  rawItems.forEach((item, idx) => {
    const c = item.color || colors[idx % colors.length];
    for (let i = 0; i < counts[idx]; i++) {
      cells.push({ color: c, label: item.label });
    }
  });

  const primaryPct = counts[0] ?? 0;
  const secondaryPct = 100 - primaryPct;
  const cellSize = 18;
  const gap = 3;
  const gridPx = cellSize * 10 + gap * 9;

  return (
    <div className="grid h-full min-h-0 grid-cols-[1fr_1.05fr] items-center gap-4 overflow-hidden">
      <div className="flex min-h-0 flex-col justify-center gap-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="border-t-2 pt-1.5" style={{ borderColor: rawItems[0]?.color || colors[0] }}>
            <div
              className="font-display-expanded font-bold tracking-tight tabular-nums leading-none"
              style={{ color: theme.ink, fontSize: compact ? '1.35rem' : '1.75rem' }}
            >
              {primaryPct}%
            </div>
            <div className="mt-1 truncate font-mono text-[8.5px]" style={{ color: theme.mutedInk }}>
              {rawItems[0]?.label || 'Primary Share'}
            </div>
          </div>
          <div className="border-t-2 pt-1.5" style={{ borderColor: theme.rule }}>
            <div
              className="font-display-expanded font-bold tracking-tight tabular-nums leading-none"
              style={{ color: theme.secondaryInk, fontSize: compact ? '1.35rem' : '1.75rem' }}
            >
              {secondaryPct}%
            </div>
            <div className="mt-1 truncate font-mono text-[8.5px]" style={{ color: theme.mutedInk }}>
              All other shares
            </div>
          </div>
        </div>

        <div className="flex flex-col border-t" style={{ borderColor: theme.rule }}>
          {rawItems.map((item, idx) => {
            const c = item.color || colors[idx % colors.length];
            return (
              <div
                key={item.id || idx}
                className="flex items-center justify-between gap-2 border-b py-1 last:border-b-0"
                style={{ borderColor: theme.rule }}
              >
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: c }} />
                  <span className="truncate font-ui text-[9.5px]" style={{ color: theme.secondaryInk }}>
                    {item.label}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[9.5px] font-semibold tabular-nums" style={{ color: theme.ink }}>
                  {counts[idx]}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex h-full min-h-0 w-full items-center justify-center">
        <svg
          viewBox={`0 0 ${gridPx} ${gridPx}`}
          className="h-full max-h-[260px] w-full max-w-[260px]"
          preserveAspectRatio="xMidYMid meet"
        >
          {cells.map((cell, idx) => {
            const col = idx % 10;
            const row = Math.floor(idx / 10);
            const x = col * (cellSize + gap);
            const y = row * (cellSize + gap);
            return (
              <motion.rect
                key={idx}
                x={x}
                y={y}
                width={cellSize}
                height={cellSize}
                rx={2.5}
                fill={cell.color}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.16, delay: idx * 0.002 }}
              >
                <title>{cell.label}</title>
              </motion.rect>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 05. Dual Spline + Hero Stat (Auto-Sized Pill Callout, Soft Area Gradient)  */
/* -------------------------------------------------------------------------- */
export const DualSplineKpiChart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
  const uid = useId().replace(/:/g, '');
  const s = doc.series;
  const fallbackLabels = doc.data.map((d) => d.label.slice(0, 6));
  const fallbackP = doc.data.map((d) => d.value);
  const labels = s.labels.length >= 2 ? s.labels : fallbackLabels;
  const pVals = s.primary.length >= 2 ? s.primary : fallbackP;
  const len = Math.min(labels.length, pVals.length);
  const safeLabels = labels.slice(0, len);
  const safeP = pVals.slice(0, len);
  const safeQ = safeP.map((v, i) =>
    s.secondary[i] !== undefined ? s.secondary[i] : Math.round(v * 0.72 + i * 2)
  );
  const maxVal = Math.max(...safeP, ...safeQ, 1) * 1.22;
  const colors = getPalette(doc, theme);
  const c1 = colors[0] || theme.accent;
  const c2 = theme.isDark ? theme.mutedInk : colors[2] || '#8f9a97';

  const w = 368;
  const h = 212;
  const padL = 26;
  const padR = 40;
  const padTop = 24;
  const padBot = 28;
  const mapPoints = (arr: number[]) =>
    arr.map((v, i) => ({
      x: padL + (i / Math.max(arr.length - 1, 1)) * (w - padL - padR),
      y: h - padBot - (Math.max(0, v) / maxVal) * (h - padTop - padBot),
      v,
    }));

  const pts1 = mapPoints(safeP);
  const pts2 = mapPoints(safeQ);
  const line1 = smoothPath(pts1);
  const line2 = smoothPath(pts2);
  const area1 = `${line1} L ${pts1[pts1.length - 1].x} ${h - padBot} L ${pts1[0].x} ${h - padBot} Z`;
  const last1 = pts1[pts1.length - 1];
  const lastLabel = formatValue(last1?.v ?? 0, doc.unitPrefix, doc.unitSuffix);
  const pillW = Math.max(30, lastLabel.length * 6.2 + 12);

  return (
    <div className="grid h-full min-h-0 grid-cols-[1.6fr_1fr] items-stretch gap-4 overflow-hidden">
      <div className="flex min-h-0 flex-col justify-between">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-full max-h-[260px] w-full" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id={`spline-fill-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={c1} stopOpacity={theme.isDark ? '0.24' : '0.14'} />
              <stop offset="100%" stopColor={c1} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Horizontal hairline grid */}
          {[0, 0.33, 0.66, 1].map((f) => {
            const y = h - padBot - f * (h - padTop - padBot);
            return (
              <g key={f}>
                <line x1={padL} y1={y} x2={w - padR} y2={y} stroke={theme.rule} strokeWidth="0.7" strokeDasharray={f === 0 ? undefined : '2 3'} />
                {f > 0 && (
                  <text x={padL - 5} y={y + 2.5} textAnchor="end" fill={theme.mutedInk} fontSize="6.8" fontFamily="IBM Plex Mono, monospace">
                    {formatCompactAxis(f * maxVal)}
                  </text>
                )}
              </g>
            );
          })}

          {safeLabels.map((lbl, i) => {
            const x = padL + (i / Math.max(safeLabels.length - 1, 1)) * (w - padL - padR);
            return (
              <text key={i} x={x} y={h - 9} textAnchor="middle" fill={theme.mutedInk} fontSize="7.2" fontFamily="IBM Plex Mono, monospace">
                {lbl.slice(0, 6)}
              </text>
            );
          })}

          <path d={area1} fill={`url(#spline-fill-${uid})`} />
          <motion.path d={line2} fill="none" stroke={c2} strokeWidth="1.8" strokeDasharray="4 3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.65 }} />
          <motion.path d={line1} fill="none" stroke={c1} strokeWidth="2.4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.75, delay: 0.08 }} />

          {pts1.slice(0, -1).map((p, i) => (
            <circle key={`p-${i}`} cx={p.x} cy={p.y} r="2.4" fill={theme.canvas} stroke={c1} strokeWidth="1.5" />
          ))}

          {last1 && (
            <g>
              <circle cx={last1.x} cy={last1.y} r="4.5" fill={c1} stroke={theme.canvas} strokeWidth="1.5" />
              <rect
                x={Math.min(w - pillW - 2, last1.x - pillW / 2)}
                y={Math.max(4, last1.y - 24)}
                width={pillW}
                height={17}
                rx="8.5"
                fill={theme.ink}
              />
              <text
                x={Math.min(w - pillW / 2 - 2, last1.x)}
                y={Math.max(4, last1.y - 24) + 11.2}
                textAnchor="middle"
                fill={theme.canvas}
                fontSize="7.8"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="600"
              >
                {lastLabel}
              </text>
            </g>
          )}
        </svg>

        <div className="mt-1 flex items-center justify-center gap-5 font-mono text-[9.5px]" style={{ color: theme.secondaryInk }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-[2px] w-4 rounded-full" style={{ backgroundColor: c1 }} />
            {s.primaryName || 'Current'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-[2px] w-4 border-t border-dashed" style={{ borderColor: c2 }} />
            {s.secondaryName || 'Prior'}
          </span>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRINGS.sheet}
        className="flex flex-col items-center justify-center rounded-[8px] border-t-2 p-4 text-center"
        style={{
          backgroundColor: theme.highlightBg,
          color: theme.highlightInk,
          borderColor: c1,
        }}
      >
        <div
          className="font-display-expanded font-bold tracking-[-0.03em] tabular-nums leading-none"
          style={{ fontSize: compact ? '1.6rem' : 'clamp(1.75rem, 3.2vw, 2.6rem)' }}
        >
          {doc.heroStatValue || '+200%'}
        </div>
        <div className="mt-2 font-mono text-[9.5px] font-semibold uppercase tracking-[0.08em] opacity-85">
          {doc.heroStatLabel || 'YOY Growth'}
        </div>
        {!compact && (
          <p className="mt-2 max-w-[16ch] font-ui text-[10.5px] leading-snug opacity-80">
            {doc.heroStatNote || 'Sustained acceleration across key cohorts.'}
          </p>
        )}
      </motion.div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 06. Comparison Growth Curves (Auto De-Collision, Wide Label Margin)        */
/* -------------------------------------------------------------------------- */
export const ComparisonCurveChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const uid = useId().replace(/:/g, '');
  const s = doc.series;
  const pVals = s.primary.length >= 2 ? s.primary : [5, 8, 12, 19, 28, 36, 44];
  const qVals = pVals.map((v, i) =>
    s.secondary[i] !== undefined ? s.secondary[i] : Math.max(1, Math.round(v * 0.86))
  );
  const maxVal = Math.max(...pVals, ...qVals, 1) * 1.18;
  const colors = getPalette(doc, theme);
  const c1 = colors[0] || theme.accent;
  const c2 = colors[1] || '#d95022';

  const w = 340;
  const h = 196;
  const padL = 10;
  const padR = 88;
  const padY = 24;
  const mapPts = (arr: number[]) =>
    arr.map((v, i) => ({
      x: padL + (i / Math.max(arr.length - 1, 1)) * (w - padL - padR),
      y: h - padY - (Math.max(0, v) / maxVal) * (h - padY * 2),
      v,
    }));

  const pts1 = mapPts(pVals);
  const pts2 = mapPts(qVals);
  const path1 = smoothPath(pts1);
  const path2 = smoothPath(pts2);
  const area1 = `${path1} L ${pts1[pts1.length - 1].x} ${h - padY} L ${pts1[0].x} ${h - padY} Z`;
  const end1 = pts1[pts1.length - 1];
  const end2 = pts2[pts2.length - 1];

  // Auto de-collide vertical endpoint label positions and clamp within canvas
  let label1Y = end1.y;
  let label2Y = end2.y;
  const minGap = 32;
  if (Math.abs(label1Y - label2Y) < minGap) {
    const mid = (label1Y + label2Y) / 2;
    if (label1Y <= label2Y) {
      label1Y = Math.max(padY + 6, mid - minGap / 2);
      label2Y = Math.min(h - padY - 6, label1Y + minGap);
    } else {
      label2Y = Math.max(padY + 6, mid - minGap / 2);
      label1Y = Math.min(h - padY - 6, label2Y + minGap);
    }
  }

  return (
    <div className="grid h-full min-h-0 grid-cols-[0.76fr_1.45fr] items-center gap-5 overflow-hidden">
      <div className="space-y-4">
        <div className="border-t-2 pt-2.5" style={{ borderColor: c1 }}>
          <div className="font-display-expanded text-2xl font-bold tracking-tight tabular-nums leading-none sm:text-3xl" style={{ color: theme.ink }}>
            {doc.heroStatValue || '80%'}
          </div>
          <p className="mt-1.5 font-ui text-[10.5px] leading-snug" style={{ color: theme.secondaryInk }}>
            {doc.heroStatLabel || 'Matched or outperformed baseline outcomes.'}
          </p>
        </div>
        <div className="border-t pt-2.5" style={{ borderColor: theme.rule }}>
          <div className="font-display-expanded text-xl font-bold tracking-tight tabular-nums leading-none sm:text-2xl" style={{ color: theme.ink }}>
            {formatValue(doc.data[0]?.value ?? 98, '', doc.unitSuffix || '%')}
          </div>
          <p className="mt-1.5 font-ui text-[10.5px] leading-snug" style={{ color: theme.secondaryInk }}>
            {doc.heroStatNote || 'Preferred convenience and continuity.'}
          </p>
        </div>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="h-full max-h-[250px] w-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id={`cmp-fade-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c1} stopOpacity={theme.isDark ? '0.24' : '0.15'} />
            <stop offset="100%" stopColor={c1} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 0.33, 0.66, 1].map((f) => (
          <line
            key={f}
            x1={padL}
            y1={h - padY - f * (h - padY * 2)}
            x2={w - padR}
            y2={h - padY - f * (h - padY * 2)}
            stroke={theme.rule}
            strokeDasharray={f === 0 ? undefined : '2 3'}
            strokeWidth="0.7"
          />
        ))}
        <path d={area1} fill={`url(#cmp-fade-${uid})`} />
        <motion.path d={path2} fill="none" stroke={c2} strokeWidth="2.1" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />
        <motion.path d={path1} fill="none" stroke={c1} strokeWidth="2.6" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: 0.08 }} />

        {/* Subtle leader lines to endpoint labels */}
        <line x1={end1.x + 4} y1={end1.y} x2={end1.x + 12} y2={label1Y} stroke={c1} strokeOpacity="0.45" strokeWidth="0.9" />
        <line x1={end2.x + 4} y1={end2.y} x2={end2.x + 12} y2={label2Y} stroke={c2} strokeOpacity="0.45" strokeWidth="0.9" />
        <circle cx={end1.x} cy={end1.y} r="3.8" fill={c1} stroke={theme.canvas} strokeWidth="1.2" />
        <circle cx={end2.x} cy={end2.y} r="3.4" fill={c2} stroke={theme.canvas} strokeWidth="1.2" />

        <text x={end1.x + 15} y={label1Y + 1} fill={c1} fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {formatValue(end1.v, doc.unitPrefix, doc.unitSuffix)}
        </text>
        <text x={end1.x + 15} y={label1Y + 11} fill={theme.mutedInk} fontSize="7" fontFamily="Inter, sans-serif">
          {(s.primaryName || 'Series A').slice(0, 14)}
        </text>
        <text x={end2.x + 15} y={label2Y + 1} fill={c2} fontSize="10" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {formatValue(end2.v, doc.unitPrefix, doc.unitSuffix)}
        </text>
        <text x={end2.x + 15} y={label2Y + 11} fill={theme.mutedInk} fontSize="7" fontFamily="Inter, sans-serif">
          {(s.secondaryName || 'Series B').slice(0, 14)}
        </text>

        <text x={padL} y={h - 6} fill={theme.mutedInk} fontSize="7.4" fontFamily="IBM Plex Mono, monospace">
          {s.labels[0] || 'Start'}
        </text>
        <text x={w - padR} y={h - 6} textAnchor="end" fill={theme.mutedInk} fontSize="7.4" fontFamily="IBM Plex Mono, monospace">
          {s.labels[s.labels.length - 1] || 'End'}
        </text>
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 07. Waves of Disruption Area (Generous Headroom, Sleek Editorial Pin)      */
/* -------------------------------------------------------------------------- */
export const WavesAreaChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const uid = useId().replace(/:/g, '');
  const s = doc.series;
  const labels = s.labels.length >= 2 ? s.labels : ['1995', '1998', '2001', '2004', '2007', '2010'];
  const pVals = s.primary.length >= 2 ? s.primary : [15, 19, 14, 7, 2, 0.4];
  const qVals = pVals.map((_, i) =>
    s.secondary[i] !== undefined ? s.secondary[i] : [0.5, 4, 11, 22, 27, 21][i] ?? 10
  );
  const maxVal = Math.max(...pVals, ...qVals, 1) * 1.15;
  const colors = getPalette(doc, theme);
  const c1 = colors[1] || '#d95022';
  const c2 = theme.isDark ? '#8fd3c8' : colors[0] || '#0e4c56';

  const w = 440;
  const h = 236;
  const padX = 14;
  const padR = 34;
  const padTop = 50;
  const padBot = 24;
  const baseY = h - padBot;

  const mapPts = (arr: number[]) =>
    arr.map((v, i) => ({
      x: padX + (i / Math.max(arr.length - 1, 1)) * (w - padX - padR),
      y: baseY - (Math.max(0, v) / maxVal) * (baseY - padTop),
    }));

  const pts1 = mapPts(pVals);
  const pts2 = mapPts(qVals);
  const line1 = smoothPath(pts1);
  const line2 = smoothPath(pts2);
  const area1 = `${line1} L ${pts1[pts1.length - 1].x} ${baseY} L ${pts1[0].x} ${baseY} Z`;
  const area2 = `${line2} L ${pts2[pts2.length - 1].x} ${baseY} L ${pts2[0].x} ${baseY} Z`;

  const pinIdx = Math.min(pts2.length - 2, Math.max(1, Math.floor(pts2.length * 0.68)));
  const pinPt = pts2[pinIdx];
  const boxW = 204;
  const boxX = pinPt ? Math.max(padX, Math.min(w - padR - boxW, pinPt.x - boxW / 2)) : padX;
  const wrapped = wrapText(doc.annotationText || 'Key inflection reshaping the curve.', 38, 2);

  // Pick up to 5 evenly spaced X-axis labels
  const stepIdx = Math.max(1, Math.ceil((labels.length - 1) / 4));
  const tickIndices = labels
    .map((_, i) => i)
    .filter((i) => i === 0 || i === labels.length - 1 || i % stepIdx === 0);

  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-2 overflow-hidden">
      <div className="flex flex-wrap items-center gap-5 font-mono text-[9.5px]" style={{ color: theme.secondaryInk }}>
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c1 }} />
          {s.primaryName || 'Wave A'}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c2 }} />
          {s.secondaryName || 'Wave B'}
        </span>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="h-full max-h-[280px] w-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id={`wave-a-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c1} stopOpacity="0.46" />
            <stop offset="100%" stopColor={c1} stopOpacity="0.03" />
          </linearGradient>
          <linearGradient id={`wave-b-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c2} stopOpacity="0.44" />
            <stop offset="100%" stopColor={c2} stopOpacity="0.03" />
          </linearGradient>
        </defs>

        {[0, 0.33, 0.66, 1].map((f) => {
          const y = baseY - f * (baseY - padTop);
          return (
            <g key={f}>
              <line x1={padX} y1={y} x2={w - padR} y2={y} stroke={theme.rule} strokeWidth="0.65" strokeDasharray={f === 0 ? undefined : '2 3'} />
              <text x={w - padR + 6} y={y + 2.5} fill={theme.mutedInk} fontSize="6.8" fontFamily="IBM Plex Mono, monospace">
                {formatCompactAxis(f * maxVal)}
              </text>
            </g>
          );
        })}

        <path d={area1} fill={`url(#wave-a-${uid})`} />
        <path d={area2} fill={`url(#wave-b-${uid})`} />
        <motion.path d={line1} fill="none" stroke={c1} strokeWidth="1.9" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />
        <motion.path d={line2} fill="none" stroke={c2} strokeWidth="2.1" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: 0.08 }} />

        {pinPt && doc.settings.showAnnotations && (
          <g>
            <line x1={pinPt.x} y1={baseY} x2={pinPt.x} y2={38} stroke={theme.ink} strokeOpacity="0.35" strokeWidth="0.9" strokeDasharray="2 2" />
            <circle cx={pinPt.x} cy={pinPt.y} r="3.4" fill={theme.canvas} stroke={c2} strokeWidth="1.6" />
            <rect
              x={boxX}
              y={5}
              width={boxW}
              height={wrapped[1] ? 30 : 20}
              rx="4"
              fill={theme.surfaceAlt}
              stroke={theme.rule}
              strokeWidth="0.9"
            />
            <text
              x={boxX + boxW / 2}
              y={wrapped[1] ? 16.5 : 17.5}
              textAnchor="middle"
              fill={theme.ink}
              fontSize="7.2"
              fontWeight="500"
              fontFamily="Inter, sans-serif"
            >
              {wrapped[0]}
            </text>
            {wrapped[1] && (
              <text x={boxX + boxW / 2} y={27} textAnchor="middle" fill={theme.secondaryInk} fontSize="6.9" fontFamily="Inter, sans-serif">
                {wrapped[1]}
              </text>
            )}
          </g>
        )}

        {tickIndices.map((idx) => {
          const x = padX + (idx / Math.max(labels.length - 1, 1)) * (w - padX - padR);
          const anchor = idx === 0 ? 'start' : idx === labels.length - 1 ? 'end' : 'middle';
          return (
            <text key={idx} x={x} y={h - 6} textAnchor={anchor} fill={theme.mutedInk} fontSize="7.4" fontFamily="IBM Plex Mono, monospace">
              {labels[idx]}
            </text>
          );
        })}
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 08. Pictogram Cohort Grid (Sleek Minimal Glyphs, 20×5 on 16:9 Wide!)       */
/* -------------------------------------------------------------------------- */
export const PictogramGridChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const isWide = doc.aspect === '16:9';
  const colors = getPalette(doc, theme);
  const rawItems = doc.data.slice(0, 4);
  const counts = allocateTo100(rawItems.map((d) => d.value));

  const cells: string[] = [];
  rawItems.forEach((item, idx) => {
    const c = item.color || colors[idx % colors.length];
    for (let i = 0; i < counts[idx]; i++) cells.push(c);
  });

  return (
    <div className={`grid h-full min-h-0 items-center gap-5 overflow-hidden ${isWide ? 'grid-cols-[0.68fr_1.52fr]' : 'grid-cols-[0.76fr_1.4fr]'}`}>
      <div className="flex flex-col gap-3">
        <div className="border-t-2 pt-2" style={{ borderColor: rawItems[0]?.color || colors[0] }}>
          <div className="font-display-expanded text-3xl font-bold tracking-tight tabular-nums leading-none sm:text-4xl" style={{ color: theme.ink }}>
            {counts[0] ?? 0}%
          </div>
          <p className="mt-1.5 font-ui text-[10.5px] leading-snug" style={{ color: theme.secondaryInk }}>
            {doc.heroStatLabel || rawItems[0]?.label || 'Primary share of total cohort.'}
          </p>
        </div>

        <div className="flex flex-col border-t" style={{ borderColor: theme.rule }}>
          {rawItems.map((item, idx) => (
            <div
              key={item.id || idx}
              className="flex items-center justify-between gap-2 border-b py-1.5 text-[10px] last:border-b-0"
              style={{ borderColor: theme.rule }}
            >
              <span className="flex min-w-0 items-center gap-1.5" style={{ color: theme.secondaryInk }}>
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: item.color || colors[idx % colors.length] }} />
                <span className="truncate">{item.label}</span>
              </span>
              <span className="shrink-0 font-mono font-semibold tabular-nums" style={{ color: theme.ink }}>
                {counts[idx]}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <div
        className={`mx-auto grid w-full items-center ${isWide ? 'max-w-[360px] grid-cols-20 gap-x-[2px] gap-y-2' : 'max-w-[260px] grid-cols-10 gap-x-1 gap-y-1.5'}`}
      >
        {cells.map((color, idx) => (
          <motion.svg
            key={idx}
            viewBox="0 0 12 20"
            className={`mx-auto ${isWide ? 'h-5 w-3' : 'h-[19px] w-[12px]'}`}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, delay: idx * 0.0018 }}
          >
            <circle cx="6" cy="3.6" r="2.6" fill={color} />
            <rect x="2.6" y="7.5" width="6.8" height="10.8" rx="3.2" fill={color} />
          </motion.svg>
        ))}
      </div>
    </div>
  );
};
