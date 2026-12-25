import React from 'react';
import { motion } from 'framer-motion';
import type { ChartProps } from './EditorialChartsA';
import { formatValue } from '../../lib/themes';
import { SPRINGS } from '../../lib/motion';

const getPalette = (doc: ChartProps['doc'], theme: ChartProps['theme']) =>
  doc.paletteOverride && doc.paletteOverride.length >= 3 ? doc.paletteOverride : theme.series;

/* -------------------------------------------------------------------------- */
/* 09. Diverging Sentiment Bar (WEF AI Assets Outlook Style)                  */
/* -------------------------------------------------------------------------- */
export const DivergingBarChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const items = doc.data.slice(0, 6);
  const total = items.reduce((a, b) => a + Math.max(0, b.value), 0) || 1;
  const fallbackColors = ['#b4822c', '#e5be58', '#d2d3d6', '#4a80cf', '#1a3668', '#567a99'];
  const colors = doc.paletteOverride?.length ? doc.paletteOverride : fallbackColors;

  const secondaryRow = items.map((d, i) => ({
    ...d,
    value: d.secondaryValue ?? Math.max(4, Math.round(d.value * (i % 2 === 0 ? 1.15 : 0.85))),
  }));
  const secTotal = secondaryRow.reduce((a, b) => a + b.value, 0) || 1;

  return (
    <div className="flex h-full flex-col justify-center gap-6">
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-sans text-[11px]" style={{ color: theme.secondaryInk }}>
        {items.map((item, idx) => (
          <span key={item.id || idx} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5" style={{ backgroundColor: item.color || colors[idx % colors.length] }} />
            {item.label}
          </span>
        ))}
      </div>

      {/* Primary Strip */}
      <div>
        <div className="mb-1.5 flex items-baseline justify-between font-mono text-[10px]" style={{ color: theme.mutedInk }}>
          <span>{doc.series.primaryName || 'Near-term outlook (1–2 yrs)'}</span>
          <span>Share of respondents (%)</span>
        </div>
        <div className="flex h-14 w-full overflow-hidden border" style={{ borderColor: theme.rule }}>
          {items.map((item, idx) => {
            const pct = (Math.max(0, item.value) / total) * 100;
            const bg = item.color || colors[idx % colors.length];
            const isLight = bg === '#e5be58' || bg === '#d2d3d6' || bg === '#d0d0d4' || bg === '#f2c14e';
            return (
              <motion.div
                key={item.id || idx}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ ...SPRINGS.datum, delay: idx * 0.05 }}
                style={{ width: `${pct}%`, backgroundColor: bg, transformOrigin: 'left', color: isLight ? '#14141c' : '#ffffff' }}
                className="flex items-center justify-center font-display-expanded text-lg font-bold tabular-nums"
              >
                {pct >= 7 ? Math.round(pct) : ''}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Secondary Comparison Strip */}
      <div>
        <div className="mb-1.5 flex items-baseline justify-between font-mono text-[10px]" style={{ color: theme.mutedInk }}>
          <span>{doc.series.secondaryName || 'Long-term horizon (10 yrs)'}</span>
          <span>Comparative projection (%)</span>
        </div>
        <div className="flex h-12 w-full overflow-hidden border" style={{ borderColor: theme.rule }}>
          {secondaryRow.map((item, idx) => {
            const pct = (item.value / secTotal) * 100;
            const bg = item.color || colors[idx % colors.length];
            const isLight = bg === '#e5be58' || bg === '#d2d3d6' || bg === '#d0d0d4' || bg === '#f2c14e';
            return (
              <motion.div
                key={`s-${item.id || idx}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ ...SPRINGS.datum, delay: 0.14 + idx * 0.05 }}
                style={{ width: `${pct}%`, backgroundColor: bg, transformOrigin: 'left', color: isLight ? '#14141c' : '#ffffff' }}
                className="flex items-center justify-center font-display-expanded text-base font-bold tabular-nums opacity-92"
              >
                {pct >= 7 ? Math.round(pct) : ''}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 10. Paired Ring Breakdown (WEF Twin Donuts Style)                          */
/* -------------------------------------------------------------------------- */
export const PairedDonutsChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const colors = getPalette(doc, theme);
  const cPrimary = doc.data[0]?.color || colors[3] || '#e5be58';
  const cSecondary = doc.data[1]?.color || colors[0] || '#4a80cf';

  const valA = Math.min(95, Math.max(5, Math.round(doc.data[0]?.value ? (doc.data[0].value / (doc.data.reduce((s, d) => s + d.value, 0) || 1)) * 100 : 74)));
  const valB = Math.min(95, Math.max(5, Math.round(doc.data[1]?.value ? Math.min(90, valA * 0.8 + 8) : 59)));

  const pairs = [
    {
      heading: doc.series.primaryName || 'Breadth',
      leftVal: valA,
      leftLabel: doc.data[0]?.label || 'Widespread',
      rightVal: 100 - valA,
      rightLabel: doc.data[1]?.label || 'Contained',
    },
    {
      heading: doc.series.secondaryName || 'Timeframe',
      leftVal: valB,
      leftLabel: 'Short-lived',
      rightVal: 100 - valB,
      rightLabel: 'Long-lasting',
    },
  ];

  const r = 42;
  const circ = 2 * Math.PI * r;

  return (
    <div className="grid h-full grid-cols-1 items-center gap-6 sm:grid-cols-2">
      {pairs.map((p, idx) => {
        const dashA = (p.leftVal / 100) * circ;
        return (
          <div key={idx} className="flex flex-col items-center gap-2">
            <div className="font-sans text-xs font-semibold" style={{ color: theme.ink }}>
              {p.heading}
            </div>
            <svg viewBox="0 0 210 130" className="w-full max-w-[230px]">
              {/* Left callout */}
              <text x="8" y="48" fill={theme.ink} fontSize="19" fontWeight="700" fontFamily="Archivo, sans-serif">
                {p.leftVal}
              </text>
              <text x="8" y="61" fill={theme.mutedInk} fontSize="8" fontFamily="IBM Plex Sans, sans-serif">
                {p.leftLabel.slice(0, 14)}
              </text>
              <polyline points="42,56 58,56 64,65" fill="none" stroke={theme.rule} strokeWidth="1" />

              {/* Right callout */}
              <text x="202" y="72" textAnchor="end" fill={theme.ink} fontSize="19" fontWeight="700" fontFamily="Archivo, sans-serif">
                {p.rightVal}
              </text>
              <text x="202" y="85" textAnchor="end" fill={theme.mutedInk} fontSize="8" fontFamily="IBM Plex Sans, sans-serif">
                {p.rightLabel.slice(0, 14)}
              </text>
              <polyline points="168,78 152,78 146,69" fill="none" stroke={theme.rule} strokeWidth="1" />

              {/* Donut */}
              <circle cx="105" cy="65" r={r} fill="none" stroke={cSecondary} strokeWidth="19" />
              <motion.circle
                cx="105"
                cy="65"
                r={r}
                fill="none"
                stroke={cPrimary}
                strokeWidth="19"
                strokeDasharray={`${dashA} ${circ}`}
                transform="rotate(-90 105 65)"
                initial={{ strokeDasharray: `0 ${circ}` }}
                animate={{ strokeDasharray: `${dashA} ${circ}` }}
                transition={{ duration: 0.75, delay: idx * 0.12 }}
              />
              <circle cx="105" cy="65" r="32" fill={theme.canvas} />
            </svg>
          </div>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 11. Architectural Treemap (Ackermans & Van Haaren Style)                   */
/* -------------------------------------------------------------------------- */
export const ArchTreemapChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const items = [...doc.data].sort((a, b) => b.value - a.value).slice(0, 5);
  const total = items.reduce((s, d) => s + Math.max(0.1, d.value), 0);
  const blockColors = ['#c8311f', '#0b9365', '#056fa5', '#c98e1a', '#4c5454'];
  const colors = doc.paletteOverride?.length ? doc.paletteOverride : blockColors;

  const pct = (val: number) => `${((val / total) * 100).toFixed(1)}%`;

  return (
    <div className="grid h-full min-h-[260px] grid-cols-1 gap-1.5 sm:grid-cols-[1.8fr_1fr]">
      {/* Left column: Top 2 major holdings */}
      <div className="flex flex-col gap-1.5">
        {items.slice(0, 2).map((item, idx) => (
          <motion.div
            key={item.id || idx}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...SPRINGS.sheet, delay: idx * 0.06 }}
            className="relative flex flex-col justify-between overflow-hidden p-4 text-white"
            style={{
              backgroundColor: item.color || colors[idx % colors.length],
              flex: Math.max(1, item.value),
            }}
          >
            {/* Subtle architectural spire silhouette watermark */}
            <svg viewBox="0 0 120 120" className="pointer-events-none absolute -bottom-2 right-0 h-32 w-28 opacity-15">
              <path d="M 60 6 L 72 52 L 96 66 L 96 120 L 24 120 L 24 66 L 48 52 Z" fill="#000000" />
            </svg>
            <div className="relative z-10">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider opacity-90">
                {item.label}
              </div>
              <div className="mt-1 font-display-expanded text-4xl font-bold tracking-tight tabular-nums">
                {pct(item.value)}
              </div>
            </div>
            <div className="relative z-10 mt-3 border-t border-dotted border-white/40 pt-1.5 flex items-center justify-between font-mono text-[10px]">
              <span className="truncate opacity-90">{item.sublabel || item.group || 'Core holding'}</span>
              <span className="tabular-nums font-semibold">{formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Right column: Remaining 3 holdings */}
      <div className="flex flex-col gap-1.5">
        {items.slice(2, 5).map((item, idx) => (
          <motion.div
            key={item.id || idx + 2}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...SPRINGS.sheet, delay: 0.14 + idx * 0.06 }}
            className="flex flex-col justify-between p-3.5 text-white"
            style={{
              backgroundColor: item.color || colors[(idx + 2) % colors.length],
              flex: Math.max(0.8, item.value),
            }}
          >
            <div>
              <div className="font-mono text-[9px] font-semibold uppercase tracking-wider opacity-90">
                {item.label}
              </div>
              <div className="mt-0.5 font-display-expanded text-2xl font-bold tabular-nums">
                {pct(item.value)}
              </div>
            </div>
            <div className="mt-2 truncate border-t border-dotted border-white/35 pt-1 font-mono text-[9px] opacity-85">
              {item.sublabel || formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 12. Torn-Paper Hero Collage (Bengaluru Decoded Style)                      */
/* -------------------------------------------------------------------------- */
export const TornHeroChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const slabBg = theme.isDark ? '#f2ece1' : '#0f3620';
  const slabInk = theme.isDark ? '#14141c' : '#f4f0e4';
  const stripItems = doc.data.slice(0, 4);

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      {/* Brutalist Torn Dark Paper Slab */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRINGS.sheet}
        className="torn-paper-slab relative mx-auto w-full px-6 py-8 text-center"
        style={{ backgroundColor: slabBg, color: slabInk }}
      >
        <div className="font-display-expanded text-6xl font-extrabold tracking-[-0.04em] tabular-nums sm:text-7xl">
          {doc.heroStatValue || formatValue(doc.data[0]?.value ?? 4.0, doc.unitPrefix)}
        </div>
        <div className="mt-1 font-mono text-sm font-semibold tracking-[0.14em] uppercase opacity-90">
          {doc.heroStatLabel || 'KEY METRIC'}
        </div>
      </motion.div>

      {/* Secondary ripped highlight ribbon */}
      <div
        className="mx-auto w-full px-5 py-2.5 text-center font-display-expanded text-lg font-bold tracking-tight"
        style={{ backgroundColor: theme.isDark ? theme.surfaceAlt : '#efe3d4', color: theme.ink }}
      >
        {doc.heroStatNote || 'Record quarterly momentum'}
      </div>

      {/* Sub-breakdown strips */}
      <div className="grid grid-cols-2 gap-2.5">
        {stripItems.map((item, idx) => (
          <div
            key={item.id || idx}
            className="flex items-center justify-between border px-3 py-2"
            style={{ borderColor: theme.rule, backgroundColor: theme.surfaceAlt }}
          >
            <span className="truncate font-sans text-[11px]" style={{ color: theme.secondaryInk }}>
              {item.label}
            </span>
            <span className="ml-2 shrink-0 font-mono text-xs font-semibold tabular-nums" style={{ color: theme.ink }}>
              {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 13. Chamfered Drafting Triptych (Smart Actions Style)                      */
/* -------------------------------------------------------------------------- */
export const DraftingTriptychChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const pillars = (doc.highlights.length >= 3 ? doc.highlights : doc.data.map((d, i) => ({
    kicker: `00${i + 1}`,
    title: d.label,
    value: formatValue(d.value, doc.unitPrefix, doc.unitSuffix),
    detail: d.note || d.sublabel || 'Structured capability pillar.',
  }))).slice(0, 3);

  const diagrams = [
    // Concentric rings
    (stroke: string) => (
      <svg viewBox="0 0 120 100" className="h-24 w-24">
        <circle cx="60" cy="50" r="36" fill="none" stroke={stroke} strokeWidth="1" />
        <circle cx="60" cy="56" r="27" fill="none" stroke={stroke} strokeWidth="1" />
        <circle cx="60" cy="62" r="18" fill="none" stroke={stroke} strokeWidth="1" />
        <circle cx="60" cy="68" r="9" fill="none" stroke={stroke} strokeWidth="1" />
        <text x="60" y="25" textAnchor="middle" fill={stroke} fontSize="10" fontFamily="IBM Plex Mono">−</text>
        <text x="60" y="42" textAnchor="middle" fill={stroke} fontSize="10" fontFamily="IBM Plex Mono">+</text>
        <text x="60" y="71" textAnchor="middle" fill={stroke} fontSize="9" fontFamily="IBM Plex Mono">+</text>
      </svg>
    ),
    // Layered geometric prism
    (stroke: string) => (
      <svg viewBox="0 0 120 100" className="h-24 w-24">
        <polygon points="60,12 104,82 16,82" fill="none" stroke={stroke} strokeWidth="1" />
        <line x1="60" y1="12" x2="60" y2="82" stroke={stroke} strokeWidth="1" />
        <polyline points="26,82 60,30 94,82" fill="none" stroke={stroke} strokeWidth="1" />
        <polyline points="36,82 60,46 84,82" fill="none" stroke={stroke} strokeWidth="1" />
        <polyline points="46,82 60,62 74,82" fill="none" stroke={stroke} strokeWidth="1" />
      </svg>
    ),
    // Venn intersection with hatching
    (stroke: string) => (
      <svg viewBox="0 0 120 100" className="h-24 w-24">
        <circle cx="60" cy="36" r="22" fill="none" stroke={stroke} strokeWidth="1" />
        <circle cx="44" cy="62" r="22" fill="none" stroke={stroke} strokeWidth="1" />
        <circle cx="76" cy="62" r="22" fill="none" stroke={stroke} strokeWidth="1" />
        <circle cx="60" cy="54" r="7" fill="none" stroke={stroke} strokeWidth="1" strokeDasharray="2 2" />
      </svg>
    ),
  ];

  return (
    <div className="grid h-full grid-cols-1 gap-2.5 sm:grid-cols-3">
      {pillars.map((p, idx) => {
        const isHero = idx === 0;
        const bg = isHero ? '#f3632e' : theme.isDark ? '#ede5d7' : '#f1ebe0';
        const fg = '#1a1816';
        return (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRINGS.sheet, delay: idx * 0.06 }}
            className="chamfer-card flex flex-col justify-between p-4"
            style={{ backgroundColor: bg, color: fg }}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-display-expanded text-base font-bold leading-tight">{p.title}</h4>
                <span className="font-mono text-[10px] opacity-60">{p.kicker || `00${idx + 1}`}</span>
              </div>

              <div className={`my-3 flex items-center justify-center border p-2 ${isHero ? 'halftone-dots border-black/15' : 'halftone-dots border-black/10'}`}>
                {diagrams[idx](fg)}
              </div>
            </div>

            <div className="border-t border-black/15 pt-2.5">
              <div className="font-mono text-sm font-bold tabular-nums">{p.value}</div>
              <p className="mt-1 font-sans text-[10px] leading-snug opacity-80">{p.detail}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 14. Executive Case Dossier (Clarify Health Sheet Style)                    */
/* -------------------------------------------------------------------------- */
export const CaseDossierChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const accentBlue = theme.isDark ? '#69b3d9' : '#8ecae6';
  const triad = doc.data.slice(0, 3);
  const cards = (doc.highlights.length >= 3 ? doc.highlights : triad.map((d) => ({
    title: d.label,
    value: formatValue(d.value, doc.unitPrefix, doc.unitSuffix),
    detail: d.note || d.sublabel || 'Verified operational outcome.',
  }))).slice(0, 3);

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      {/* Top dossier profile box */}
      <div className="grid grid-cols-1 gap-3 border p-3.5 sm:grid-cols-[1.2fr_1fr]" style={{ borderColor: theme.rule, backgroundColor: theme.surfaceAlt }}>
        <div className="flex flex-col justify-between">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-wider" style={{ color: theme.mutedInk }}>
              Case Subject · {doc.meta.dateLabel}
            </div>
            <div className="mt-0.5 font-sans text-sm font-semibold" style={{ color: theme.ink }}>
              {doc.heroStatLabel || 'East Coast Systems Benchmark'}
            </div>
          </div>
          {/* Spectrum balance slider */}
          <div className="mt-3">
            <div className="relative h-1.5 w-full rounded-full" style={{ background: 'linear-gradient(90deg, #e5be58 0%, #c8d8dc 50%, #5da9e9 100%)' }}>
              <span className="absolute -top-[3px] left-[68%] h-3 w-3 rounded-full border-2 bg-white" style={{ borderColor: theme.ink }} />
            </div>
            <div className="mt-1 flex justify-between font-mono text-[8px] uppercase tracking-wider" style={{ color: theme.mutedInk }}>
              <span>Baseline</span>
              <span>Balanced</span>
              <span>High Impact</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {triad.map((item, i) => (
            <div key={item.id || i} className="flex flex-col justify-between p-2" style={{ backgroundColor: accentBlue, color: '#10212b' }}>
              <div className="font-mono text-sm font-bold tabular-nums">{formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}</div>
              <div className="mt-1 truncate font-sans text-[8px] font-medium leading-tight">{item.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 3 highlight proof plates */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {cards.map((card, i) => (
          <div key={i} className="flex flex-col justify-between rounded-[6px] p-3.5" style={{ backgroundColor: accentBlue, color: '#10212b' }}>
            <div>
              <div className="font-mono text-[9px] font-semibold uppercase tracking-wider opacity-75">
                {card.title}
              </div>
              <div className="mt-2 font-display-expanded text-2xl font-bold tabular-nums">{card.value}</div>
            </div>
            <p className="mt-2 font-sans text-[10px] leading-snug opacity-85">{card.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 15. Multi-Column Portrait Index (Forbes Podcasters Style)                  */
/* -------------------------------------------------------------------------- */
export const PortraitIndexChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const items = doc.data.slice(0, 10);
  const colors = getPalette(doc, theme);
  const left = items.slice(0, Math.ceil(items.length / 2));
  const right = items.slice(Math.ceil(items.length / 2));

  const renderCol = (col: typeof items, offset: number) => (
    <div className="flex flex-col divide-y" style={{ borderColor: theme.rule }}>
      {col.map((item, i) => {
        const rank = offset + i + 1;
        const bg = colors[(rank - 1) % colors.length];
        const initials = item.initials || item.label.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
        return (
          <motion.div
            key={item.id || rank}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...SPRINGS.datum, delay: rank * 0.03 }}
            className="flex items-center gap-2.5 py-2"
            style={{ borderColor: theme.rule }}
          >
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] font-editorial-italic text-base font-medium text-white" style={{ backgroundColor: bg }}>
              {initials}
              <span className="absolute -left-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full font-mono text-[8px] font-bold" style={{ backgroundColor: theme.ink, color: theme.canvas }}>
                {rank}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-editorial-italic text-[15px] leading-tight" style={{ color: theme.ink }}>
                {item.label}
              </div>
              <div className="truncate font-sans text-[9px]" style={{ color: theme.mutedInk }}>
                {item.sublabel || item.group || 'Ranked entry'}
              </div>
            </div>
            <div className="shrink-0 font-display-expanded text-base font-semibold tabular-nums" style={{ color: theme.ink }}>
              {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
            </div>
          </motion.div>
        );
      })}
    </div>
  );

  return (
    <div className="grid h-full grid-cols-1 gap-x-5 sm:grid-cols-2">
      {renderCol(left, 0)}
      {renderCol(right, left.length)}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 16. Radial Concentric Polar (Drafting Compass Telemetry)                   */
/* -------------------------------------------------------------------------- */
export const RadialPolarChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const items = doc.data.slice(0, 7);
  const maxVal = Math.max(...items.map((d) => d.value), 1);
  const colors = getPalette(doc, theme);
  const cx = 160;
  const cy = 140;
  const maxR = 112;
  const minR = 36;
  const step = (maxR - minR) / Math.max(items.length, 1);

  return (
    <div className="flex h-full items-center justify-center">
      <svg viewBox="0 0 320 278" className="h-full max-h-[340px] w-full">
        {/* Degree crosshairs */}
        <line x1={cx - maxR - 14} y1={cy} x2={cx + maxR + 14} y2={cy} stroke={theme.rule} strokeWidth="0.7" strokeDasharray="2 3" />
        <line x1={cx} y1={cy - maxR - 12} x2={cx} y2={cy + maxR + 12} stroke={theme.rule} strokeWidth="0.7" strokeDasharray="2 3" />

        {items.map((item, idx) => {
          const r = maxR - idx * step;
          const circ = 2 * Math.PI * r;
          const pct = Math.min(0.95, Math.max(0.12, item.value / maxVal));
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
                animate={{ strokeDasharray: `${pct * circ * 0.85} ${circ}` }}
                transition={{ duration: 0.78, delay: idx * 0.05 }}
              />
              <text
                x={cx - 6}
                y={cy - r + 2.5}
                textAnchor="end"
                fill={theme.ink}
                fontSize="7.2"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="600"
              >
                {item.label.slice(0, 11)} · {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
              </text>
            </g>
          );
        })}

        {/* Center benchmark figure */}
        <circle cx={cx} cy={cy} r={minR - 8} fill={theme.surfaceAlt} stroke={theme.rule} strokeWidth="1" />
        <text x={cx} y={cy + 2} textAnchor="middle" fill={theme.ink} fontSize="15" fontWeight="700" fontFamily="Archivo, sans-serif">
          {doc.heroStatValue || Math.round(items.reduce((s, d) => s + d.value, 0) / Math.max(items.length, 1))}
        </text>
        <text x={cx} y={cy + 12} textAnchor="middle" fill={theme.mutedInk} fontSize="6" fontFamily="IBM Plex Mono, monospace">
          INDEX
        </text>
      </svg>
    </div>
  );
};
