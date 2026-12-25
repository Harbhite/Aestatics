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

/* -------------------------------------------------------------------------- */
/* 01. Guilloché Ranked Ledger (Forbes Billionaires Style)                    */
/* -------------------------------------------------------------------------- */
export const GuillocheRankChart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
  const rows = doc.data.slice(0, compact ? 4 : 6);
  const colors = getPalette(doc, theme);
  const waveStroke = theme.isDark ? 'rgba(160, 215, 209, 0.25)' : 'rgba(65, 118, 72, 0.34)';

  return (
    <div className="flex h-full flex-col justify-between gap-2.5">
      {rows.map((item, idx) => {
        const initials = item.initials || item.label.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
        const badgeColor = colors[idx % colors.length];
        return (
          <motion.div
            key={item.id || idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRINGS.datum, delay: idx * 0.04 }}
            className="flex items-center gap-3.5 border-b pb-2.5 last:border-b-0 last:pb-0"
            style={{ borderColor: theme.rule }}
          >
            {/* Engraved guilloché emblem tile */}
            <div
              className="relative flex shrink-0 items-center justify-center overflow-hidden border"
              style={{
                width: compact ? 52 : 76,
                height: compact ? 42 : 56,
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
                className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full font-editorial-italic text-base font-medium text-white shadow-sm"
                style={{ backgroundColor: badgeColor }}
              >
                {initials}
              </span>
              <span
                className="absolute left-1 top-1 flex h-4 w-4 items-center justify-center rounded-full font-mono text-[9px] font-semibold"
                style={{ backgroundColor: theme.ink, color: theme.canvas }}
              >
                {idx + 1}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div
                className="truncate font-editorial-italic text-[20px] leading-tight"
                style={{ color: theme.ink, fontSize: compact ? 15 : 21 }}
              >
                {item.label}
              </div>
              <div className="truncate font-sans text-[11px]" style={{ color: theme.mutedInk }}>
                {item.sublabel || item.group || 'Primary source'}
              </div>
            </div>

            <div className="shrink-0 text-right">
              <div
                className="font-display-expanded font-semibold tracking-tight tabular-nums"
                style={{ color: theme.ink, fontSize: compact ? 17 : 26 }}
              >
                {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
              </div>
              {item.delta && (
                <div className="mt-0.5 inline-flex items-center px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums"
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
/* 02. Horizon Photo Bar (Cappadocia Solar Yellow Style)                      */
/* -------------------------------------------------------------------------- */
export const HorizonBarChart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
  const items = doc.data.slice(0, 12);
  const maxVal = Math.max(...items.map((d) => d.value), 1);
  const barColor = theme.isDark ? theme.accent : '#f5c72c';

  return (
    <div className="relative flex h-full min-h-[260px] flex-col justify-end overflow-hidden rounded-[6px] border" style={{ borderColor: theme.rule, backgroundColor: theme.isDark ? '#1c1b22' : '#f7f3ea' }}>
      {/* Yearly comparison roundels top-right */}
      {!compact && (
        <div className="absolute right-3 top-3 z-20 flex flex-col gap-2">
          <div className="flex h-12 w-12 flex-col items-center justify-center rounded-full border text-center" style={{ backgroundColor: barColor, borderColor: 'rgba(20,20,28,0.2)', color: '#14141c' }}>
            <span className="font-mono text-[8px] font-semibold">PEAK</span>
            <span className="font-mono text-[10px] font-bold tabular-nums">{formatValue(maxVal, doc.unitPrefix, doc.unitSuffix)}</span>
          </div>
          <div className="flex h-11 w-11 flex-col items-center justify-center rounded-full border text-center" style={{ backgroundColor: theme.surfaceAlt, borderColor: theme.rule, color: theme.ink }}>
            <span className="font-mono text-[8px]">ITEMS</span>
            <span className="font-mono text-[10px] font-semibold tabular-nums">{items.length}</span>
          </div>
        </div>
      )}

      {/* Bars positioned above/behind horizon silhouette */}
      <div className="relative z-10 flex flex-1 items-end gap-1.5 px-3 pt-10">
        {items.map((item, idx) => {
          const pct = Math.max(12, (item.value / maxVal) * 86);
          return (
            <div key={item.id || idx} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span
                className="font-mono text-[9px] font-semibold tabular-nums"
                style={{
                  color: theme.ink,
                  writingMode: items.length > 8 ? 'vertical-rl' : 'horizontal-tb',
                  transform: items.length > 8 ? 'rotate(180deg)' : undefined,
                }}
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
                transition={{ ...SPRINGS.datum, delay: idx * 0.03 }}
                className="relative flex w-full items-start justify-center pt-1.5 shadow-sm"
              >
                <span
                  className="font-sans text-[8px] font-semibold uppercase tracking-wide"
                  style={{
                    color: theme.isDark ? '#14141c' : '#3d3310',
                    writingMode: 'vertical-rl',
                    transform: 'rotate(180deg)',
                  }}
                >
                  {item.label.slice(0, 6)}
                </span>
              </motion.div>
            </div>
          );
        })}
      </div>

      {/* Editorial mountain photography silhouette foreground strip */}
      <div className="pointer-events-none relative z-20 -mt-12 h-24 w-full overflow-hidden">
        <img
          src="/src/assets/images/collage_editorial_mountains_1798158004224.jpg"
          alt="Limestone volcanic landscape horizon"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-bottom mix-blend-multiply opacity-90"
        />
        <div
          className="absolute inset-0"
          style={{
            background: theme.isDark
              ? 'linear-gradient(to top, rgba(20,20,28,0.85), transparent 70%)'
              : 'linear-gradient(to top, rgba(20,20,28,0.35), transparent 65%)',
          }}
        />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 03. Curved Arc Ribbon (Visual Capitalist Digital Trade Style)              */
/* -------------------------------------------------------------------------- */
export const CurvedArcChart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
  const items = doc.data.slice(0, compact ? 7 : 10);
  const maxVal = Math.max(...items.map((d) => d.value), 1);
  const colors = getPalette(doc, theme);
  const primaryFill = theme.isDark ? '#2c6e79' : colors[0] || '#0e4c56';

  const baseRadius = 265;
  const step = Math.min(22, 175 / Math.max(items.length, 1));
  const thickness = step - 2.6;
  const originX = 290;
  const originY = 278;

  return (
    <div className="flex h-full items-center justify-center">
      <svg viewBox="0 0 340 315" className="h-full max-h-[380px] w-full">
        {/* Subtle outer guide arc */}
        <path
          d={`M ${originX - baseRadius - 8} ${originY} A ${baseRadius + 8} ${baseRadius + 8} 0 0 1 ${originX} ${originY - baseRadius - 8}`}
          fill="none"
          stroke={theme.rule}
          strokeDasharray="3 4"
          strokeWidth="0.9"
        />

        {items.map((item, idx) => {
          const r = baseRadius - idx * step;
          const fraction = Math.max(0.18, Math.min(1, item.value / maxVal));
          const sweepDeg = fraction * 88;
          const angleRad = ((180 + sweepDeg) * Math.PI) / 180;
          const endX = originX + r * Math.cos(angleRad);
          const endY = originY + r * Math.sin(angleRad);
          const startX = originX - r;
          const startY = originY;
          const labelAngleRad = ((180 + Math.max(10, sweepDeg - 14)) * Math.PI) / 180;
          const labelX = originX + r * Math.cos(labelAngleRad);
          const labelY = originY + r * Math.sin(labelAngleRad);
          const tipX = originX + (r + 1) * Math.cos(((180 + sweepDeg + 5.5) * Math.PI) / 180);
          const tipY = originY + (r + 1) * Math.sin(((180 + sweepDeg + 5.5) * Math.PI) / 180);
          const badgeFill = idx === 0 ? colors[1] || '#d95022' : colors[(idx + 1) % colors.length];
          const init = item.initials || item.label.slice(0, 2).toUpperCase();

          return (
            <g key={item.id || idx}>
              <motion.path
                d={`M ${startX} ${startY} A ${r} ${r} 0 0 1 ${endX} ${endY}`}
                fill="none"
                stroke={primaryFill}
                strokeOpacity={Math.max(0.56, 1 - idx * 0.04)}
                strokeWidth={Math.max(7, thickness)}
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7, delay: idx * 0.045, ease: [0.16, 1, 0.3, 1] }}
              />
              {/* Label near ribbon tip */}
              {!compact && (
                <text
                  x={labelX}
                  y={labelY + 2.5}
                  textAnchor="end"
                  fill="#ffffff"
                  fontSize={Math.max(6.2, Math.min(8.2, thickness * 0.55))}
                  fontWeight="600"
                  fontFamily="IBM Plex Sans, sans-serif"
                  transform={`rotate(${sweepDeg - 96}, ${labelX}, ${labelY})`}
                >
                  {item.label.length > 10 ? item.label.slice(0, 9) + '…' : item.label}
                </text>
              )}
              {/* Monogram disc */}
              <circle
                cx={endX}
                cy={endY}
                r={Math.max(5.5, thickness * 0.48)}
                fill={badgeFill}
                stroke={theme.canvas}
                strokeWidth="1.2"
              />
              <text
                x={endX}
                y={endY + 2.4}
                textAnchor="middle"
                fill="#ffffff"
                fontSize={Math.max(4.6, thickness * 0.33)}
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="700"
              >
                {init.slice(0, 2)}
              </text>
              {/* End numeric value */}
              <text
                x={tipX}
                y={tipY + 2.5}
                textAnchor="middle"
                fill={theme.ink}
                fontSize="8"
                fontWeight="700"
                fontFamily="IBM Plex Mono, monospace"
              >
                {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
              </text>
            </g>
          );
        })}

        {/* Baseline axis labels */}
        <line x1={originX - baseRadius - 12} y1={originY + 8} x2={originX + 12} y2={originY + 8} stroke={theme.rule} strokeWidth="1" />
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
/* 04. 100-Square Waffle Matrix (CO2 Emissions Style)                         */
/* -------------------------------------------------------------------------- */
export const Waffle100Chart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
  const colors = getPalette(doc, theme);
  const rawItems = doc.data.slice(0, 6);
  const total = rawItems.reduce((acc, d) => acc + Math.max(0, d.value), 0) || 1;

  // Normalize to 100 cells
  const cells: { color: string; label: string }[] = [];
  rawItems.forEach((item, idx) => {
    const count = Math.round((Math.max(0, item.value) / total) * 100);
    const c = item.color || colors[idx % colors.length];
    for (let i = 0; i < count && cells.length < 100; i++) {
      cells.push({ color: c, label: item.label });
    }
  });
  while (cells.length < 100) {
    const last = rawItems[rawItems.length - 1];
    cells.push({ color: last?.color || theme.rule, label: last?.label || '' });
  }

  const primaryPct = Math.round((Math.max(0, rawItems[0]?.value || 0) / total) * 100);
  const secondaryPct = 100 - primaryPct;

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      {/* Macro bracketed split row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="border-b pb-1.5" style={{ borderColor: theme.ink }}>
          <div className="font-display-expanded text-3xl font-bold tabular-nums" style={{ color: theme.ink }}>
            {primaryPct}%
          </div>
          <div className="truncate font-mono text-[10px]" style={{ color: theme.mutedInk }}>
            {rawItems[0]?.label || 'Primary Share'}
          </div>
        </div>
        <div className="border-b pb-1.5" style={{ borderColor: theme.rule }}>
          <div className="font-display-expanded text-3xl font-bold tabular-nums" style={{ color: theme.secondaryInk }}>
            {secondaryPct}%
          </div>
          <div className="truncate font-mono text-[10px]" style={{ color: theme.mutedInk }}>
            All other categories
          </div>
        </div>
      </div>

      {/* Legend + 10x10 matrix */}
      <div className={`grid gap-4 ${compact ? 'grid-cols-[1fr_1.2fr]' : 'grid-cols-[1fr_1.4fr]'} items-center`}>
        <div className="flex flex-col gap-2.5">
          {rawItems.map((item, idx) => {
            const pct = Math.round((Math.max(0, item.value) / total) * 100);
            const c = item.color || colors[idx % colors.length];
            return (
              <div key={item.id || idx} className="flex items-start gap-2.5">
                <span className="mt-1 h-3 w-3 shrink-0" style={{ backgroundColor: c }} />
                <div className="min-w-0">
                  <div className="truncate font-sans text-[11px] leading-tight" style={{ color: theme.secondaryInk }}>
                    {item.label}
                  </div>
                  <div className="font-display-expanded text-base font-bold tabular-nums" style={{ color: theme.ink }}>
                    {pct}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid aspect-square w-full grid-cols-10 gap-[3px]">
          {cells.map((cell, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, delay: idx * 0.004 }}
              title={`${cell.label}`}
              className="aspect-square w-full rounded-[1px]"
              style={{ backgroundColor: cell.color }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Helper: Smooth SVG spline path generator                                   */
/* -------------------------------------------------------------------------- */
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
/* 05. Dual Spline + Hero Stat (Core Metrics YOY Slab)                        */
/* -------------------------------------------------------------------------- */
export const DualSplineKpiChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const s = doc.series;
  const labels = s.labels.length ? s.labels : doc.data.map((d) => d.label);
  const pVals = s.primary.length ? s.primary : doc.data.map((d) => d.value);
  const qVals = s.secondary.length ? s.secondary : pVals.map((v, i) => Math.round(v * 0.72 + i * 3));
  const maxVal = Math.max(...pVals, ...qVals, 1) * 1.18;
  const colors = getPalette(doc, theme);
  const c1 = colors[1] || '#d95022';
  const c2 = colors[2] || '#6c8772';

  const w = 360;
  const h = 210;
  const padX = 28;
  const padY = 26;
  const mapPoints = (arr: number[]) =>
    arr.map((v, i) => ({
      x: padX + (i / Math.max(arr.length - 1, 1)) * (w - padX * 2),
      y: h - padY - (v / maxVal) * (h - padY * 2),
      v,
    }));

  const pts1 = mapPoints(pVals);
  const pts2 = mapPoints(qVals);
  const last1 = pts1[pts1.length - 1];

  return (
    <div className="grid h-full grid-cols-1 items-stretch gap-4 sm:grid-cols-[1.65fr_1fr]">
      <div className="flex flex-col justify-between">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-full max-h-[250px] w-full">
          {labels.map((lbl, i) => {
            const x = padX + (i / Math.max(labels.length - 1, 1)) * (w - padX * 2);
            return (
              <g key={i}>
                <line x1={x} y1={padY} x2={x} y2={h - padY} stroke={theme.rule} strokeWidth="0.7" strokeDasharray="2 3" />
                <text x={x} y={h - 8} textAnchor="middle" fill={theme.mutedInk} fontSize="8" fontFamily="IBM Plex Mono, monospace">
                  {lbl}
                </text>
              </g>
            );
          })}
          <motion.path
            d={smoothPath(pts2)}
            fill="none"
            stroke={c2}
            strokeWidth="2.5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.75 }}
          />
          <motion.path
            d={smoothPath(pts1)}
            fill="none"
            stroke={c1}
            strokeWidth="3"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.85, delay: 0.1 }}
          />
          {pts2.map((p, i) => (
            <circle key={`q-${i}`} cx={p.x} cy={p.y} r="3" fill={c2} />
          ))}
          {pts1.map((p, i) => (
            <g key={`p-${i}`}>
              <circle cx={p.x} cy={p.y} r="3.4" fill={c1} />
              {i < pts1.length - 1 && (
                <text x={p.x} y={p.y - 8} textAnchor="middle" fill={theme.ink} fontSize="7.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
                  {p.v}
                </text>
              )}
            </g>
          ))}
          {last1 && (
            <g>
              <circle cx={last1.x} cy={last1.y} r="15" fill={theme.canvas} stroke={c1} strokeWidth="2.5" />
              <text x={last1.x} y={last1.y + 3.5} textAnchor="middle" fill={theme.ink} fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fontWeight="700">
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

      {/* Signature mint YOY slab */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={SPRINGS.sheet}
        className="flex flex-col items-center justify-center rounded-[4px] p-5 text-center"
        style={{ backgroundColor: theme.highlightBg, color: theme.highlightInk }}
      >
        <div className="font-display-expanded text-4xl font-bold tracking-tight tabular-nums sm:text-5xl">
          {doc.heroStatValue || '+200%'}
        </div>
        <div className="mt-1 font-sans text-sm font-semibold">{doc.heroStatLabel || 'YOY Growth'}</div>
        <p className="mt-2.5 max-w-[16ch] font-sans text-[11px] leading-relaxed opacity-85">
          {doc.heroStatNote || 'Sustained acceleration across key cohorts.'}
        </p>
      </motion.div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 06. Comparison Growth Curves (OpenHealth Style)                            */
/* -------------------------------------------------------------------------- */
export const ComparisonCurveChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const s = doc.series;
  const pVals = s.primary.length ? s.primary : [5, 8, 12, 19, 28, 36, 44];
  const qVals = s.secondary.length ? s.secondary : [5, 7, 11, 16, 23, 32, 41];
  const maxVal = Math.max(...pVals, ...qVals, 1) * 1.15;
  const colors = getPalette(doc, theme);
  const c1 = colors[1] || '#d96b27';
  const c2 = colors[2] || '#557d47';

  const w = 310;
  const h = 190;
  const padL = 12;
  const padR = 54;
  const padY = 22;
  const mapPts = (arr: number[]) =>
    arr.map((v, i) => ({
      x: padL + (i / Math.max(arr.length - 1, 1)) * (w - padL - padR),
      y: h - padY - (v / maxVal) * (h - padY * 2),
      v,
    }));

  const pts1 = mapPts(pVals);
  const pts2 = mapPts(qVals);
  const path1 = smoothPath(pts1);
  const path2 = smoothPath(pts2);
  const area2 = `${path2} L ${pts2[pts2.length - 1].x} ${h - padY} L ${pts2[0].x} ${h - padY} Z`;
  const end1 = pts1[pts1.length - 1];
  const end2 = pts2[pts2.length - 1];

  return (
    <div className="grid h-full grid-cols-1 items-center gap-5 sm:grid-cols-[0.8fr_1.4fr]">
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
            {formatValue(doc.data[0]?.value ?? 98, '', '%')}
          </div>
          <p className="mt-1 font-sans text-[11px] leading-snug" style={{ color: theme.secondaryInk }}>
            {doc.heroStatNote || 'Preferred convenience and continuity.'}
          </p>
        </div>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="h-full max-h-[250px] w-full">
        <defs>
          <linearGradient id="cmp-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={c2} stopOpacity="0.22" />
            <stop offset="100%" stopColor={c2} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={padL} y1={padY + f * (h - padY * 2)} x2={w - padR} y2={padY + f * (h - padY * 2)} stroke={theme.rule} strokeDasharray="3 3" strokeWidth="0.8" />
        ))}
        <path d={area2} fill="url(#cmp-fade)" />
        <motion.path d={path1} fill="none" stroke={c1} strokeWidth="2.8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.75 }} />
        <motion.path d={path2} fill="none" stroke={c2} strokeWidth="3.2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.85, delay: 0.1 }} />
        <circle cx={end1.x} cy={end1.y} r="4" fill={c1} />
        <circle cx={end2.x} cy={end2.y} r="5.5" fill={c2} />
        <text x={end1.x + 8} y={end1.y + 2} fill={c1} fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{end1.v}{doc.unitSuffix || '%'}</text>
        <text x={end1.x + 8} y={end1.y + 12} fill={theme.mutedInk} fontSize="7" fontFamily="IBM Plex Sans, sans-serif">{s.primaryName?.slice(0, 10) || 'Series A'}</text>
        <text x={end2.x + 9} y={end2.y + 3} fill={c2} fontSize="11" fontWeight="700" fontFamily="IBM Plex Mono, monospace">{end2.v}{doc.unitSuffix || '%'}</text>
        <text x={end2.x + 9} y={end2.y + 13} fill={theme.mutedInk} fontSize="7" fontFamily="IBM Plex Sans, sans-serif">{s.secondaryName?.slice(0, 10) || 'Series B'}</text>
        <text x={padL} y={h - 6} fill={theme.ink} fontSize="8.5" fontFamily="IBM Plex Mono, monospace">{s.labels[0] || 'Start'}</text>
        <text x={w - padR} y={h - 6} textAnchor="end" fill={theme.ink} fontSize="8.5" fontFamily="IBM Plex Mono, monospace">{s.labels[s.labels.length - 1] || 'End'}</text>
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 07. Waves of Disruption Area (Quartr Kodak Style)                          */
/* -------------------------------------------------------------------------- */
export const WavesAreaChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const s = doc.series;
  const labels = s.labels.length ? s.labels : ['1995', '1998', '2001', '2004', '2007', '2010'];
  const pVals = s.primary.length ? s.primary : [15, 19, 14, 7, 2, 0.4];
  const qVals = s.secondary.length ? s.secondary : [0.5, 4, 11, 22, 27, 21];
  const maxVal = Math.max(...pVals, ...qVals, 1) * 1.15;
  const colors = getPalette(doc, theme);
  const c1 = colors[1] || '#d92f2f';
  const c2 = theme.isDark ? '#ad8eb6' : '#3a393c';

  const w = 440;
  const h = 230;
  const padX = 18;
  const padTop = 26;
  const padBot = 24;
  const baseY = h - padBot;

  const mapPts = (arr: number[]) =>
    arr.map((v, i) => ({
      x: padX + (i / Math.max(arr.length - 1, 1)) * (w - padX * 2 - 20),
      y: baseY - (v / maxVal) * (baseY - padTop),
    }));

  const pts1 = mapPts(pVals);
  const pts2 = mapPts(qVals);
  const line1 = smoothPath(pts1);
  const line2 = smoothPath(pts2);
  const area1 = `${line1} L ${pts1[pts1.length - 1].x} ${baseY} L ${pts1[0].x} ${baseY} Z`;
  const area2 = `${line2} L ${pts2[pts2.length - 1].x} ${baseY} L ${pts2[0].x} ${baseY} Z`;

  const pinIdx = Math.min(pts2.length - 2, Math.max(1, Math.floor(pts2.length * 0.72)));
  const pinPt = pts2[pinIdx];

  return (
    <div className="flex h-full flex-col justify-between gap-2">
      <div className="flex flex-wrap items-center gap-4 font-sans text-xs" style={{ color: theme.ink }}>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c1 }} />
          {s.primaryName}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c2 }} />
          {s.secondaryName}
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
              <line x1={padX} y1={y} x2={w - padX - 20} y2={y} stroke={theme.rule} strokeWidth="0.6" />
              <text x={w - padX - 14} y={y + 3} fill={theme.mutedInk} fontSize="7.5" fontFamily="IBM Plex Mono, monospace">
                {Math.round(f * maxVal)}
              </text>
            </g>
          );
        })}
        <path d={area1} fill="url(#wave-a)" />
        <path d={area2} fill="url(#wave-b)" />
        <motion.path d={line1} fill="none" stroke={c1} strokeWidth="1.8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
        <motion.path d={line2} fill="none" stroke={c2} strokeWidth="1.8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, delay: 0.1 }} />

        {pinPt && doc.settings.showAnnotations && (
          <g>
            <line x1={pinPt.x} y1={baseY} x2={pinPt.x} y2={pinPt.y + 30} stroke="#ffffff" strokeWidth="1.2" strokeOpacity="0.9" />
            <circle cx={pinPt.x} cy={pinPt.y + 30} r="3" fill="#ffffff" />
            <rect x={pinPt.x - 56} y={pinPt.y - 4} width="112" height="28" rx="2" fill="rgba(20,20,28,0.68)" />
            <text x={pinPt.x} y={pinPt.y + 7} textAnchor="middle" fill="#ffffff" fontSize="6.4" fontFamily="IBM Plex Sans, sans-serif">
              {(doc.annotationText || 'Key market inflection point').slice(0, 30)}
            </text>
            <text x={pinPt.x} y={pinPt.y + 17} textAnchor="middle" fill="#e5e0e2" fontSize="6" fontFamily="IBM Plex Mono, monospace">
              {(doc.annotationText || '').slice(30, 62)}
            </text>
          </g>
        )}

        <text x={padX} y={h - 6} fill={theme.ink} fontSize="8.5" fontFamily="IBM Plex Mono, monospace">{labels[0]}</text>
        <text x={w - padX - 20} y={h - 6} textAnchor="end" fill={theme.ink} fontSize="8.5" fontFamily="IBM Plex Mono, monospace">{labels[labels.length - 1]}</text>
      </svg>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 08. Pictogram Cohort Grid (100 Human Silhouettes)                          */
/* -------------------------------------------------------------------------- */
export const PictogramGridChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const colors = getPalette(doc, theme);
  const rawItems = doc.data.slice(0, 4);
  const total = rawItems.reduce((acc, d) => acc + Math.max(0, d.value), 0) || 1;
  const cells: string[] = [];
  rawItems.forEach((item, idx) => {
    const count = Math.round((Math.max(0, item.value) / total) * 100);
    const c = item.color || colors[idx % colors.length];
    for (let i = 0; i < count && cells.length < 100; i++) cells.push(c);
  });
  while (cells.length < 100) cells.push(colors[3] || theme.rule);

  return (
    <div className="grid h-full grid-cols-1 items-center gap-4 sm:grid-cols-[0.65fr_1.6fr]">
      <div className="space-y-3">
        <div>
          <div className="font-display-expanded text-4xl font-bold tabular-nums" style={{ color: rawItems[0]?.color || colors[0] }}>
            {doc.heroStatValue || `${Math.round(((rawItems[0]?.value || 46) / total) * 100)}%`}
          </div>
          <p className="mt-1 font-sans text-[11px] leading-snug" style={{ color: theme.secondaryInk }}>
            {doc.heroStatLabel || 'Hold active credentials or match criteria.'}
          </p>
        </div>
        <div className="space-y-1.5 border-t pt-2.5" style={{ borderColor: theme.rule }}>
          {rawItems.map((item, idx) => (
            <div key={item.id || idx} className="flex items-center justify-between gap-2 text-[10px]">
              <span className="flex items-center gap-1.5 truncate" style={{ color: theme.secondaryInk }}>
                <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color || colors[idx % colors.length] }} />
                <span className="truncate">{item.label}</span>
              </span>
              <span className="font-mono font-semibold tabular-nums" style={{ color: theme.ink }}>
                {Math.round((Math.max(0, item.value) / total) * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-10 gap-x-1 gap-y-1.5">
        {cells.map((color, idx) => (
          <motion.svg
            key={idx}
            viewBox="0 0 18 22"
            className="mx-auto h-5 w-4"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: idx * 0.004 }}
          >
            <circle cx="9" cy="5.5" r="3.6" fill={color} />
            <path d="M 3 19 C 3 12.8, 5.5 10.5, 9 10.5 C 12.5 10.5, 15 12.8, 15 19 Z" fill={color} />
          </motion.svg>
        ))}
      </div>
    </div>
  );
};
