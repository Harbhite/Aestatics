export type FormatId =
  | 'guilloche-rank'
  | 'horizon-bar'
  | 'curved-arc'
  | 'waffle-100'
  | 'dual-spline-kpi'
  | 'comparison-curve'
  | 'waves-area'
  | 'pictogram-grid'
  | 'diverging-bar'
  | 'paired-donuts'
  | 'arch-treemap'
  | 'torn-hero'
  | 'drafting-triptych'
  | 'case-dossier'
  | 'portrait-index'
  | 'radial-polar';

export type ThemeId = 'paper' | 'archival' | 'charcoal' | 'blueprint' | 'pastoral';

export type ShaderId =
  | 'none'
  | 'guilloche'
  | 'contours'
  | 'lavender-horizon'
  | 'dot-matrix'
  | 'halftone-warm';

export type AspectId = '4:5' | '1:1' | '16:9' | '9:16' | 'A4';

export type AppView = 'overview' | 'studio' | 'marketplace' | 'whitepaper';

export interface DataItem {
  id: string;
  label: string;
  sublabel?: string;
  value: number;
  secondaryValue?: number;
  delta?: string;
  group?: string;
  color?: string;
  note?: string;
  initials?: string;
}

export interface SeriesData {
  labels: string[];
  primaryName: string;
  primary: number[];
  secondaryName: string;
  secondary: number[];
}

export interface HighlightItem {
  kicker?: string;
  title: string;
  value: string;
  detail: string;
}

export interface AestaticMeta {
  id: string;
  kicker: string;
  title: string;
  italicAside: string;
  subtitle: string;
  source: string;
  dateLabel: string;
  author: string;
  figureNumber?: string;
}

export interface AestaticSettings {
  showGrid: boolean;
  showGrain: boolean;
  showCornerMarks: boolean;
  showSafeZones: boolean;
  showAnnotations: boolean;
  shaderIntensity: number; // 0 to 1
  grainOpacity: number; // 0 to 0.16
  fontScale: number; // 0.85 to 1.15
}

export interface AestaticDoc {
  meta: AestaticMeta;
  format: FormatId;
  aspect: AspectId;
  theme: ThemeId;
  shader: ShaderId;
  paletteOverride?: string[];
  unitPrefix: string;
  unitSuffix: string;
  heroStatValue: string;
  heroStatLabel: string;
  heroStatNote: string;
  annotationText: string;
  data: DataItem[];
  series: SeriesData;
  highlights: HighlightItem[];
  settings: AestaticSettings;
}

export interface TemplateListing {
  id: string;
  name: string;
  category: 'Editorial Lists' | 'Markets & Macro' | 'Climate & Impact' | 'Growth & Product' | 'Architecture' | 'Research Notes';
  creator: string;
  description: string;
  tags: string[];
  remixes: number;
  isCustom?: boolean;
  doc: AestaticDoc;
}

export interface CritiqueIssue {
  area: string;
  finding: string;
  fix: string;
}

export interface CritiqueResult {
  headlineGrade: string;
  overallVerdict: string;
  strengths: string[];
  issues: CritiqueIssue[];
  suggestedTitle: string;
  suggestedItalicAside?: string;
  suggestedSubtitle: string;
  suggestedAnnotation: string;
  recommendedFormat: FormatId;
}

export interface SnapshotItem {
  id: string;
  name: string;
  timestamp: string;
  format: FormatId;
  doc: AestaticDoc;
}

export interface FormatSpec {
  id: FormatId;
  index: string;
  name: string;
  shortName: string;
  family: 'Ranking' | 'Distribution' | 'Trend' | 'Narrative';
  description: string;
  reference: string;
  bestFor: string;
}
