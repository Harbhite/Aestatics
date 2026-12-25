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
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (full.length !== 6) return false;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.52;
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

/* -------------------------------------------------------------------------- */
/* 09. Diverging Sentiment Bar (Refined Rounded Strip + Scale Ticks)          */
/* -------------------------------------------------------------------------- */
export const DivergingBarChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const items = doc.data.slice(0, 6);
  const primaryPcts = normalizePct(items.map((d) => d.value));
  const mutedDiverging = theme.isDark
    ? ['#c89b54', '#e3c679', '#6e7278', '#6898c9', '#315780', '#4f6d82']
    : ['#a67d37', '#d8b65c', '#d8d9db', '#5584b8', '#1e3c64', '#4b6c88'];
  const colors = doc.paletteOverride?.length ? doc.paletteOverride : mutedDiverging;

  const hasTrueSecondary = items.some((d) => d.secondaryValue !== undefined && d.secondaryValue > 0);
  const secPcts = hasTrueSecondary
    ? normalizePct(items.map((d) => d.secondaryValue ?? 0))
    : null;

  return (
    <div className="flex h-full min-h-0 flex-col justify-center gap-5 overflow-hidden">
      {/* Clean inline legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-ui text-[10.5px]" style={{ color: theme.secondaryInk }}>
        {items.map((item, idx) => (
          <span key={item.id || idx} className="inline-flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-[2px]"
              style={{ backgroundColor: item.color || colors[idx % colors.length] }}
            />
            <span>{item.label}</span>
            <span className="font-mono text-[10px] font-semibold tabular-nums" style={{ color: theme.ink }}>
              {Math.round(primaryPcts[idx])}%
            </span>
          </span>
        ))}
      </div>

      {/* Primary strip */}
      <div>
        <div className="mb-1.5 flex items-baseline justify-between font-mono text-[9px] uppercase tracking-[0.06em]" style={{ color: theme.mutedInk }}>
          <span>{doc.series.primaryName || 'Primary distribution'}</span>
          <span>100% normalized share</span>
        </div>
        <div
          className="flex h-14 w-full overflow-hidden rounded-[6px] p-[1px]"
          style={{ backgroundColor: theme.rule }}
        >
          {items.map((item, idx) => {
            const pct = primaryPcts[idx];
            const bg = item.color || colors[idx % colors.length];
            const fg = isLightHex(bg) ? '#14141c' : '#ffffff';
            return (
              <motion.div
                key={item.id || idx}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ ...SPRINGS.datum, delay: idx * 0.035 }}
                style={{
                  width: `${pct}%`,
                  backgroundColor: bg,
                  transformOrigin: 'left',
                  color: fg,
                  borderRight: idx < items.length - 1 ? `1.5px solid ${theme.canvas}` : undefined,
                }}
                className="flex items-center justify-center font-display-expanded font-bold tracking-tight tabular-nums first:rounded-l-[5px] last:rounded-r-[5px]"
              >
                {pct >= 9 ? (
                  <span className="text-[14px]">{Math.round(pct)}%</span>
                ) : pct >= 5.2 ? (
                  <span className="text-[10px]">{Math.round(pct)}%</span>
                ) : (
                  ''
                )}
              </motion.div>
            );
          })}
        </div>
        <div className="mt-1.5 flex justify-between font-mono text-[8px] tabular-nums" style={{ color: theme.mutedInk }}>
          <span>0%</span>
          <span>25%</span>
          <span>50%</span>
          <span>75%</span>
          <span>100%</span>
        </div>
      </div>

      {/* Optional secondary strip */}
      {secPcts && (
        <div>
          <div className="mb-1.5 flex items-baseline justify-between font-mono text-[9px] uppercase tracking-[0.06em]" style={{ color: theme.mutedInk }}>
            <span>{doc.series.secondaryName || 'Comparative distribution'}</span>
            <span>Secondary series</span>
          </div>
          <div
            className="flex h-10 w-full overflow-hidden rounded-[6px] p-[1px]"
            style={{ backgroundColor: theme.rule }}
          >
            {items.map((item, idx) => {
              const pct = secPcts[idx];
              const bg = item.color || colors[idx % colors.length];
              const fg = isLightHex(bg) ? '#14141c' : '#ffffff';
              return (
                <motion.div
                  key={`s-${item.id || idx}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ ...SPRINGS.datum, delay: 0.08 + idx * 0.035 }}
                  style={{
                    width: `${pct}%`,
                    backgroundColor: bg,
                    transformOrigin: 'left',
                    color: fg,
                    borderRight: idx < items.length - 1 ? `1.5px solid ${theme.canvas}` : undefined,
                  }}
                  className="flex items-center justify-center font-display-expanded text-xs font-bold tabular-nums first:rounded-l-[5px] last:rounded-r-[5px]"
                >
                  {pct >= 10 ? `${Math.round(pct)}%` : pct >= 7 ? `${Math.round(pct)}` : ''}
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
/* 10. Paired Ring Breakdown (True Open Thin Rings + Clean Ledger)            */
/* -------------------------------------------------------------------------- */
export const PairedDonutsChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const colors = getPalette(doc, theme);
  const cPrimary = doc.data[0]?.color || colors[0] || theme.accent;
  const cSecondary = doc.data[1]?.color || (theme.isDark ? 'rgba(255,255,255,0.16)' : colors[1] || '#cbd2d0');

  const d0 = Math.max(0, doc.data[0]?.value ?? 74);
  const d1 = Math.max(0, doc.data[1]?.value ?? 26);
  const sumA = d0 + d1 || 1;
  const pctA = Math.round((d0 / sumA) * 100);

  const d2 = Math.max(0, doc.data[2]?.value ?? doc.data[0]?.secondaryValue ?? 59);
  const d3 = Math.max(0, doc.data[3]?.value ?? doc.data[1]?.secondaryValue ?? 41);
  const sumB = d2 + d3 || 1;
  const pctB = Math.round((d2 / sumB) * 100);

  const pairAHeading =
    doc.data[0]?.group && doc.data[1]?.group && doc.data[0].group === doc.data[1].group
      ? doc.data[0].group
      : doc.series.primaryName || 'Primary Split';
  const pairBHeading =
    doc.data[2]?.group && doc.data[3]?.group && doc.data[2].group === doc.data[3].group
      ? doc.data[2].group
      : doc.series.secondaryName || 'Secondary Split';

  const pairs = [
    {
      heading: pairAHeading,
      leftVal: pctA,
      leftLabel: doc.data[0]?.label || 'Segment A',
      rightVal: 100 - pctA,
      rightLabel: doc.data[1]?.label || 'Segment B',
    },
    {
      heading: pairBHeading,
      leftVal: pctB,
      leftLabel: doc.data[2]?.label || 'Cohort C',
      rightVal: 100 - pctB,
      rightLabel: doc.data[3]?.label || 'Cohort D',
    },
  ];

  const r = 46;
  const strokeW = 11;
  const circ = 2 * Math.PI * r;

  return (
    <div className="grid h-full min-h-0 grid-cols-2 items-center gap-6 overflow-hidden">
      {pairs.map((p, idx) => {
        const dashA = (p.leftVal / 100) * circ;
        return (
          <div key={idx} className="flex flex-col items-center gap-3">
            <div
              className="truncate font-mono text-[9.5px] font-medium uppercase tracking-[0.08em]"
              style={{ color: theme.mutedInk }}
            >
              {p.heading}
            </div>

            {/* True transparent-center architectural ring */}
            <svg viewBox="0 0 120 120" className="h-32 w-32 sm:h-36 sm:w-36" preserveAspectRatio="xMidYMid meet">
              <circle
                cx="60"
                cy="60"
                r={r}
                fill="none"
                stroke={cSecondary}
                strokeOpacity={theme.isDark ? 0.55 : 0.3}
                strokeWidth={strokeW}
              />
              <motion.circle
                cx="60"
                cy="60"
                r={r}
                fill="none"
                stroke={cPrimary}
                strokeWidth={strokeW}
                strokeLinecap="butt"
                strokeDasharray={`${dashA} ${circ}`}
                transform="rotate(-90 60 60)"
                initial={{ strokeDasharray: `0 ${circ}` }}
                animate={{ strokeDasharray: `${dashA} ${circ}` }}
                transition={{ duration: 0.72, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
              />
              <text
                x="60"
                y="58"
                textAnchor="middle"
                dominantBaseline="central"
                fill={theme.ink}
                fontSize="24"
                fontWeight="700"
                fontFamily="Archivo, sans-serif"
              >
                {p.leftVal}%
              </text>
              <text
                x="60"
                y="75"
                textAnchor="middle"
                fill={theme.mutedInk}
                fontSize="6.5"
                fontFamily="IBM Plex Mono, monospace"
                letterSpacing="0.06em"
              >
                {p.leftLabel.slice(0, 14).toUpperCase()}
              </text>
            </svg>

            {/* Clean two-row ledger underneath */}
            <div className="w-full max-w-[180px] border-t" style={{ borderColor: theme.rule }}>
              <div className="flex items-center justify-between gap-2 border-b py-1.5 text-[10px]" style={{ borderColor: theme.rule }}>
                <span className="flex min-w-0 items-center gap-1.5" style={{ color: theme.secondaryInk }}>
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: cPrimary }} />
                  <span className="truncate">{p.leftLabel}</span>
                </span>
                <span className="shrink-0 font-mono font-semibold tabular-nums" style={{ color: theme.ink }}>
                  {p.leftVal}%
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 py-1.5 text-[10px]">
                <span className="flex min-w-0 items-center gap-1.5" style={{ color: theme.secondaryInk }}>
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: cSecondary }} />
                  <span className="truncate">{p.rightLabel}</span>
                </span>
                <span className="shrink-0 font-mono font-semibold tabular-nums" style={{ color: theme.ink }}>
                  {p.rightVal}%
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 11. Architectural Treemap (Clean Contrast Blocks, No Clipart)              */
/* -------------------------------------------------------------------------- */
export const ArchTreemapChart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
  const items = [...doc.data].sort((a, b) => b.value - a.value).slice(0, 5);
  const total = items.reduce((s, d) => s + Math.max(0.1, d.value), 0);
  const fallbackColors = getPalette(doc, theme);
  const pct = (val: number) => `${((val / total) * 100).toFixed(1)}%`;

  return (
    <div className="grid h-full min-h-0 grid-cols-[1.5fr_1fr] gap-1.5 overflow-hidden">
      <div className="flex min-h-0 flex-col gap-1.5">
        {items.slice(0, 2).map((item, idx) => {
          const bg = item.color || fallbackColors[idx % fallbackColors.length];
          const light = isLightHex(bg);
          const fg = light ? '#14141c' : '#ffffff';
          const ruleColor = light ? 'rgba(20,20,28,0.2)' : 'rgba(255,255,255,0.28)';
          return (
            <motion.div
              key={item.id || idx}
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ ...SPRINGS.sheet, delay: idx * 0.04 }}
              className={`flex min-h-0 flex-col justify-between overflow-hidden rounded-[5px] ${compact ? 'p-2.5' : 'p-3.5'}`}
              style={{
                backgroundColor: bg,
                color: fg,
                flex: Math.max(1, item.value),
              }}
            >
              <div className="min-w-0">
                <div className="truncate font-mono text-[8px] font-medium uppercase tracking-[0.06em] opacity-85">
                  {item.label}
                </div>
                <div className={`mt-1 font-display-expanded font-bold tracking-tight tabular-nums leading-none ${compact ? 'text-2xl' : 'text-3xl sm:text-4xl'}`}>
                  {pct(item.value)}
                </div>
              </div>
              {!compact && (
                <div
                  className="flex items-center justify-between gap-2 border-t border-dotted pt-1.5 font-mono text-[9px]"
                  style={{ borderColor: ruleColor }}
                >
                  <span className="truncate opacity-85">{item.sublabel || item.group || 'Core holding'}</span>
                  <span className="shrink-0 font-semibold tabular-nums">
                    {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
                  </span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="flex min-h-0 flex-col gap-1.5">
        {items.slice(2, 5).map((item, idx) => {
          const bg = item.color || fallbackColors[(idx + 2) % fallbackColors.length];
          const light = isLightHex(bg);
          const fg = light ? '#14141c' : '#ffffff';
          return (
            <motion.div
              key={item.id || idx + 2}
              initial={{ opacity: 0, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ ...SPRINGS.sheet, delay: 0.08 + idx * 0.04 }}
              className={`flex min-h-0 flex-col justify-between overflow-hidden rounded-[5px] ${compact ? 'p-2' : 'p-2.5'}`}
              style={{
                backgroundColor: bg,
                color: fg,
                flex: Math.max(0.95, item.value),
              }}
            >
              <div className="min-w-0">
                <div className="truncate font-mono text-[7.5px] font-medium uppercase tracking-[0.04em] opacity-85">
                  {item.label}
                </div>
                <div className="mt-0.5 flex items-baseline justify-between gap-1">
                  <span className={`font-display-expanded font-bold tracking-tight tabular-nums leading-tight ${compact ? 'text-base' : 'text-xl'}`}>
                    {pct(item.value)}
                  </span>
                  {!compact && (
                    <span className="shrink-0 font-mono text-[8.5px] opacity-80 tabular-nums">
                      {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 12. Torn-Paper Hero Collage (Refined Broadsheet Cover Slab)                */
/* -------------------------------------------------------------------------- */
export const TornHeroChart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
  const slabBg = theme.isDark ? '#f2ede4' : theme.ink;
  const slabInk = theme.isDark ? '#14141c' : theme.canvas;
  const stripItems = doc.data.slice(0, 4);

  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-2.5 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRINGS.sheet}
        className={`torn-paper-slab relative mx-auto flex min-h-0 w-full flex-1 flex-col items-center justify-center text-center ${compact ? 'px-4 py-3' : 'px-6 py-5'}`}
        style={{ backgroundColor: slabBg, color: slabInk }}
      >
        <div
          className="font-mono text-[8.5px] font-semibold uppercase tracking-[0.16em]"
          style={{ color: slabInk, opacity: 0.85 }}
        >
          {doc.heroStatLabel || 'KEY METRIC'}
        </div>
        <div
          className="mt-1 font-display-expanded font-extrabold leading-none tracking-[-0.045em] tabular-nums"
          style={{ color: slabInk, fontSize: compact ? '2.4rem' : 'clamp(2.8rem, 6vw, 4.6rem)' }}
        >
          {doc.heroStatValue || formatValue(doc.data[0]?.value ?? 4.0, doc.unitPrefix)}
        </div>
        <div className="mt-2 h-[1px] w-10" style={{ backgroundColor: slabInk, opacity: 0.3 }} />
        <p
          className={`mt-2 max-w-[34ch] font-editorial-italic leading-snug ${compact ? 'text-[13px]' : 'text-base sm:text-lg'}`}
          style={{ color: slabInk, opacity: 0.94 }}
        >
          {doc.heroStatNote || 'Record quarterly momentum'}
        </p>
      </motion.div>

      <div className="grid shrink-0 grid-cols-2 gap-1.5">
        {stripItems.map((item, idx) => (
          <div
            key={item.id || idx}
            className="flex flex-col justify-between gap-0.5 rounded-[5px] border px-2.5 py-1.5 sm:flex-row sm:items-center sm:gap-2"
            style={{ borderColor: theme.rule, backgroundColor: theme.surfaceAlt }}
          >
            <div className="min-w-0">
              <div className="truncate font-ui text-[9.5px] font-medium" style={{ color: theme.ink }}>
                {item.label}
              </div>
              {!compact && item.delta && (
                <div className="font-mono text-[8px] tabular-nums" style={{ color: theme.mutedInk }}>
                  {item.delta}
                </div>
              )}
            </div>
            <span className="shrink-0 font-display-expanded text-xs font-bold tabular-nums sm:text-sm" style={{ color: theme.ink }}>
              {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 13. Chamfered Drafting Triptych (Sleek Architectural Spec Plates)          */
/* -------------------------------------------------------------------------- */
export const DraftingTriptychChart: React.FC<ChartProps> = ({ doc, theme, compact }) => {
  const isNarrowAspect = doc.aspect === '9:16';
  const pillars = (
    doc.highlights.length >= 3
      ? doc.highlights
      : doc.data.map((d, i) => ({
          kicker: `0${i + 1}`,
          title: d.label,
          value: formatValue(d.value, doc.unitPrefix, doc.unitSuffix),
          detail: d.note || d.sublabel || 'Structured capability pillar.',
        }))
  ).slice(0, 3);

  const diagrams = [
    (stroke: string) => (
      <svg viewBox="0 0 120 84" className={compact ? 'h-10 w-14' : 'h-14 w-20'}>
        <circle cx="60" cy="40" r="30" fill="none" stroke={stroke} strokeOpacity="0.92" strokeWidth="1.2" />
        <circle cx="60" cy="45" r="22" fill="none" stroke={stroke} strokeOpacity="0.72" strokeWidth="1.1" />
        <circle cx="60" cy="50" r="14" fill="none" stroke={stroke} strokeOpacity="0.58" strokeWidth="1" />
        <circle cx="60" cy="55" r="6" fill="none" stroke={stroke} strokeOpacity="0.48" strokeWidth="0.9" />
      </svg>
    ),
    (stroke: string) => (
      <svg viewBox="0 0 120 84" className={compact ? 'h-10 w-14' : 'h-14 w-20'}>
        <polygon points="60,8 98,70 22,70" fill="none" stroke={stroke} strokeOpacity="0.92" strokeWidth="1.2" />
        <line x1="60" y1="8" x2="60" y2="70" stroke={stroke} strokeOpacity="0.55" strokeWidth="0.95" strokeDasharray="2 2" />
        <polyline points="32,70 60,26 88,70" fill="none" stroke={stroke} strokeOpacity="0.72" strokeWidth="1.1" />
        <polyline points="42,70 60,42 78,70" fill="none" stroke={stroke} strokeOpacity="0.58" strokeWidth="1" />
      </svg>
    ),
    (stroke: string) => (
      <svg viewBox="0 0 120 84" className={compact ? 'h-10 w-14' : 'h-14 w-20'}>
        <circle cx="60" cy="28" r="18" fill="none" stroke={stroke} strokeOpacity="0.88" strokeWidth="1.2" />
        <circle cx="46" cy="52" r="18" fill="none" stroke={stroke} strokeOpacity="0.72" strokeWidth="1.1" />
        <circle cx="74" cy="52" r="18" fill="none" stroke={stroke} strokeOpacity="0.72" strokeWidth="1.1" />
      </svg>
    ),
  ];

  return (
    <div className={`grid h-full min-h-0 gap-2 overflow-hidden ${isNarrowAspect ? 'grid-cols-1' : 'grid-cols-3'}`}>
      {pillars.map((p, idx) => {
        const isHero = idx === 0;
        const bg = isHero
          ? theme.isDark ? theme.accent : theme.ink
          : theme.surfaceAlt;
        const fg = isHero
          ? isLightHex(bg) ? '#14141c' : '#ffffff'
          : theme.ink;
        const ruleColor = isHero
          ? isLightHex(bg) ? 'rgba(20,20,28,0.18)' : 'rgba(255,255,255,0.2)'
          : theme.rule;

        return (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRINGS.sheet, delay: idx * 0.05 }}
            className={`chamfer-card flex min-h-0 flex-col justify-between border ${compact ? 'p-2.5' : 'p-3.5'}`}
            style={{
              backgroundColor: bg,
              color: fg,
              borderColor: isHero ? 'transparent' : theme.rule,
            }}
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-[8px] uppercase tracking-[0.12em] opacity-65">
                  {p.kicker || `0${idx + 1}`}
                </span>
                <span className="h-1.5 w-1.5 rounded-full opacity-55" style={{ backgroundColor: fg }} />
              </div>
              <h4
                className={`mt-1 min-h-[2.45em] font-display-expanded font-bold leading-tight tracking-tight ${compact ? 'text-[11px]' : 'text-[13px]'}`}
              >
                {p.title}
              </h4>
              {!isNarrowAspect && (
                <div className={`flex items-center justify-center ${compact ? 'my-1.5' : 'my-3 py-1'}`}>
                  {diagrams[idx](fg)}
                </div>
              )}
            </div>

            <div className="border-t pt-2" style={{ borderColor: ruleColor }}>
              <div className={`font-display-expanded font-bold tracking-tight tabular-nums leading-none ${compact ? 'text-sm' : 'text-lg'}`}>
                {p.value}
              </div>
              <p className={`mt-1 font-ui leading-snug opacity-80 ${compact ? 'line-clamp-2 text-[8px]' : 'line-clamp-3 text-[9.5px]'}`}>
                {p.detail}
              </p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 14. Executive Case Dossier (Clean Archival Sheet, Theme-Native Hierarchy)  */
/* -------------------------------------------------------------------------- */
export const CaseDossierChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const accent = theme.accent;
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

  const vals = doc.data.map((d) => Math.max(0, d.value));
  const maxV = Math.max(...vals, 1);
  const avgV = vals.reduce((a, b) => a + b, 0) / Math.max(vals.length, 1);
  const markerPct = Math.round(Math.min(92, Math.max(12, (avgV / maxV) * 100)));

  return (
    <div className="flex h-full min-h-0 flex-col justify-between gap-3 overflow-hidden">
      {/* Executive subject band + precision spectrum marker */}
      <div
        className="grid grid-cols-[1.15fr_1fr] items-center gap-4 rounded-[6px] border p-3.5"
        style={{ borderColor: theme.rule, backgroundColor: theme.surfaceAlt }}
      >
        <div className="flex flex-col justify-between gap-3">
          <div>
            <div className="font-mono text-[8.5px] uppercase tracking-[0.1em]" style={{ color: theme.mutedInk }}>
              Subject · {doc.meta.dateLabel}
            </div>
            <div className="mt-0.5 truncate font-editorial-italic text-[17px] leading-tight" style={{ color: theme.ink }}>
              {doc.heroStatLabel || doc.meta.title}
            </div>
          </div>

          <div>
            <div
              className="relative h-1.5 w-full rounded-full"
              style={{ backgroundColor: theme.rule }}
            >
              <div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ width: `${markerPct}%`, backgroundColor: accent }}
              />
              <span
                className="absolute -top-[4px] h-3.5 w-[2px] -translate-x-1/2 rounded-full"
                style={{ left: `${markerPct}%`, backgroundColor: theme.ink }}
              />
            </div>
            <div className="mt-2.5 flex justify-between font-mono text-[8px] uppercase tracking-wider" style={{ color: theme.mutedInk }}>
              <span>Min</span>
              <span style={{ color: theme.ink }}>Mean · {markerPct}%</span>
              <span>Peak</span>
            </div>
          </div>
        </div>

        {/* Clean border-divided KPI triad */}
        <div className="grid grid-cols-3 gap-1.5">
          {triad.map((item, i) => (
            <div
              key={item.id || i}
              className="flex flex-col justify-between rounded-[4px] border-t-2 px-2 py-2"
              style={{
                borderColor: i === 0 ? accent : theme.rule,
                backgroundColor: theme.canvas,
              }}
            >
              <div className="font-display-expanded text-[13px] font-bold tabular-nums leading-none" style={{ color: theme.ink }}>
                {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
              </div>
              <div className="mt-1.5 line-clamp-2 font-ui text-[8px] leading-tight" style={{ color: theme.mutedInk }}>
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Three refined proof plates */}
      <div className="grid min-h-0 flex-1 grid-cols-3 gap-2.5">
        {cards.map((card, i) => (
          <div
            key={i}
            className="flex flex-col justify-between rounded-[6px] border p-3"
            style={{
              borderColor: theme.rule,
              backgroundColor: i === 0 ? theme.accentSoft : theme.canvas,
            }}
          >
            <div>
              <div className="font-mono text-[8px] opacity-60" style={{ color: theme.mutedInk }}>
                0{i + 1}
              </div>
              <div className="mt-0.5 line-clamp-2 font-mono text-[8.5px] font-medium uppercase leading-tight tracking-[0.05em]" style={{ color: theme.secondaryInk }}>
                {card.title}
              </div>
              <div className="mt-2 font-display-expanded text-2xl font-bold tracking-tight tabular-nums leading-none" style={{ color: theme.ink }}>
                {card.value}
              </div>
            </div>
            <p className="mt-2 line-clamp-3 font-ui text-[9.5px] leading-snug" style={{ color: theme.secondaryInk }}>
              {card.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 15. Multi-Column Portrait Index (Fixed Dividers + Aligned Rank Column)     */
/* -------------------------------------------------------------------------- */
export const PortraitIndexChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const isWide = doc.aspect === '16:9';
  const items = doc.data.slice(0, isWide ? 6 : 10);
  const colors = getPalette(doc, theme);
  const mid = Math.ceil(items.length / 2);
  const left = items.slice(0, mid);
  const right = items.slice(mid);

  const renderCol = (col: typeof items, offset: number) => (
    <div className="flex flex-col border-t" style={{ borderColor: theme.ink }}>
      {col.map((item, i) => {
        const rank = offset + i + 1;
        const bg = colors[(rank - 1) % colors.length];
        const initials = getInitials(item.label, item.initials);
        return (
          <motion.div
            key={item.id || rank}
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...SPRINGS.datum, delay: rank * 0.025 }}
            className="flex items-center gap-2.5 border-b py-2"
            style={{ borderColor: theme.rule }}
          >
            <span className="w-4 shrink-0 font-mono text-[9.5px] tabular-nums" style={{ color: theme.mutedInk }}>
              {String(rank).padStart(2, '0')}
            </span>
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[4px] font-editorial-italic text-[13px] font-medium text-white"
              style={{ backgroundColor: bg }}
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate font-editorial-italic text-[15px] leading-tight" style={{ color: theme.ink }}>
                {item.label}
              </div>
              <div className="truncate font-ui text-[9px]" style={{ color: theme.mutedInk }}>
                {item.sublabel || item.group || 'Ranked entry'}
              </div>
            </div>
            <div className="shrink-0 font-display-expanded text-[13.5px] font-semibold tabular-nums" style={{ color: theme.ink }}>
              {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
            </div>
          </motion.div>
        );
      })}
    </div>
  );

  return (
    <div className="grid h-full min-h-0 grid-cols-2 items-center gap-x-6 overflow-hidden">
      {renderCol(left, 0)}
      {renderCol(right, left.length)}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 16. Radial Concentric Polar (Instrument Dial + Compass Ticks)              */
/* -------------------------------------------------------------------------- */
export const RadialPolarChart: React.FC<ChartProps> = ({ doc, theme }) => {
  const items = doc.data.slice(0, 7);
  const maxVal = Math.max(...items.map((d) => Math.max(0, d.value)), 1);
  const colors = getPalette(doc, theme);
  const cx = 132;
  const cy = 132;
  const maxR = 100;
  const minR = 34;
  const step = (maxR - minR) / Math.max(items.length, 1);
  const strokeW = Math.max(4.5, step - 4);

  return (
    <div className="grid h-full min-h-0 grid-cols-[1.18fr_0.92fr] items-center gap-4 overflow-hidden">
      <svg viewBox="0 0 264 264" className="mx-auto h-full max-h-[280px] w-full" preserveAspectRatio="xMidYMid meet">
        {/* Outer compass ring & hairline crosshairs */}
        <circle cx={cx} cy={cy} r={maxR + 12} fill="none" stroke={theme.rule} strokeWidth="0.6" strokeDasharray="2 4" />
        <line x1={cx - maxR - 14} y1={cy} x2={cx + maxR + 14} y2={cy} stroke={theme.rule} strokeWidth="0.6" strokeOpacity="0.65" />
        <line x1={cx} y1={cy - maxR - 14} x2={cx} y2={cy + maxR + 14} stroke={theme.rule} strokeWidth="0.6" strokeOpacity="0.65" />

        {/* Subtle degree ticks */}
        {[0, 90, 180, 270].map((deg) => {
          const rad = ((deg - 90) * Math.PI) / 180;
          const tx = cx + (maxR + 20) * Math.cos(rad);
          const ty = cy + (maxR + 20) * Math.sin(rad);
          return (
            <text
              key={deg}
              x={tx}
              y={ty + 0.5}
              textAnchor="middle"
              dominantBaseline="central"
              fill={theme.mutedInk}
              fontSize="7.2"
              fontFamily="IBM Plex Mono, monospace"
            >
              {deg}°
            </text>
          );
        })}

        {items.map((item, idx) => {
          const r = maxR - idx * step;
          const circ = 2 * Math.PI * r;
          const pct = Math.min(0.94, Math.max(0.12, Math.max(0, item.value) / maxVal));
          const c = item.color || colors[idx % colors.length];
          return (
            <g key={item.id || idx}>
              <circle cx={cx} cy={cy} r={r} fill="none" stroke={theme.rule} strokeOpacity="0.32" strokeWidth={strokeW} />
              <motion.circle
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke={c}
                strokeWidth={strokeW}
                strokeLinecap="round"
                transform={`rotate(-90 ${cx} ${cy})`}
                initial={{ strokeDasharray: `0 ${circ}` }}
                animate={{ strokeDasharray: `${pct * circ * 0.88} ${circ}` }}
                transition={{ duration: 0.72, delay: idx * 0.045, ease: [0.16, 1, 0.3, 1] }}
              />
            </g>
          );
        })}

        <circle cx={cx} cy={cy} r={minR - 7} fill={theme.surfaceAlt} stroke={theme.rule} strokeWidth="0.9" />
        <text
          x={cx}
          y={cy - 2}
          textAnchor="middle"
          dominantBaseline="central"
          fill={theme.ink}
          fontSize="14.5"
          fontWeight="700"
          fontFamily="Archivo, sans-serif"
        >
          {doc.heroStatValue || Math.round(items.reduce((s, d) => s + d.value, 0) / Math.max(items.length, 1))}
        </text>
        <text
          x={cx}
          y={cy + 10.5}
          textAnchor="middle"
          fill={theme.mutedInk}
          fontSize="6.2"
          fontFamily="IBM Plex Mono, monospace"
          letterSpacing="0.08em"
        >
          INDEX
        </text>
      </svg>

      {/* Zero-overlap crisp right-side tabular legend */}
      <div className="flex flex-col border-t" style={{ borderColor: theme.rule }}>
        {items.map((item, idx) => (
          <div
            key={item.id || idx}
            className="flex items-center justify-between gap-2 border-b py-1.5"
            style={{ borderColor: theme.rule }}
          >
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: item.color || colors[idx % colors.length] }}
              />
              <span className="truncate font-ui text-[10.5px]" style={{ color: theme.secondaryInk }}>
                {item.label}
              </span>
            </span>
            <span className="shrink-0 font-mono text-[10.5px] font-semibold tabular-nums" style={{ color: theme.ink }}>
              {formatValue(item.value, doc.unitPrefix, doc.unitSuffix)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
