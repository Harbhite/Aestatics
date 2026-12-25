import React from 'react';
import { motion } from 'framer-motion';
import type { ChartProps } from './EditorialChartsA';
import { formatValue } from '../../lib/themes';
import { SPRINGS } from '../../lib/motion';

const getPalette = (doc: ChartProps['doc'], theme: ChartProps['theme']) =>
  doc.paletteOverride && doc.paletteOverride.length >= 3 ? doc.paletteOverride : theme.series;

function normalizePct(values: number[]): number[] {
  const safe = values.map((v) => Math.max(0, Number.isFinite(v) ? v : 0));
  const total = safe.reduce((a, b) => a + b, 0);
  if (total <= 0) return safe.map((_, i) => (i === 0 ? 100 : 0));
  return safe.map((v) => (v / total) * 100);
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62;
}

/* -------------------------------------------------------------------------- */
/* 09. Diverging Sentiment Bar (True Secondary Series + WCAG Ink)             */
/* -------------------------------------------------------------------------- */
export const DivergingBarChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const items = doc.data.slice(0, 6);
  const primaryPcts = normalizePct(items.map((d) => d.value));
  const fallbackColors = ['#b4822c', '#e5be58', '#d2d3d6', '#4a80cf', '#1a3668', '#567a99'];
  const colors = doc.paletteOverride?.length ? doc.paletteOverride : fallbackColors;

  const hasTrueSecondary = items.some((d) => d.secondaryValue !== undefined && d.secondaryValue > 0);
  const secPcts = hasTrueSecondary
    ? normalizePct(items.map((d) => d.secondaryValue ?? 0))
    : null;

  return (
    <div className="flex h-full min-h-0 flex-col justify-center gap-5 overflow-hidden">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-sans text-[11px]" style={{ color: theme.secondaryInk }}>
        {items.map((item, idx) => (
          <span key={item.id || idx} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 shrink-0" style={{ backgroundColor: item.color || colors[idx % colors.length] }} />
            <span>{item.label}</span>
            <span className="font-mono text-[10px] font-semibold tabular-nums" style={{ color: theme.ink }}>
              {Math.round(primaryPcts[idx])}%
            </span>
          </span>
        ))}
      </div>

      <div>
        <div className="mb-1.5 flex items-baseline justify-between font-mono text-[10px]" style={{ color: theme.mutedInk }}>
          <span>{doc.series.primaryName || 'Primary distribution'}</span>
          <span>100% normalized share</span>
        </div>
        <div className="flex h-16 w-full overflow-hidden border" style={{ borderColor: theme.rule }}>
          {items.map((item, idx) => {
            const pct = primaryPcts[idx];
            const bg = item.color || colors[idx % colors.length];
            const fg = isLightHex(bg) ? '#171717' : '#ffffff';
            return (
              <motion.div
                key={item.id || idx}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ ...SPRINGS.datum, delay: idx * 0.04 }}
                style={{ width: `${pct}%`, backgroundColor: bg, transformOrigin: 'left', color: fg }}
                className="flex items-center justify-center font-display-expanded text-lg font-bold tabular-nums"
              >
                {pct >= 6.5 ? `${Math.round(pct)}` : ''}
              </motion.div>
            );
          })}
        </div>
      </div>

      {secPcts && (
        <div>
          <div className="mb-1.5 flex items-baseline justify-between font-mono text-[10px]" style={{ color: theme.mutedInk }}>
            <span>{doc.series.secondaryName || 'Comparative distribution'}</span>
            <span>Secondary column (%)</span>
          </div>
          <div className="flex h-12 w-full overflow-hidden border" style={{ borderColor: theme.rule }}>
            {items.map((item, idx) => {
              const pct = secPcts[idx];
              const bg = item.color || colors[idx % colors.length];
              const fg = isLightHex(bg) ? '#171717' : '#ffffff';
              return (
                <motion.div
                  key={`s-${item.id || idx}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ ...SPRINGS.datum, delay: 0.1 + idx * 0.04 }}
                  style={{ width: `${pct}%`, backgroundColor: bg, transformOrigin: 'left', color: fg }}
                  className="flex items-center justify-center font-display-expanded text-sm font-bold tabular-nums"
                >
                  {pct >= 7 ? `${Math.round(pct)}` : ''}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 10. Paired Ring Breakdown (Data-Bound Dual Donuts)                         */
/* -------------------------------------------------------------------------- */
export const PairedDonutsChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const colors = getPalette(doc, theme);
  const cPrimary = doc.data[0]?.color || colors[3] || '#e5be58';
  const cSecondary = doc.data[1]?.color || colors[0] || '#4a80cf';

  const d0 = Math.max(0, doc.data[0]?.value ?? 74);
  const d1 = Math.max(0, doc.data[1]?.value ?? 26);
  const sumA = d0 + d1 || 1;
  const pctA = Math.round((d0 / sumA) * 100);

  const d2 = Math.max(0, doc.data[2]?.value ?? doc.data[0]?.secondaryValue ?? 59);
  const d3 = Math.max(0, doc.data[3]?.value ?? doc.data[1]?.secondaryValue ?? 41);
  const sumB = d2 + d3 || 1;
  const pctB = Math.round((d2 / sumB) * 100);

  const pairs = [
    {
      heading: doc.data[0]?.group || doc.series.primaryName || 'Primary Split',
      leftVal: pctA,
      leftLabel: doc.data[0]?.label || 'Segment A',
      rightVal: 100 - pctA,
      rightLabel: doc.data[1]?.label || 'Segment B',
    },
    {
      heading: doc.data[2]?.group || doc.series.secondaryName || 'Secondary Split',
      leftVal: pctB,
      leftLabel: doc.data[2]?.label || 'Cohort C',
      rightVal: 100 - pctB,
      rightLabel: doc.data[3]?.label || 'Cohort D',
    },
  ];

  const r = 40;
  const circ = 2 * Math.PI * r;

  return (
    <div className="grid h-full min-h-0 grid-cols-1 items-center gap-4 overflow-hidden sm:grid-cols-2">
      {pairs.map((p, idx) => {
        const dashA = (p.leftVal / 100) * circ;
        return (
          <div key={idx} className="flex flex-col items-center gap-2">
            <div className="truncate font-sans text-xs font-semibold" style={{ color: theme.ink }}>
              {p.heading}
            </div>
            <svg viewBox="0 0 214 128" className="w-full max-w-[230px]">
              <text x="6" y="50" fill={theme.ink} fontSize="18" fontWeight="700" fontFamily="Archivo, sans-serif">
                {p.leftVal}%
              </text>
              <text x="6" y="62" fill={theme.mutedInk} fontSize="7.4" fontFamily="Inter, sans-serif">
                {p.leftLabel.slice(0, 12)}
              </text>
              <polyline points="42,57 58,57 65,64" fill="none" stroke={theme.rule} strokeWidth="1" />

              <text x="208" y="70" textAnchor="end" fill={theme.ink} fontSize="18" fontWeight="700" fontFamily="Archivo, sans-serif">
                {p.rightVal}%
              </text>
              <text x="208" y="82" textAnchor="end" fill={theme.mutedInk} fontSize="7.4" fontFamily="Inter, sans-serif">
                {p.rightLabel.slice(0, 12)}
              </text>
              <polyline points="172,77 156,77 149,69" fill="none" stroke={theme.rule} strokeWidth="1" />

              <circle cx="107" cy="64" r={r} fill="none" stroke={cSecondary} strokeWidth="18" />
              <motion.circle
                cx="107"
                cy="64"
                r={r}
                fill="none"
                stroke={cPrimary}
                strokeWidth="18"
                strokeDasharray={`${dashA} ${circ}`}
                transform="rotate(-90 107 64)"
                initial={{ strokeDasharray: `0 ${circ}` }}
                animate={{ strokeDasharray: `${dashA} ${circ}` }}
                transition={{ duration: 0.7, delay: idx * 0.1 }}
              />
              <circle cx="107" cy="64" r="30" fill={theme.canvas} />
            </svg>
          </div>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 11. Architectural Treemap (Proportional Safe Layout)                       */
/* -------------------------------------------------------------------------- */
export const ArchTreemapChart: React.FC<ChartProps> = ({ doc }) => {
  const items = [...doc.data].sort((a, b) => b.value - a.value).slice(0, 5);
  const total = items.reduce((s, d) => s + Math.max(0.1, d.value), 0);
  const blockColors = ['#c8311f', '#0b9365', '#056fa5', '#c98e1a', '#4c5454'];
  const colors = doc.paletteOverride?.length ? doc.paletteOverride : blockColors;
  const pct = (val: number) => `${((val / total) * 100).toFixed(1)}%`;

  return (
    <div className="grid h-full min-h-[200px] grid-cols-1 gap-1.5 overflow-hidden sm:grid-cols-[1.65fr_1fr]">
      <div className="flex min-h-0 flex-col gap-1.5">
        {items.slice(0, 2).map((item, idx) => (
          <motion.div
            key={item.id || idx}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...SPRINGS.sheet, delay: idx * 0.05 }}
            className="relative flex min-h-[64px] flex-col justify-between overflow-hidden rounded-[4px] p-3.5 text-white"
            style={{
              backgroundColor: item.color || colors[idx % colors.length],
              flex: Math.max(1, item.value),
            }}
          >
            <svg viewBox="0 0 120 120" className="pointer-events-none absolute -bottom-2 right-0 h-28 w-24 opacity-15">
              <path d="M 60 6 L 72 52 L 96 66 L 96 120 L 24 120 L 24 66 L 48 52 Z" fill="#000000" />
            </svg>
            <div className="relative z-10 min-w-0">
              <div className="truncate font-mono text-[9.5px] font-semibold uppercase tracking-wider opacity-90">
                {item.label}
              </div>
              <div className="mt-0.5 font-display-expanded text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                {pct(item.value)}
              </div>
            </div>
            <div className="relative z-10 flex items-center justify-between gap-2 border-t border-dotted border-white/40 pt-1 font-mono text-[9.5px]">
              <span className="truncate opacity-90">{item.sublabel || item.group || 'Core holding'}</span>
              <span className="shrink-0 font-semibold tabular-nums">{formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="flex min-h-0 flex-col gap-1.5">
        {items.slice(2, 5).map((item, idx) => (
          <motion.div
            key={item.id || idx + 2}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...SPRINGS.sheet, delay: 0.1 + idx * 0.05 }}
            className="flex min-h-[48px] flex-col justify-between overflow-hidden rounded-[4px] p-2.5 text-white"
            style={{
              backgroundColor: item.color || colors[(idx + 2) % colors.length],
              flex: Math.max(0.85, item.value),
            }}
          >
            <div className="min-w-0">
              <div className="truncate font-mono text-[8.5px] font-semibold uppercase tracking-wider opacity-90">
                {item.label}
              </div>
              <div className="font-display-expanded text-xl font-bold tabular-nums leading-tight">
                {pct(item.value)}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 12. Torn-Paper Hero Collage (Fluid Clamped Numerals)                       */
/* -------------------------------------------------------------------------- */
export const TornHeroChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const slabBg = theme.isDark ? '#f2ece1' : '#183d27';
  const slabInk = theme.isDark ? '#14141c' : '#f4f0e4';
  const stripItems = doc.data.slice(0, 4);

  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-3 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRINGS.sheet}
        className="torn-paper-slab relative mx-auto flex w-full flex-col items-center justify-center px-5 py-6 text-center"
        style={{ backgroundColor: slabBg, color: slabInk }}
      >
        <div
          className="font-display-expanded font-extrabold leading-none tracking-[-0.04em] tabular-nums"
          style={{ fontSize: 'clamp(2.4rem, 5.5vw, 4.4rem)' }}
        >
          {doc.heroStatValue || formatValue(doc.data[0]?.value ?? 4.0, doc.unitPrefix)}
        </div>
        <div className="mt-1.5 font-mono text-xs font-semibold uppercase tracking-[0.14em] opacity-90">
          {doc.heroStatLabel || 'KEY METRIC'}
        </div>
      </motion.div>

      <div
        className="mx-auto w-full rounded-[4px] px-4 py-2 text-center font-display-expanded text-base font-bold tracking-tight"
        style={{ backgroundColor: theme.isDark ? theme.surfaceAlt : '#efe3d4', color: theme.ink }}
      >
        {doc.heroStatNote || 'Record quarterly momentum'}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {stripItems.map((item, idx) => (
          <div
            key={item.id || idx}
            className="flex items-center justify-between gap-2 rounded-[4px] border px-3 py-2"
            style={{ borderColor: theme.rule, backgroundColor: theme.surfaceAlt }}
          >
            <span className="truncate font-sans text-[11px]" style={{ color: theme.secondaryInk }}>
              {item.label}
            </span>
            <span className="shrink-0 font-mono text-xs font-semibold tabular-nums" style={{ color: theme.ink }}>
              {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 13. Chamfered Drafting Triptych (Responsive Portrait/Wide Stacking)        */
/* -------------------------------------------------------------------------- */
export const DraftingTriptychChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const isNarrowAspect = doc.aspect === '9:16';
  const pillars = (
    doc.highlights.length >= 3
      ? doc.highlights
      : doc.data.map((d, i) => ({
          kicker: `00${i + 1}`,
          title: d.label,
          value: formatValue(d.value, doc.unitPrefix, doc.unitSuffix),
          detail: d.note || d.sublabel || 'Structured capability pillar.',
        }))
  ).slice(0, 3);

  const diagrams = [
    (stroke: string) => (
      <svg viewBox="0 0 120 88" className="h-16 w-20">
        <circle cx="60" cy="44" r="32" fill="none" stroke={stroke} strokeWidth="1" />
        <circle cx="60" cy="49" r="24" fill="none" stroke={stroke} strokeWidth="1" />
        <circle cx="60" cy="54" r="16" fill="none" stroke={stroke} strokeWidth="1" />
        <circle cx="60" cy="59" r="8" fill="none" stroke={stroke} strokeWidth="1" />
      </svg>
    ),
    (stroke: string) => (
      <svg viewBox="0 0 120 88" className="h-16 w-20">
        <polygon points="60,10 100,74 20,74" fill="none" stroke={stroke} strokeWidth="1" />
        <line x1="60" y1="10" x2="60" y2="74" stroke={stroke} strokeWidth="1" />
        <polyline points="30,74 60,28 90,74" fill="none" stroke={stroke} strokeWidth="1" />
        <polyline points="40,74 60,44 80,74" fill="none" stroke={stroke} strokeWidth="1" />
      </svg>
    ),
    (stroke: string) => (
      <svg viewBox="0 0 120 88" className="h-16 w-20">
        <circle cx="60" cy="30" r="19" fill="none" stroke={stroke} strokeWidth="1" />
        <circle cx="46" cy="54" r="19" fill="none" stroke={stroke} strokeWidth="1" />
        <circle cx="74" cy="54" r="19" fill="none" stroke={stroke} strokeWidth="1" />
      </svg>
    ),
  ];

  return (
    <div className={`grid h-full min-h-0 gap-2 overflow-hidden ${isNarrowAspect ? 'grid-cols-1' : 'grid-cols-3'}`}>
      {pillars.map((p, idx) => {
        const isHero = idx === 0;
        const bg = isHero ? '#f3632e' : theme.isDark ? '#ede5d7' : '#f1ebe0';
        const fg = '#1a1816';
        return (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRINGS.sheet, delay: idx * 0.05 }}
            className="chamfer-card flex min-h-0 flex-col justify-between p-3"
            style={{ backgroundColor: bg, color: fg }}
          >
            <div>
              <div className="flex items-start justify-between gap-1">
                <h4 className="font-display-expanded text-[13px] font-bold leading-tight">{p.title}</h4>
                <span className="shrink-0 font-mono text-[9px] opacity-60">{p.kicker || `00${idx + 1}`}</span>
              </div>
              {!isNarrowAspect && (
                <div className="halftone-dots my-2.5 flex items-center justify-center border border-black/10 p-1.5">
                  {diagrams[idx](fg)}
                </div>
              )}
            </div>
            <div className="border-t border-black/15 pt-2">
              <div className="font-mono text-sm font-bold tabular-nums">{p.value}</div>
              <p className="mt-1 line-clamp-3 font-sans text-[9.5px] leading-snug opacity-80">{p.detail}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 14. Executive Case Dossier (Data-Driven Spectrum Marker)                   */
/* -------------------------------------------------------------------------- */
export const CaseDossierChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const accentBlue = theme.isDark ? '#72b8df' : '#9ed4ec';
  const triad = doc.data.slice(0, 3);
  const cards = (
    doc.highlights.length >= 3
      ? doc.highlights
      : triad.map((d) => ({
          title: d.label,
          value: formatValue(d.value, doc.unitPrefix, doc.unitSuffix),
          detail: d.note || d.sublabel || 'Verified operational outcome.',
        }))
  ).slice(0, 3);

  // Derive spectrum indicator position from primary vs max data value
  const vals = doc.data.map((d) => Math.max(0, d.value));
  const maxV = Math.max(...vals, 1);
  const avgV = vals.reduce((a, b) => a + b, 0) / Math.max(vals.length, 1);
  const markerPct = Math.round(Math.min(92, Math.max(12, (avgV / maxV) * 100)));

  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-3 overflow-hidden">
      <div
        className="grid grid-cols-1 gap-3 rounded-[8px] border p-3 sm:grid-cols-[1.15fr_1fr]"
        style={{ borderColor: theme.rule, backgroundColor: theme.surfaceAlt }}
      >
        <div className="flex flex-col justify-between">
          <div>
            <div className="font-mono text-[8.5px] uppercase tracking-wider" style={{ color: theme.mutedInk }}>
              Case Subject · {doc.meta.dateLabel}
            </div>
            <div className="mt-0.5 truncate font-sans text-sm font-semibold" style={{ color: theme.ink }}>
              {doc.heroStatLabel || doc.meta.title}
            </div>
          </div>
          <div className="mt-3">
            <div
              className="relative h-1.5 w-full rounded-full"
              style={{ background: 'linear-gradient(90deg, #e5be58 0%, #c8d8dc 50%, #5da9e9 100%)' }}
            >
              <span
                className="absolute -top-[3px] h-3 w-3 -translate-x-1/2 rounded-full border-2 bg-white"
                style={{ left: `${markerPct}%`, borderColor: theme.ink }}
              />
            </div>
            <div className="mt-1 flex justify-between font-mono text-[8px] uppercase tracking-wider" style={{ color: theme.mutedInk }}>
              <span>Baseline</span>
              <span>Mean ({markerPct}%)</span>
              <span>Peak</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {triad.map((item, i) => (
            <div key={item.id || i} className="flex flex-col justify-between rounded-[4px] p-2" style={{ backgroundColor: accentBlue, color: '#10212b' }}>
              <div className="truncate font-mono text-xs font-bold tabular-nums">
                {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
              </div>
              <div className="mt-1 truncate font-sans text-[8px] font-medium leading-tight">{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {cards.map((card, i) => (
          <div key={i} className="flex flex-col justify-between rounded-[8px] p-3" style={{ backgroundColor: accentBlue, color: '#10212b' }}>
            <div>
              <div className="truncate font-mono text-[8.5px] font-semibold uppercase tracking-wider opacity-75">
                {card.title}
              </div>
              <div className="mt-1.5 font-display-expanded text-xl font-bold tabular-nums">{card.value}</div>
            </div>
            <p className="mt-1.5 line-clamp-3 font-sans text-[9.5px] leading-snug opacity-85">{card.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 15. Multi-Column Portrait Index (Aspect-Aware Row Caps)                    */
/* -------------------------------------------------------------------------- */
export const PortraitIndexChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const isWide = doc.aspect === '16:9';
  const items = doc.data.slice(0, isWide ? 6 : 10);
  const colors = getPalette(doc, theme);
  const mid = Math.ceil(items.length / 2);
  const left = items.slice(0, mid);
  const right = items.slice(mid);

  const renderCol = (col: typeof items, offset: number) => (
    <div className="flex flex-col divide-y overflow-hidden" style={{ borderColor: theme.rule }}>
      {col.map((item, i) => {
        const rank = offset + i + 1;
        const bg = colors[(rank - 1) % colors.length];
        const initials = (
          item.initials ||
          item.label
            .split(/\s+/)
            .map((w) => w[0])
            .slice(0, 2)
            .join('')
        ).toUpperCase();
        return (
          <motion.div
            key={item.id || rank}
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...SPRINGS.datum, delay: rank * 0.025 }}
            className="flex items-center gap-2.5 py-2"
            style={{ borderColor: theme.rule }}
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] font-editorial-italic text-sm font-medium text-white" style={{ backgroundColor: bg }}>
              {initials}
              <span className="absolute -left-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full font-mono text-[8px] font-bold" style={{ backgroundColor: theme.ink, color: theme.canvas }}>
                {rank}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-editorial-italic text-[14.5px] leading-tight" style={{ color: theme.ink }}>
                {item.label}
              </div>
              <div className="truncate font-sans text-[9px]" style={{ color: theme.mutedInk }}>
                {item.sublabel || item.group || 'Ranked entry'}
              </div>
            </div>
            <div className="shrink-0 font-display-expanded text-sm font-semibold tabular-nums" style={{ color: theme.ink }}>
              {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
            </div>
          </motion.div>
        );
      })}
    </div>
  );

  return (
    <div className="grid h-full min-h-0 grid-cols-1 items-start gap-x-5 overflow-hidden sm:grid-cols-2">
      {renderCol(left, 0)}
      {renderCol(right, left.length)}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 16. Radial Concentric Polar (Zero-Overlap Side Legend)                     */
/* -------------------------------------------------------------------------- */
export const RadialPolarChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const items = doc.data.slice(0, 7);
  const maxVal = Math.max(...items.map((d) => Math.max(0, d.value)), 1);
  const colors = getPalette(doc, theme);
  const cx = 128;
  const cy = 128;
  const maxR = 104;
  const minR = 32;
  const step = (maxR - minR) / Math.max(items.length, 1);

  return (
    <div className="grid h-full min-h-0 grid-cols-1 items-center gap-4 overflow-hidden sm:grid-cols-[1.2fr_0.9fr]">
      <svg viewBox="0 0 256 256" className="mx-auto h-full max-h-[280px] w-full">
        <line x1={cx - maxR - 10} y1={cy} x2={cx + maxR + 10} y2={cy} stroke={theme.rule} strokeWidth="0.7" strokeDasharray="2 3" />
        <line x1={cx} y1={cy - maxR - 10} x2={cx} y2={cy + maxR + 10} stroke={theme.rule} strokeWidth="0.7" strokeDasharray="2 3" />

        {items.map((item, idx) => {
          const r = maxR - idx * step;
          const circ = 2 * Math.PI * r;
          const pct = Math.min(0.95, Math.max(0.12, Math.max(0, item.value) / maxVal));
          const c = item.color || colors[idx % colors.length];
          return (
            <g key={item.id || idx}>
              <circle cx={cx} cy={cy} r={r} fill="none" stroke={theme.rule} strokeOpacity="0.4" strokeWidth={Math.max(5, step - 4)} />
              <motion.circle
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={c}
                strokeWidth={Math.max(5, step - 4)}
                strokeLinecap="round"
                transform={`rotate(-90 ${cx} ${cy})`}
                initial={{ strokeDasharray: `0 ${circ}` }}
                animate={{ strokeDasharray: `${pct * circ * 0.88} ${circ}` }}
                transition={{ duration: 0.72, delay: idx * 0.045 }}
              />
            </g>
          );
        })}

        <circle cx={cx} cy={cy} r={minR - 6} fill={theme.surfaceAlt} stroke={theme.rule} strokeWidth="1" />
        <text x={cx} y={cy + 3} textAnchor="middle" fill={theme.ink} fontSize="14" fontWeight="700" fontFamily="Archivo, sans-serif">
          {doc.heroStatValue || Math.round(items.reduce((s, d) => s + d.value, 0) / Math.max(items.length, 1))}
        </text>
        <text x={cx} y={cy + 12} textAnchor="middle" fill={theme.mutedInk} fontSize="5.8" fontFamily="IBM Plex Mono, monospace">
          INDEX
        </text>
      </svg>

      {/* Zero-overlap crisp right-side legend */}
      <div className="flex flex-col gap-2 overflow-hidden">
        {items.map((item, idx) => (
          <div key={item.id || idx} className="flex items-center justify-between gap-2 border-b pb-1.5 last:border-b-0" style={{ borderColor: theme.rule }}>
            <span className="flex min-w-0 items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: item.color || colors[idx % colors.length] }} />
              <span className="truncate font-sans text-[11px]" style={{ color: theme.secondaryInk }}>
                {item.label}
              </span>
            </span>
            <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums" style={{ color: theme.ink }}>
              {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
