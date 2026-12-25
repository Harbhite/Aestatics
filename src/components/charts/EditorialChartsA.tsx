import React from 'react';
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
  let remainder = 100 - floors.reduce((a, b) => a + b, 0);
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
    const remaining = words.slice(lines.join(' ').split(/\s+/).filter(Boolean).length).join(' ');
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

/* -------------------------------------------------------------------------- */
/* 01. Guilloché Ranked Ledger (Forbes Billionaires Style)                    */
/* -------------------------------------------------------------------------- */
export const GuillocheRankChart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
  const isWide = doc.aspect === '16:9';
  const maxRows = compact ? 4 : isWide ? 4 : 6;
  const rows = doc.data.slice(0, maxRows);
  const colors = getPalette(doc, theme);
  const waveStroke = theme.isDark ? 'rgba(160, 215, 209, 0.25)' : 'rgba(65, 118, 72, 0.34)';

  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-2 overflow-hidden">
      {rows.map((item, idx) => {
        const initials = (
          item.initials ||
          item.label
            .split(/\s+/)
            .map((w) => w[0])
            .slice(0, 2)
            .join('')
        ).toUpperCase();
        const badgeColor = colors[idx % colors.length];
        return (
          <motion.div
            key={item.id || idx}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRINGS.datum, delay: idx * 0.03 }}
            className="flex min-h-0 flex-1 items-center gap-3 border-b pb-1.5 last:border-b-0 last:pb-0"
            style={{ borderColor: theme.rule }}
          >
            <div
              className="relative flex shrink-0 items-center justify-center overflow-hidden border"
              style={{
                width: compact || isWide ? 54 : 74,
                height: compact || isWide ? 40 : 52,
                borderColor: theme.rule,
                backgroundColor: theme.isDark ? theme.surface : '#eef3ee',
              }}
            >
              <svg viewBox="0 0 100 70" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
                {[0, 1, 2, 3, 4, 5].map((w) => (
                  <path
                    key={w}
                    d={`M -10 ${10 + w * 11} Q 15 ${-2 + w * 11}, 40 ${12 + w * 11} T 90 ${10 + w * 11} T 130 ${12 + w * 11}`}
                    fill="none"
                    stroke={waveStroke}
                    strokeWidth="0.9"
                  />
                ))}
                {[0, 1, 2, 3, 4, 5].map((w) => (
                  <path
                    key={`b-${w}`}
                    d={`M -10 ${16 + w * 11} Q 18 ${28 + w * 11}, 46 ${14 + w * 11} T 98 ${16 + w * 11} T 130 ${14 + w * 11}`}
                    fill="none"
                    stroke={waveStroke}
                    strokeWidth="0.8"
                  />
                ))}
              </svg>
              <span
                className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full font-editorial-italic text-sm font-medium text-white"
                style={{ backgroundColor: badgeColor }}
              >
                {initials}
              </span>
              <span
                className="absolute left-1 top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full font-mono text-[8px] font-semibold"
                style={{ backgroundColor: theme.ink, color: theme.canvas }}
              >
                {idx + 1}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div
                className="truncate font-editorial-italic leading-tight"
                style={{ color: theme.ink, fontSize: compact ? 15 : isWide ? 18 : 21 }}
              >
                {item.label}
              </div>
              <div className="truncate font-sans text-[11px]" style={{ color: theme.mutedInk }}>
                {item.sublabel || item.group || 'Ranked entry'}
              </div>
            </div>

            <div className="shrink-0 text-right">
              <div
                className="font-display-expanded font-semibold tracking-tight tabular-nums"
                style={{ color: theme.ink, fontSize: compact ? 16 : isWide ? 20 : 24 }}
              >
                {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
              </div>
              {item.delta && (
                <div
                  className="mt-0.5 inline-flex items-center px-1.5 py-0.5 font-mono text-[9.5px] font-medium tabular-nums"
                  style={{
                    backgroundColor: item.delta.trim().startsWith('-') ? '#a33327' : '#3a6f33',
                    color: '#ffffff',
                  }}
                >
                  {item.delta}
                </div>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 02. Horizon Photo Bar (Cappadocia Solar Yellow Style — Export-Safe)        */
/* -------------------------------------------------------------------------- */
export const HorizonBarChart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
  const items = doc.data.slice(0, compact ? 8 : 12);
  const maxVal = Math.max(...items.map((d) => Math.max(0, d.value)), 1);
  const barColor = theme.isDark ? theme.accent : '#f5c72c';

  return (
    <div
      className="relative flex h-full min-h-[210px] flex-col justify-between overflow-hidden rounded-[8px] border"
      style={{
        borderColor: theme.rule,
        backgroundColor: theme.isDark ? '#1c1b22' : '#f7f3ea',
      }}
    >
      {/* Comparison roundels top-right */}
      {!compact && (
        <div className="absolute right-3 top-3 z-20 flex items-center gap-2">
          <div
            className="flex h-11 w-11 flex-col items-center justify-center rounded-full border text-center"
            style={{ backgroundColor: barColor, borderColor: 'rgba(20,20,28,0.18)', color: '#14141c' }}
          >
            <span className="font-mono text-[7px] font-semibold">PEAK</span>
            <span className="font-mono text-[9px] font-bold tabular-nums leading-none">
              {formatValue(maxVal, doc.unitPrefix, doc.unitSuffix)}
            </span>
          </div>
          <div
            className="flex h-10 w-10 flex-col items-center justify-center rounded-full border text-center"
            style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.rule, color: theme.ink }}
          >
            <span className="font-mono text-[7px]">N</span>
            <span className="font-mono text-[9px] font-semibold tabular-nums leading-none">{items.length}</span>
          </div>
        </div>
      )}

      {/* Bars positioned cleanly above horizon line */}
      <div className="relative z-10 flex flex-1 items-end gap-1.5 px-3 pt-14">
        {items.map((item, idx) => {
          const pct = Math.max(14, (Math.max(0, item.value) / maxVal) * 86);
          return (
            <div key={item.id || idx} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
              <span
                className="truncate font-mono text-[8.5px] font-semibold tabular-nums"
                style={{ color: theme.ink }}
              >
                {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
              </span>
              <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                style={{
                  height: `${pct}%`,
                  transformOrigin: 'bottom',
                  backgroundColor: barColor,
                }}
                transition={{ ...SPRINGS.datum, delay: idx * 0.025 }}
                className="relative flex w-full items-start justify-center rounded-t-[2px] pt-1"
              >
                <span
                  className="font-sans text-[8px] font-semibold uppercase"
                  style={{
                    color: '#2c250a',
                    writingMode: items.length > 6 ? 'vertical-rl' : 'horizontal-tb',
                    transform: items.length > 6 ? 'rotate(180deg)' : undefined,
                  }}
                >
                  {item.label.slice(0, 6)}
                </span>
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Crisp mountain silhouette footer (no mix-blend glitch during export!) */}
      <div className="pointer-events-none relative z-20 -mt-5 h-16 w-full shrink-0 overflow-hidden">
        <img
          src="/src/assets/images/collage_editorial_mountains_1798158004224.jpg"
          alt="Limestone rock formations horizon"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-bottom"
          style={{ opacity: 0.92 }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: theme.isDark
              ? 'linear-gradient(to top, rgba(20,20,28,0.75), transparent 65%)'
              : 'linear-gradient(to bottom, rgba(247,243,234,0.6), transparent 40%, rgba(20,20,28,0.28) 100%)',
          }}
        />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 03. Curved Arc Ribbon (Fixed Tangent Label Math & Aspect Scaling)          */
/* -------------------------------------------------------------------------- */
export const CurvedArcChart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
  const items = doc.data.slice(0, compact ? 7 : 10);
  const maxVal = Math.max(...items.map((d) => Math.max(0, d.value)), 1);
  const colors = getPalette(doc, theme);
  const primaryFill = theme.isDark ? '#2c6e79' : colors[0] || '#0e4c56';

  const originX = 296;
  const originY = 276;
  const baseRadius = 246;
  const step = Math.min(20, 162 / Math.max(items.length, 1));
  const thickness = Math.max(9, step - 3);

  return (
    <div className="flex h-full min-h-0 w-full items-center justify-center overflow-hidden">
      <svg viewBox="0 0 340 310" className="h-full max-h-full w-full" preserveAspectRatio="xMidYMid meet">
        {/* Outer guide arc */}
        <path
          d={`M ${originX - baseRadius - 8} ${originY} A ${baseRadius + 8} ${baseRadius + 8} 0 0 1 ${originX} ${originY - baseRadius - 8}`}
          fill="none"
          stroke={theme.rule}
          strokeDasharray="3 4"
          strokeWidth="0.9"
        />

        {items.map((item, idx) => {
          const r = baseRadius - idx * step;
          const fraction = Math.max(0.22, Math.min(0.98, Math.max(0, item.value) / maxVal));
          const sweepDeg = fraction * 84;
          const endDeg = 180 + sweepDeg;
          const endRad = (endDeg * Math.PI) / 180;
          const endX = originX + r * Math.cos(endRad);
          const endY = originY + r * Math.sin(endRad);
          const startX = originX - r;
          const startY = originY;

          // Keep text comfortably inside ribbon & right-side-up along arc tangent
          const textDeg = 180 + Math.max(9, sweepDeg - 9);
          const textRad = (textDeg * Math.PI) / 180;
          const labelX = originX + r * Math.cos(textRad);
          const labelY = originY + r * Math.sin(textRad);
          const tangentRot = textDeg - 270;

          const tipRad = ((endDeg + Math.max(5.5, 11 - idx * 0.45)) * Math.PI) / 180;
          const tipX = originX + r * Math.cos(tipRad);
          const tipY = originY + r * Math.sin(tipRad);

          const badgeFill = idx === 0 ? colors[1] || '#d95022' : colors[(idx + 1) % colors.length];
          const init = (item.initials || item.label.slice(0, 2)).toUpperCase();

          return (
            <g key={item.id || idx}>
              <motion.path
                d={`M ${startX} ${startY} A ${r} ${r} 0 0 1 ${endX} ${endY}`}
                fill="none"
                stroke={primaryFill}
                strokeOpacity={Math.max(0.55, 1 - idx * 0.04)}
                strokeWidth={thickness}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, delay: idx * 0.035, ease: [0.16, 1, 0.3, 1] }}
              />
              {!compact && (
                <text
                  x={labelX}
                  y={labelY + 2.4}
                  textAnchor="end"
                  fill="#ffffff"
                  fontSize={Math.max(5.5, Math.min(7.5, thickness * 0.5))}
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                  transform={`rotate(${tangentRot}, ${labelX}, ${labelY})`}
                >
                  {item.label.length > 10 ? item.label.slice(0, 9) + '…' : item.label}
                </text>
              )}
              <circle
                cx={endX}
                cy={endY}
                r={Math.max(5, thickness * 0.48)}
                fill={badgeFill}
                stroke={theme.canvas}
                strokeWidth="1.2"
              />
              <text
                x={endX}
                y={endY + 2.2}
                textAnchor="middle"
                fill="#ffffff"
                fontSize={Math.max(4.4, thickness * 0.32)}
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="700"
              >
                {init.slice(0, 2)}
              </text>
              <text
                x={tipX}
                y={tipY + 2.4}
                textAnchor="middle"
                fill={theme.ink}
                fontSize="7.4"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
              </text>
            </g>
          );
        })}

        <line
          x1={originX - baseRadius - 12}
          y1={originY + 8}
          x2={originX + 10}
          y2={originY + 8}
          stroke={theme.rule}
          strokeWidth="1"
        />
        <text x={originX - baseRadius - 12} y={originY + 21} fill={theme.mutedInk} fontSize="7" fontFamily="IBM Plex Mono, monospace">
          RANK 1 → {items.length}
        </text>
        <text x={originX + 10} y={originY + 21} textAnchor="end" fill={theme.mutedInk} fontSize="7" fontFamily="IBM Plex Mono, monospace">
          MAX {formatValue(maxVal, doc.unitPrefix, doc.unitSuffix)}
        </text>
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 04. 100-Square Waffle Matrix (Exact Largest-Remainder 100 Squares)         */
/* -------------------------------------------------------------------------- */
export const Waffle100Chart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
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

  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-3 overflow-hidden">
      <div className="grid grid-cols-2 gap-4 shrink-0">
        <div className="border-b pb-1" style={{ borderColor: theme.ink }}>
          <div className="font-display-expanded text-2xl font-bold tabular-nums sm:text-3xl" style={{ color: theme.ink }}>
            {primaryPct}%
          </div>
          <div className="truncate font-mono text-[10px]" style={{ color: theme.mutedInk }}>
            {rawItems[0]?.label || 'Primary Share'}
          </div>
        </div>
        <div className="border-b pb-1" style={{ borderColor: theme.rule }}>
          <div className="font-display-expanded text-2xl font-bold tabular-nums sm:text-3xl" style={{ color: theme.secondaryInk }}>
            {secondaryPct}%
          </div>
          <div className="truncate font-mono text-[10px]" style={{ color: theme.mutedInk }}>
            All other categories
          </div>
        </div>
      </div>

      <div className={`grid min-h-0 flex-1 items-center gap-4 ${compact ? 'grid-cols-[1fr_1.15fr]' : 'grid-cols-[1fr_1.35fr]'}`}>
        <div className="flex flex-col gap-2 overflow-hidden">
          {rawItems.map((item, idx) => {
            const c = item.color || colors[idx % colors.length];
            return (
              <div key={item.id || idx} className="flex items-start gap-2">
                <span className="mt-1 h-2.5 w-2.5 shrink-0" style={{ backgroundColor: c }} />
                <div className="min-w-0">
                  <div className="truncate font-sans text-[11px] leading-tight" style={{ color: theme.secondaryInk }}>
                    {item.label}
                  </div>
                  <div className="font-display-expanded text-sm font-bold tabular-nums" style={{ color: theme.ink }}>
                    {counts[idx]}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mx-auto grid aspect-square max-h-full w-full max-w-[260px] grid-cols-10 gap-[3px]">
          {cells.map((cell, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2, delay: idx * 0.0025 }}
              title={cell.label}
              className="aspect-square w-full rounded-[1.5px]"
              style={{ backgroundColor: cell.color }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 05. Dual Spline + Hero Stat (Aligned Arrays & Safe Margins)                */
/* -------------------------------------------------------------------------- */
export const DualSplineKpiChart: React.FC<ChartProps> = ({ doc, theme }) => {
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
  const maxVal = Math.max(...safeP, ...safeQ, 1) * 1.2;
  const colors = getPalette(doc, theme);
  const c1 = colors[1] || '#d95022';
  const c2 = colors[2] || '#2a9d8f';

  const w = 360;
  const h = 210;
  const padX = 30;
  const padY = 26;
  const mapPoints = (arr: number[]) =>
    arr.map((v, i) => ({
      x: padX + (i / Math.max(arr.length - 1, 1)) * (w - padX * 2),
      y: h - padY - (Math.max(0, v) / maxVal) * (h - padY * 2),
      v,
    }));

  const pts1 = mapPoints(safeP);
  const pts2 = mapPoints(safeQ);
  const last1 = pts1[pts1.length - 1];

  return (
    <div className="grid h-full min-h-0 grid-cols-1 items-stretch gap-4 overflow-hidden sm:grid-cols-[1.65fr_1fr]">
      <div className="flex min-h-0 flex-col justify-between">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-full max-h-[260px] w-full">
          {safeLabels.map((lbl, i) => {
            const x = padX + (i / Math.max(safeLabels.length - 1, 1)) * (w - padX * 2);
            return (
              <g key={i}>
                <line x1={x} y1={padY} x2={x} y2={h - padY} stroke={theme.rule} strokeWidth="0.7" strokeDasharray="2 3" />
                <text x={x} y={h - 8} textAnchor="middle" fill={theme.mutedInk} fontSize="7.6" fontFamily="IBM Plex Mono, monospace">
                  {lbl.slice(0, 6)}
                </text>
              </g>
            );
          })}
          <motion.path d={smoothPath(pts2)} fill="none" stroke={c2} strokeWidth="2.4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.65 }} />
          <motion.path d={smoothPath(pts1)} fill="none" stroke={c1} strokeWidth="2.8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.75, delay: 0.08 }} />
          {pts2.map((p, i) => (
            <circle key={`q-${i}`} cx={p.x} cy={p.y} r="2.8" fill={c2} />
          ))}
          {pts1.map((p, i) => (
            <g key={`p-${i}`}>
              <circle cx={p.x} cy={p.y} r="3.2" fill={c1} />
              {i < pts1.length - 1 && (
                <text x={p.x} y={p.y - 8} textAnchor="middle" fill={theme.ink} fontSize="7.2" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                  {p.v}
                </text>
              )}
            </g>
          ))}
          {last1 && (
            <g>
              <circle cx={last1.x} cy={last1.y} r="14" fill={theme.canvas} stroke={c1} strokeWidth="2.4" />
              <text x={last1.x} y={last1.y + 3.2} textAnchor="middle" fill={theme.ink} fontSize="8.8" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
                {last1.v}
              </text>
            </g>
          )}
        </svg>
        <div className="mt-1 flex items-center justify-center gap-5 font-mono text-[10px]" style={{ color: theme.secondaryInk }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c2 }} />
            {s.secondaryName || 'Prior'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c1 }} />
            {s.primaryName || 'Current'}
          </span>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={SPRINGS.sheet}
        className="flex flex-col items-center justify-center rounded-[12px] p-4 text-center"
        style={{ backgroundColor: theme.highlightBg, color: theme.highlightInk }}
      >
        <div
          className="font-display-expanded font-bold tracking-tight tabular-nums leading-none"
          style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)' }}
        >
          {doc.heroStatValue || '+200%'}
        </div>
        <div className="mt-1.5 font-sans text-sm font-semibold">{doc.heroStatLabel || 'YOY Growth'}</div>
        <p className="mt-2 max-w-[16ch] font-sans text-[11px] leading-snug opacity-85">
          {doc.heroStatNote || 'Sustained acceleration across key cohorts.'}
        </p>
      </motion.div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 06. Comparison Growth Curves (Automatic Endpoint De-Collision)             */
/* -------------------------------------------------------------------------- */
export const ComparisonCurveChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const s = doc.series;
  const pVals = s.primary.length >= 2 ? s.primary : [5, 8, 12, 19, 28, 36, 44];
  const qVals = pVals.map((v, i) =>
    s.secondary[i] !== undefined ? s.secondary[i] : Math.max(1, Math.round(v * 0.86))
  );
  const maxVal = Math.max(...pVals, ...qVals, 1) * 1.18;
  const colors = getPalette(doc, theme);
  const c1 = colors[1] || '#d96b27';
  const c2 = colors[2] || '#2a9d8f';

  const w = 315;
  const h = 195;
  const padL = 12;
  const padR = 64;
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
  const area2 = `${path2} L ${pts2[pts2.length - 1].x} ${h - padY} L ${pts2[0].x} ${h - padY} Z`;
  const end1 = pts1[pts1.length - 1];
  const end2 = pts2[pts2.length - 1];

  // Auto de-collide vertical endpoint label positions
  let label1Y = end1.y;
  let label2Y = end2.y;
  if (Math.abs(label1Y - label2Y) < 28) {
    if (label1Y <= label2Y) {
      label1Y = Math.max(padY, end1.y - 12);
      label2Y = Math.min(h - padY, label1Y + 30);
    } else {
      label2Y = Math.max(padY, end2.y - 12);
      label1Y = Math.min(h - padY, label2Y + 30);
    }
  }

  return (
    <div className="grid h-full min-h-0 grid-cols-1 items-center gap-5 overflow-hidden sm:grid-cols-[0.8fr_1.4fr]">
      <div className="space-y-4">
        <div>
          <div className="font-display-expanded text-3xl font-bold tabular-nums" style={{ color: theme.ink }}>
            {doc.heroStatValue || '80%'}
          </div>
          <p className="mt-1 font-sans text-[11px] leading-snug" style={{ color: theme.secondaryInk }}>
            {doc.heroStatLabel || 'Matched or outperformed baseline outcomes.'}
          </p>
        </div>
        <div className="border-t pt-3" style={{ borderColor: theme.rule }}>
          <div className="font-display-expanded text-2xl font-bold tabular-nums" style={{ color: theme.ink }}>
            {formatValue(doc.data[0]?.value ?? 98, '', doc.unitSuffix || '%')}
          </div>
          <p className="mt-1 font-sans text-[11px] leading-snug" style={{ color: theme.secondaryInk }}>
            {doc.heroStatNote || 'Preferred convenience and continuity.'}
          </p>
        </div>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="h-full max-h-[250px] w-full">
        <defs>
          <linearGradient id="cmp-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c2} stopOpacity="0.24" />
            <stop offset="100%" stopColor={c2} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={padL} y1={padY + f * (h - padY * 2)} x2={w - padR} y2={padY + f * (h - padY * 2)} stroke={theme.rule} strokeDasharray="3 3" strokeWidth="0.8" />
        ))}
        <path d={area2} fill="url(#cmp-fade)" />
        <motion.path d={path1} fill="none" stroke={c1} strokeWidth="2.8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />
        <motion.path d={path2} fill="none" stroke={c2} strokeWidth="3.1" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: 0.08 }} />
        <circle cx={end1.x} cy={end1.y} r="4" fill={c1} />
        <circle cx={end2.x} cy={end2.y} r="5" fill={c2} />
        <text x={end1.x + 9} y={label1Y + 2} fill={c1} fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {end1.v}{doc.unitSuffix || '%'}
        </text>
        <text x={end1.x + 9} y={label1Y + 12} fill={theme.mutedInk} fontSize="6.8" fontFamily="Inter, sans-serif">
          {(s.primaryName || 'Series A').slice(0, 12)}
        </text>
        <text x={end2.x + 9} y={label2Y + 2} fill={c2} fontSize="10.5" fontWeight="700" fontFamily="IBM Plex Mono, monospace">
          {end2.v}{doc.unitSuffix || '%'}
        </text>
        <text x={end2.x + 9} y={label2Y + 12} fill={theme.mutedInk} fontSize="6.8" fontFamily="Inter, sans-serif">
          {(s.secondaryName || 'Series B').slice(0, 12)}
        </text>
        <text x={padL} y={h - 6} fill={theme.ink} fontSize="8" fontFamily="IBM Plex Mono, monospace">
          {s.labels[0] || 'Start'}
        </text>
        <text x={w - padR} y={h - 6} textAnchor="end" fill={theme.ink} fontSize="8" fontFamily="IBM Plex Mono, monospace">
          {s.labels[s.labels.length - 1] || 'End'}
        </text>
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 07. Waves of Disruption Area (Word-Wrapped Clamped Callout Pin)            */
/* -------------------------------------------------------------------------- */
export const WavesAreaChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const s = doc.series;
  const labels = s.labels.length >= 2 ? s.labels : ['1995', '1998', '2001', '2004', '2007', '2010'];
  const pVals = s.primary.length >= 2 ? s.primary : [15, 19, 14, 7, 2, 0.4];
  const qVals = pVals.map((_, i) =>
    s.secondary[i] !== undefined ? s.secondary[i] : [0.5, 4, 11, 22, 27, 21][i] ?? 10
  );
  const maxVal = Math.max(...pVals, ...qVals, 1) * 1.18;
  const colors = getPalette(doc, theme);
  const c1 = colors[1] || '#d92f2f';
  const c2 = theme.isDark ? '#ad8eb6' : '#3a393c';

  const w = 440;
  const h = 230;
  const padX = 18;
  const padR = 32;
  const padTop = 32;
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
  const boxW = 148;
  const boxX = pinPt ? Math.max(padX, Math.min(w - padR - boxW, pinPt.x - boxW / 2)) : padX;
  const wrapped = wrapText(doc.annotationText || 'Key inflection reshaping the curve.', 26, 2);

  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-2 overflow-hidden">
      <div className="flex flex-wrap items-center gap-4 font-sans text-xs" style={{ color: theme.ink }}>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c1 }} />
          {s.primaryName || 'Wave A'}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c2 }} />
          {s.secondaryName || 'Wave B'}
        </span>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="h-full max-h-[280px] w-full">
        <defs>
          <linearGradient id="wave-a" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c1} stopOpacity="0.72" />
            <stop offset="100%" stopColor={c1} stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="wave-b" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c2} stopOpacity="0.68" />
            <stop offset="100%" stopColor={c2} stopOpacity="0.08" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((f) => {
          const y = baseY - f * (baseY - padTop);
          return (
            <g key={f}>
              <line x1={padX} y1={y} x2={w - padR} y2={y} stroke={theme.rule} strokeWidth="0.6" />
              <text x={w - padR + 6} y={y + 3} fill={theme.mutedInk} fontSize="7.2" fontFamily="IBM Plex Mono, monospace">
                {Math.round(f * maxVal)}
              </text>
            </g>
          );
        })}
        <path d={area1} fill="url(#wave-a)" />
        <path d={area2} fill="url(#wave-b)" />
        <motion.path d={line1} fill="none" stroke={c1} strokeWidth="1.8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />
        <motion.path d={line2} fill="none" stroke={c2} strokeWidth="1.8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, delay: 0.08 }} />

        {pinPt && doc.settings.showAnnotations && (
          <g>
            <line x1={pinPt.x} y1={baseY} x2={pinPt.x} y2={38} stroke={theme.ink} strokeOpacity="0.5" strokeWidth="1" strokeDasharray="3 2" />
            <circle cx={pinPt.x} cy={pinPt.y} r="3.5" fill="#ffffff" stroke={theme.ink} strokeWidth="1.2" />
            <rect x={boxX} y={6} width={boxW} height={28} rx="4" fill={theme.isDark ? '#2b252c' : '#1f1f29'} />
            <text x={boxX + boxW / 2} y={17.5} textAnchor="middle" fill="#ffffff" fontSize="7.1" fontFamily="Inter, sans-serif">
              {wrapped[0]}
            </text>
            {wrapped[1] && (
              <text x={boxX + boxW / 2} y={27.5} textAnchor="middle" fill="#e2e6e2" fontSize="6.7" fontFamily="Inter, sans-serif">
                {wrapped[1]}
              </text>
            )}
          </g>
        )}

        <text x={padX} y={h - 6} fill={theme.ink} fontSize="8.2" fontFamily="IBM Plex Mono, monospace">{labels[0]}</text>
        <text x={w - padR} y={h - 6} textAnchor="end" fill={theme.ink} fontSize="8.2" fontFamily="IBM Plex Mono, monospace">{labels[labels.length - 1]}</text>
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 08. Pictogram Cohort Grid (Exact 100 Figures via Largest-Remainder)        */
/* -------------------------------------------------------------------------- */
export const PictogramGridChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const colors = getPalette(doc, theme);
  const rawItems = doc.data.slice(0, 4);
  const counts = allocateTo100(rawItems.map((d) => d.value));

  const cells: string[] = [];
  rawItems.forEach((item, idx) => {
    const c = item.color || colors[idx % colors.length];
    for (let i = 0; i < counts[idx]; i++) cells.push(c);
  });

  return (
    <div className="grid h-full min-h-0 grid-cols-1 items-center gap-4 overflow-hidden sm:grid-cols-[0.72fr_1.5fr]">
      <div className="space-y-3">
        <div>
          <div className="font-display-expanded text-4xl font-bold tabular-nums" style={{ color: rawItems[0]?.color || colors[0] }}>
            {counts[0] ?? 0}%
          </div>
          <p className="mt-1 font-sans text-[11px] leading-snug" style={{ color: theme.secondaryInk }}>
            {doc.heroStatLabel || rawItems[0]?.label || 'Primary share of total cohort.'}
          </p>
        </div>
        <div className="space-y-1.5 border-t pt-2.5" style={{ borderColor: theme.rule }}>
          {rawItems.map((item, idx) => (
            <div key={item.id || idx} className="flex items-center justify-between gap-2 text-[10.5px]">
              <span className="flex items-center gap-1.5 truncate" style={{ color: theme.secondaryInk }}>
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color || colors[idx % colors.length] }} />
                <span className="truncate">{item.label}</span>
              </span>
              <span className="font-mono font-semibold tabular-nums" style={{ color: theme.ink }}>
                {counts[idx]}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[270px] grid-cols-10 gap-x-1 gap-y-1.5">
        {cells.map((color, idx) => (
          <motion.svg
            key={idx}
            viewBox="0 0 18 22"
            className="mx-auto h-4.5 w-3.5 sm:h-5 sm:w-4"
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, delay: idx * 0.002 }}
          >
            <circle cx="9" cy="5.5" r="3.6" fill={color} />
            <path d="M 3 19 C 3 12.8, 5.5 10.5, 9 10.5 C 12.5 10.5, 15 12.8, 15 19 Z" fill={color} />
          </motion.svg>
        ))}
      </div>
    </div>
  );
};
