import type { AspectId, FormatId, FormatSpec, ShaderId, ThemeId } from '../types/aestatic';

export interface ThemePalette {
  id: ThemeId;
  name: string;
  description: string;
  isDark: boolean;
  canvas: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  secondaryInk: string;
  mutedInk: string;
  rule: string;
  gridColor: string;
  accent: string;
  accentSoft: string;
  series: string[];
  highlightBg: string;
  highlightInk: string;
  shaderTintA: string;
  shaderTintB: string;
}

export const THEMES: Record<ThemeId, ThemePalette> = {
  paper: {
    id: 'paper',
    name: 'Warm Drafting',
    description: 'Eggplant ink on alabaster paper with hairline rules',
    isDark: false,
    canvas: '#fffcfc',
    surface: '#f8f4f4',
    surfaceAlt: '#fcf8f8',
    ink: '#14141c',
    secondaryInk: '#43394c',
    mutedInk: '#6e6674',
    rule: '#dbd7da',
    gridColor: 'rgba(205, 198, 204, 0.42)',
    accent: '#0e4c56',
    accentSoft: '#e8f1f2',
    series: ['#0e4c56', '#d95022', '#2c6e49', '#a98529', '#31263b', '#567a99', '#cda0a5'],
    highlightBg: '#e4efe8',
    highlightInk: '#133025',
    shaderTintA: '#cda0a5',
    shaderTintB: '#ad8eb6',
  },
  archival: {
    id: 'archival',
    name: 'Archival Cream',
    description: 'Classic broadsheet cream stock with vermilion & charcoal',
    isDark: false,
    canvas: '#f4efe6',
    surface: '#ebe3d6',
    surfaceAlt: '#faf6ef',
    ink: '#1d1a16',
    secondaryInk: '#3d3730',
    mutedInk: '#6c6358',
    rule: '#d2c9ba',
    gridColor: 'rgba(180, 168, 150, 0.35)',
    accent: '#c93c28',
    accentSoft: '#f6dfd9',
    series: ['#c93c28', '#1f5e5b', '#c68a1a', '#2d2d2a', '#6d7e73', '#9d5d43', '#496a81'],
    highlightBg: '#1d3c28',
    highlightInk: '#f4efe6',
    shaderTintA: '#c68a1a',
    shaderTintB: '#c93c28',
  },
  charcoal: {
    id: 'charcoal',
    name: 'Charcoal Stage',
    description: 'Dark editorial canvas with rose quartz & lavender strokes',
    isDark: true,
    canvas: '#14141c',
    surface: '#1d1b24',
    surfaceAlt: '#231f2b',
    ink: '#faf7f7',
    secondaryInk: '#f5c0c0',
    mutedInk: '#b79da2',
    rule: '#3a3138',
    gridColor: 'rgba(245, 192, 192, 0.08)',
    accent: '#f5c0c0',
    accentSoft: '#2b252c',
    series: ['#f5c0c0', '#ad8eb6', '#a0d7d1', '#e89d54', '#7ea8be', '#c78b8e', '#9dc183'],
    highlightBg: '#2b2330',
    highlightInk: '#f5c0c0',
    shaderTintA: '#ad8eb6',
    shaderTintB: '#f5c0c0',
  },
  blueprint: {
    id: 'blueprint',
    name: 'Blueprint Slate',
    description: 'Architectural marine sheet with chalk lines & amber gold',
    isDark: true,
    canvas: '#0e1d26',
    surface: '#142a36',
    surfaceAlt: '#193544',
    ink: '#f0f5f7',
    secondaryInk: '#c0dce5',
    mutedInk: '#87a8b5',
    rule: '#2b4d5f',
    gridColor: 'rgba(160, 215, 209, 0.11)',
    accent: '#f2c14e',
    accentSoft: '#1f3d4d',
    series: ['#f2c14e', '#7fd1c9', '#ea6d4a', '#a9c9e0', '#d9a441', '#5ca4a9', '#f7e1a0'],
    highlightBg: '#f2c14e',
    highlightInk: '#0e1d26',
    shaderTintA: '#2a6f85',
    shaderTintB: '#f2c14e',
  },
  pastoral: {
    id: 'pastoral',
    name: 'Pastoral Ivory',
    description: 'Daylight ivory paper with mint horizon & cobalt accents',
    isDark: false,
    canvas: '#fefffc',
    surface: '#f2f7f4',
    surfaceAlt: '#e7f5f3',
    ink: '#212724',
    secondaryInk: '#3d4c45',
    mutedInk: '#64736c',
    rule: '#d2ded8',
    gridColor: 'rgba(143, 180, 168, 0.28)',
    accent: '#0077b6',
    accentSoft: '#dff1f9',
    series: ['#0077b6', '#2a9d8f', '#e9b44c', '#d95d39', '#31493c', '#7fa8c9', '#9ac4b8'],
    highlightBg: '#d0ebe8',
    highlightInk: '#173832',
    shaderTintA: '#a0d7d1',
    shaderTintB: '#0077b6',
  },
};

export const SHADER_OPTIONS: { id: ShaderId; name: string; caption: string }[] = [
  { id: 'none', name: 'Flat Stock', caption: 'Pure paper without WebGL layer' },
  { id: 'guilloche', name: 'Guilloché Wave', caption: 'Engraved currency-style sine contours' },
  { id: 'contours', name: 'Topographic', caption: 'Slow-drifting elevation isolines' },
  { id: 'lavender-horizon', name: 'Horizon Glow', caption: 'Soft atmospheric radiant rise' },
  { id: 'dot-matrix', name: 'Stipple Field', caption: 'Organic radial drafting dots' },
  { id: 'halftone-warm', name: 'Halftone Grain', caption: 'Editorial print-screen dot wash' },
];

export interface AspectSpec {
  id: AspectId;
  label: string;
  ratio: string;
  exportWidth: number;
  exportHeight: number;
  previewWidth: number;
  previewHeight: number;
  pdfOrientation: 'portrait' | 'landscape';
}

export const ASPECTS: Record<AspectId, AspectSpec> = {
  '4:5': {
    id: '4:5',
    label: 'Editorial 4:5',
    ratio: '1080 × 1350',
    exportWidth: 1080,
    exportHeight: 1350,
    previewWidth: 560,
    previewHeight: 700,
    pdfOrientation: 'portrait',
  },
  '1:1': {
    id: '1:1',
    label: 'Square 1:1',
    ratio: '1080 × 1080',
    exportWidth: 1080,
    exportHeight: 1080,
    previewWidth: 580,
    previewHeight: 580,
    pdfOrientation: 'portrait',
  },
  '16:9': {
    id: '16:9',
    label: 'Deck 16:9',
    ratio: '1600 × 900',
    exportWidth: 1600,
    exportHeight: 900,
    previewWidth: 688,
    previewHeight: 387,
    pdfOrientation: 'landscape',
  },
  '9:16': {
    id: '9:16',
    label: 'Story 9:16',
    ratio: '1080 × 1920',
    exportWidth: 1080,
    exportHeight: 1920,
    previewWidth: 420,
    previewHeight: 746,
    pdfOrientation: 'portrait',
  },
  A4: {
    id: 'A4',
    label: 'Print A4',
    ratio: '1240 × 1754',
    exportWidth: 1240,
    exportHeight: 1754,
    previewWidth: 520,
    previewHeight: 735,
    pdfOrientation: 'portrait',
  },
};

export const FORMAT_REGISTRY: FormatSpec[] = [
  {
    id: 'guilloche-rank',
    index: '01',
    name: 'Guilloché Ranked Ledger',
    shortName: 'Guilloché Rank',
    family: 'Ranking',
    description: 'Forbes-style wealth & leaderboard rows backed by engraved wave patterns and delta badges.',
    reference: 'Ranked Editorial Ledger',
    bestFor: 'Top 5–8 people, companies, or capital rankings',
  },
  {
    id: 'horizon-bar',
    index: '02',
    name: 'Horizon Photo Bar',
    shortName: 'Horizon Bars',
    family: 'Trend',
    description: 'Tall solar columns rising from behind a dramatic editorial landscape cutout with comparison roundels.',
    reference: 'Photo-Layered Bar Chart',
    bestFor: 'Monthly tourism, climate, or seasonal volume',
  },
  {
    id: 'curved-arc',
    index: '03',
    name: 'Curved Arc Ribbon',
    shortName: 'Curved Arcs',
    family: 'Ranking',
    description: 'Swept concentric quarter-circle ribbons with circular monogram emblems and end counts.',
    reference: 'Global Ranked Arc',
    bestFor: 'Top 6–12 countries, treaties, or ranked leaders',
  },
  {
    id: 'waffle-100',
    index: '04',
    name: '100-Square Waffle Matrix',
    shortName: 'Waffle 100',
    family: 'Distribution',
    description: 'Ten-by-ten proportional square grid paired with macro bracket summaries.',
    reference: 'Unit Share Matrix',
    bestFor: 'Shares summing to 100% with clear sub-groups',
  },
  {
    id: 'dual-spline-kpi',
    index: '05',
    name: 'Dual Spline + Hero Stat',
    shortName: 'Spline + KPI',
    family: 'Trend',
    description: 'Organic dual Bezier lines with a circled peak value beside a bold tinted YOY highlight block.',
    reference: 'Core Metrics Slide',
    bestFor: 'YoY comparisons and growth trajectory highlights',
  },
  {
    id: 'comparison-curve',
    index: '06',
    name: 'Comparison Growth Curves',
    shortName: 'Growth Curves',
    family: 'Trend',
    description: 'Opposing smooth exponential curves with soft gradient shading and left-column stat anchors.',
    reference: 'Clinical Outcomes Curve',
    bestFor: 'A vs. B outcome studies and cumulative gains',
  },
  {
    id: 'waves-area',
    index: '07',
    name: 'Waves of Disruption Area',
    shortName: 'Disruption Wave',
    family: 'Trend',
    description: 'Overlapping translucent historical waves with a vertical inflection callout pin.',
    reference: 'Disruption Area Graph',
    bestFor: 'Market transitions and incumbent vs. challenger eras',
  },
  {
    id: 'pictogram-grid',
    index: '08',
    name: 'Pictogram Cohort Grid',
    shortName: 'Pictogram Grid',
    family: 'Distribution',
    description: 'One hundred stylized vector figures divided into color-coded cohorts with bracketed takeaways.',
    reference: 'Population Unit Grid',
    bestFor: 'Survey splits, demographics, and certification stats',
  },
  {
    id: 'diverging-bar',
    index: '09',
    name: 'Diverging Sentiment Bar',
    shortName: 'Sentiment Bar',
    family: 'Distribution',
    description: 'Full-width proportional stacked strip with bold internal percentages and clean inline legend.',
    reference: 'Economist Outlook Strip',
    bestFor: 'Likert scales, policy sentiment, and 2-horizon forecasts',
  },
  {
    id: 'paired-donuts',
    index: '10',
    name: 'Paired Ring Breakdown',
    shortName: 'Paired Rings',
    family: 'Distribution',
    description: 'Twin crisp architectural donut charts with orthogonal leader callouts.',
    reference: 'Dual Impact Rings',
    bestFor: 'Comparing two binary or ternary dimensions side-by-side',
  },
  {
    id: 'arch-treemap',
    index: '11',
    name: 'Architectural Treemap',
    shortName: 'Arch Treemap',
    family: 'Distribution',
    description: 'Exact proportional colored blocks with dotted sub-breakdowns and bold percentage headlines.',
    reference: 'Portfolio Holding Map',
    bestFor: 'NAV allocation, budgets, and nested sector weights',
  },
  {
    id: 'torn-hero',
    index: '12',
    name: 'Torn-Paper Hero Collage',
    shortName: 'Torn Hero',
    family: 'Narrative',
    description: 'Monumental metric stamped on a dark ripped-paper slab paired with crisp deck and breakdown chips.',
    reference: 'Editorial Beat Cover',
    bestFor: 'Single headline-grabbing quarterly or macro numbers',
  },
  {
    id: 'drafting-triptych',
    index: '13',
    name: 'Chamfered Drafting Triptych',
    shortName: 'Drafting Triptych',
    family: 'Narrative',
    description: 'Three chamfered-corner architectural plates with halftone dot fields, vermilion focus, and line diagrams.',
    reference: 'Technical Architecture Cards',
    bestFor: 'Three strategic pillars, phases, or product stats',
  },
  {
    id: 'case-dossier',
    index: '14',
    name: 'Executive Case Dossier',
    shortName: 'Case Dossier',
    family: 'Narrative',
    description: 'Archival fact sheet with mini KPI triad, spectrum balance slider, and three proof plates.',
    reference: 'Healthcare Case Sheet',
    bestFor: 'Customer impact stories and quarterly dossiers',
  },
  {
    id: 'portrait-index',
    index: '15',
    name: 'Multi-Column Portrait Index',
    shortName: 'Portrait Index',
    family: 'Ranking',
    description: 'Two-column hairline index with tinted square monogram cards and right-aligned tabular totals.',
    reference: 'Creator Earnings Index',
    bestFor: '8–12 ranked creators, brands, funds, or products',
  },
  {
    id: 'radial-polar',
    index: '16',
    name: 'Radial Concentric Polar',
    shortName: 'Polar Rings',
    family: 'Ranking',
    description: 'Drafting-compass concentric degree arcs measuring comparative performance against a center benchmark.',
    reference: 'Compass Index Dial',
    bestFor: 'Benchmark scores, capability indices, and regional reach',
  },
];

export const FORMAT_BY_ID: Record<FormatId, FormatSpec> = Object.fromEntries(
  FORMAT_REGISTRY.map((f) => [f.id, f])
) as Record<FormatId, FormatSpec>;

// WCAG Relative Luminance Contrast Ratio Utility
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number {
  try {
    const l1 = luminance(hexA);
    const l2 = luminance(hexB);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
  } catch {
    return 1;
  }
}

export function formatValue(value: number, prefix = '', suffix = ''): string {
  const formatted = Number.isInteger(value)
    ? value.toLocaleString('en-US')
    : value.toLocaleString('en-US', { maximumFractionDigits: 1 });
  return `${prefix}${formatted}${suffix}`;
}
