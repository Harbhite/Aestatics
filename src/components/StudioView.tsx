import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Papa from 'papaparse';
import {
  Wand2,
  LayoutGrid,
  Table2,
  Palette,
  PenTool,
  History,
  Download,
  Upload,
  Plus,
  Trash2,
  Check,
  AlertCircle,
  Loader2,
  BookmarkPlus,
  ShieldCheck,
  Layers,
} from 'lucide-react';
import type {
  AestaticDoc,
  AspectId,
  CritiqueResult,
  DataItem,
  FormatId,
  SnapshotItem,
  ThemeId,
} from '../types/aestatic';
import {
  ASPECTS,
  FORMAT_BY_ID,
  FORMAT_REGISTRY,
  SHADER_OPTIONS,
  THEMES,
  contrastRatio,
} from '../lib/themes';
import { exportArtboard, type ExportFormat } from '../lib/exportEngine';
import { SPRINGS } from '../lib/motion';
import { Artboard } from './Artboard';
import { EngineeredButton } from './DraftingChrome';

interface StudioViewProps {
  doc: AestaticDoc;
  onChangeDoc: (next: AestaticDoc) => void;
  snapshots: SnapshotItem[];
  onSaveSnapshot: (name: string) => void;
  onRestoreSnapshot: (snap: SnapshotItem) => void;
  onDeleteSnapshot: (id: string) => void;
  onGoToMarketplace: () => void;
  onNotify: (msg: string, tone?: 'info' | 'error' | 'ok') => void;
}

type InspectorTab = 'ai' | 'formats' | 'data' | 'style' | 'critique' | 'history';

const SAMPLE_PROMPTS = [
  'Top 6 renewable energy countries by share of grid electricity in 2026',
  'Quarterly AI startup funding wave vs traditional SaaS 2020–2026',
  'Global household spending allocation summing cleanly to 100%',
  'Survey of 100 designers on whether generative tools save weekly time',
];

export const StudioView: React.FC<StudioViewProps> = ({
  doc,
  onChangeDoc,
  snapshots,
  onSaveSnapshot,
  onRestoreSnapshot,
  onDeleteSnapshot,
  onGoToMarketplace,
  onNotify,
}) => {
  const artboardRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<InspectorTab>('ai');
  const [formatFamily, setFormatFamily] = useState<'All' | 'Ranking' | 'Distribution' | 'Trend' | 'Narrative'>('All');

  // AI Director state
  const [prompt, setPrompt] = useState('');
  const [rawPaste, setRawPaste] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [rewriteLoading, setRewriteLoading] = useState(false);

  // Critique state
  const [critique, setCritique] = useState<CritiqueResult | null>(null);
  const [critiqueLoading, setCritiqueLoading] = useState(false);
  const [critiqueError, setCritiqueError] = useState<string | null>(null);

  // Snapshot name state
  const [snapName, setSnapName] = useState('');

  // Export popover state
  const [showExport, setShowExport] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
  const [exportScale, setExportScale] = useState<1 | 2 | 3>(2);
  const [exporting, setExporting] = useState(false);

  const activeTheme = THEMES[doc.theme];
  const inkContrast = contrastRatio(activeTheme.ink, activeTheme.canvas);
  const subContrast = contrastRatio(activeTheme.secondaryInk, activeTheme.canvas);

  const updateMeta = (patch: Partial<AestaticDoc['meta']>) =>
    onChangeDoc({ ...doc, meta: { ...doc.meta, ...patch } });

  const updateSettings = (patch: Partial<AestaticDoc['settings']>) =>
    onChangeDoc({ ...doc, settings: { ...doc.settings, ...patch } });

  const updateRow = (index: number, patch: Partial<DataItem>) => {
    const next = [...doc.data];
    next[index] = { ...next[index], ...patch };
    onChangeDoc({ ...doc, data: next });
  };

  const addRow = () => {
    const id = String(Date.now());
    onChangeDoc({
      ...doc,
      data: [
        ...doc.data,
        { id, label: 'New Item', sublabel: 'Segment', value: 10, delta: '+1', initials: 'NI' },
      ],
    });
  };

  const removeRow = (index: number) => {
    if (doc.data.length <= 2) {
      onNotify('Keep at least 2 rows for visual balance.', 'info');
      return;
    }
    onChangeDoc({ ...doc, data: doc.data.filter((_, i) => i !== index) });
  };

  const parseCsvText = (text: string) => {
    const parsed = Papa.parse<Record<string, string>>(text.trim(), {
      header: true,
      skipEmptyLines: true,
    });
    if (!parsed.data.length) {
      onNotify('No valid CSV rows found. Include a header row (label,value).', 'error');
      return;
    }
    const headers = Object.keys(parsed.data[0]);
    const labelCol = headers.find((h) => /label|name|country|item|category|month|year/i.test(h)) || headers[0];
    const valueCol = headers.find((h) => /value|val|count|amount|score|pct|percent|share|total/i.test(h)) || headers[1];
    const deltaCol = headers.find((h) => /delta|change|diff|growth|yoy/i.test(h));
    const subCol = headers.find((h) => /sub|source|group|region|note/i.test(h));

    const rows: DataItem[] = parsed.data
      .map((row, i) => {
        const rawVal = String(row[valueCol] ?? '').replace(/[^0-9.-]/g, '');
        const num = Number(rawVal);
        if (!row[labelCol] || Number.isNaN(num)) return null;
        return {
          id: `csv-${i}-${Date.now()}`,
          label: String(row[labelCol]).trim(),
          value: num,
          delta: deltaCol ? String(row[deltaCol] ?? '').trim() : undefined,
          sublabel: subCol ? String(row[subCol] ?? '').trim() : undefined,
          initials: String(row[labelCol]).trim().slice(0, 2).toUpperCase(),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .slice(0, 14);

    if (!rows.length) {
      onNotify('Could not detect numeric values in your CSV.', 'error');
      return;
    }

    onChangeDoc({
      ...doc,
      data: rows,
      series: {
        ...doc.series,
        labels: rows.map((r) => r.label.slice(0, 6)),
        primary: rows.map((r) => r.value),
        secondary: rows.map((r) => Math.round(r.value * 0.78)),
      },
      meta: {
        ...doc.meta,
        source: `Source: Imported dataset (${rows.length} rows via CSV)`,
      },
    });
    setRawPaste('');
    onNotify(`Imported ${rows.length} data rows into active artboard.`, 'ok');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        parseCsvText(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleAiGenerate = async () => {
    if (!prompt.trim() && !rawPaste.trim()) {
      setAiError('Describe a topic or paste raw data first.');
      return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          rawData: rawPaste.trim(),
          preferredFormat: undefined,
          preferredTheme: undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to synthesize infographic.');
      }
      const g = json.doc;
      const items: DataItem[] = Array.isArray(g.items)
        ? g.items.map((it: Record<string, unknown>, i: number) => ({
            id: `ai-${Date.now()}-${i}`,
            label: String(it.label || `Item ${i + 1}`),
            sublabel: it.sublabel ? String(it.sublabel) : undefined,
            value: Number(it.value) || 0,
            secondaryValue: it.secondaryValue !== undefined ? Number(it.secondaryValue) : undefined,
            delta: it.delta ? String(it.delta) : undefined,
            group: it.group ? String(it.group) : undefined,
            note: it.note ? String(it.note) : undefined,
            initials: it.initials ? String(it.initials) : String(it.label || 'X').slice(0, 2).toUpperCase(),
          }))
        : doc.data;

      const nextDoc: AestaticDoc = {
        ...doc,
        format: FORMAT_BY_ID[g.format as FormatId] ? (g.format as FormatId) : doc.format,
        theme: THEMES[g.theme as ThemeId] ? (g.theme as ThemeId) : doc.theme,
        shader: SHADER_OPTIONS.some((s) => s.id === g.shader) ? g.shader : doc.shader,
        unitPrefix: typeof g.unitPrefix === 'string' ? g.unitPrefix : '',
        unitSuffix: typeof g.unitSuffix === 'string' ? g.unitSuffix : '',
        heroStatValue: g.heroStatValue ? String(g.heroStatValue) : String(items[0]?.value ?? ''),
        heroStatLabel: g.heroStatLabel ? String(g.heroStatLabel) : items[0]?.label || '',
        heroStatNote: g.heroStatNote ? String(g.heroStatNote) : '',
        annotationText: g.annotationText ? String(g.annotationText) : '',
        meta: {
          ...doc.meta,
          id: `ai-${Date.now()}`,
          kicker: g.kicker || doc.meta.kicker,
          title: g.title || doc.meta.title,
          italicAside: g.italicAside || '',
          subtitle: g.subtitle || doc.meta.subtitle,
          source: g.source || 'Source: AI editorial synthesis (illustrative)',
          dateLabel: g.dateLabel || '2026',
        },
        data: items,
        series:
          g.series && Array.isArray(g.series.labels) && Array.isArray(g.series.primary)
            ? {
                labels: g.series.labels.map(String),
                primaryName: String(g.series.primaryName || 'Primary'),
                primary: g.series.primary.map(Number),
                secondaryName: String(g.series.secondaryName || 'Baseline'),
                secondary: Array.isArray(g.series.secondary)
                  ? g.series.secondary.map(Number)
                  : g.series.primary.map((v: number) => Math.round(Number(v) * 0.72)),
              }
            : {
                labels: items.map((i) => i.label.slice(0, 6)),
                primaryName: 'Series A',
                primary: items.map((i) => i.value),
                secondaryName: 'Series B',
                secondary: items.map((i) => Math.round(i.value * 0.75)),
              },
        highlights: Array.isArray(g.highlights) && g.highlights.length >= 3
          ? g.highlights.slice(0, 3).map((h: Record<string, unknown>, idx: number) => ({
              kicker: h.kicker ? String(h.kicker) : `00${idx + 1}`,
              title: String(h.title || `Highlight ${idx + 1}`),
              value: String(h.value || ''),
              detail: String(h.detail || ''),
            }))
          : doc.highlights,
      };
      onChangeDoc(nextDoc);
      onNotify(`Generated "${nextDoc.meta.title}" in ${FORMAT_BY_ID[nextDoc.format].name}.`, 'ok');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI director.';
      setAiError(msg);
      onNotify(msg, 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleRewriteTone = async (tone: string) => {
    setRewriteLoading(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: doc.meta.title,
          italicAside: doc.meta.italicAside,
          subtitle: doc.meta.subtitle,
          source: doc.meta.source,
          tone,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Rewrite failed.');
      if (json.copy) {
        onChangeDoc({
          ...doc,
          meta: {
            ...doc.meta,
            title: json.copy.title || doc.meta.title,
            italicAside: json.copy.italicAside ?? doc.meta.italicAside,
            subtitle: json.copy.subtitle || doc.meta.subtitle,
          },
          annotationText: json.copy.annotationText || doc.annotationText,
        });
        onNotify(`Rewrote editorial copy in ${tone} tone.`, 'ok');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to rewrite copy.';
      setAiError(msg);
      onNotify(msg, 'error');
    } finally {
      setRewriteLoading(false);
    }
  };

  const handleCritique = async () => {
    setCritiqueLoading(true);
    setCritiqueError(null);
    try {
      const res = await fetch('/api/ai/critique', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doc }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Critique failed.');
      setCritique(json.critique);
      onNotify('Red-Pen editorial review complete.', 'ok');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to run critique.';
      setCritiqueError(msg);
      onNotify(msg, 'error');
    } finally {
      setCritiqueLoading(false);
    }
  };

  const handleExport = async () => {
    if (!artboardRef.current) return;
    setExporting(true);
    try {
      await exportArtboard(artboardRef.current, {
        format: exportFormat,
        scale: exportScale,
        aspect: doc.aspect,
        fileName: `${doc.meta.title}-${doc.format}`,
        backgroundColor: activeTheme.canvas,
      });
      setShowExport(false);
      onNotify(`Exported high-DPI ${exportFormat.toUpperCase()} (${exportScale}×).`, 'ok');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Export failed.';
      onNotify(msg, 'error');
    } finally {
      setExporting(false);
    }
  };

  const filteredFormats = FORMAT_REGISTRY.filter(
    (f) => formatFamily === 'All' || f.family === formatFamily
  );

  const tabs: { id: InspectorTab; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'ai', label: 'AI Desk', Icon: Wand2 },
    { id: 'formats', label: 'Formats', Icon: LayoutGrid },
    { id: 'data', label: 'Data', Icon: Table2 },
    { id: 'style', label: 'Style', Icon: Palette },
    { id: 'critique', label: 'Red Pen', Icon: PenTool },
    { id: 'history', label: 'History', Icon: History },
  ];

  return (
    <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-[1440px] flex-col border-x border-[#dbd7da] bg-[#f8f5f2]">
      {/* Studio Workspace Contextual Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dbd7da] bg-[#fffcfc] px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#6e6674]">
            Aspect
          </span>
          {(Object.keys(ASPECTS) as AspectId[]).map((aspectId) => (
            <button
              key={aspectId}
              type="button"
              onClick={() => onChangeDoc({ ...doc, aspect: aspectId })}
              className={`cursor-pointer rounded-[2px] border px-2.5 py-1 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                doc.aspect === aspectId
                  ? 'border-[#31263b] bg-[#31263b] text-[#fffcfc]'
                  : 'border-[#dbd7da] bg-[#fffcfc] text-[#43394c] hover:bg-[#f2ecef]'
              }`}
            >
              {aspectId}
            </button>
          ))}
          <button
            type="button"
            onClick={() => updateSettings({ showSafeZones: !doc.settings.showSafeZones })}
            className={`ml-1 cursor-pointer rounded-[2px] border px-2.5 py-1 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
              doc.settings.showSafeZones
                ? 'border-[#d95022] bg-[#d95022]/10 text-[#d95022]'
                : 'border-[#dbd7da] text-[#6e6674] hover:text-[#14141c]'
            }`}
          >
            Safe Zones
          </button>
        </div>

        <div className="relative flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onSaveSnapshot(`${FORMAT_BY_ID[doc.format].shortName} · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
              onNotify('Saved revision snapshot locally.', 'ok');
            }}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-[#dbd7da] bg-[#fffcfc] px-3 font-mono text-[11px] text-[#31263b] hover:bg-[#f2ecef] whitespace-nowrap shrink-0"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            Save Snapshot
          </button>

          <button
            type="button"
            onClick={onGoToMarketplace}
            className="hidden h-9 cursor-pointer items-center gap-1.5 border border-[#dbd7da] bg-[#fffcfc] px-3 font-mono text-[11px] text-[#31263b] hover:bg-[#f2ecef] sm:inline-flex whitespace-nowrap shrink-0"
          >
            <Layers className="h-3.5 w-3.5" />
            Templates
          </button>

          <EngineeredButton
            size="sm"
            onClick={() => setShowExport((v) => !v)}
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </EngineeredButton>

          {/* Export Engine Popover */}
          <AnimatePresence>
            {showExport && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                transition={SPRINGS.detent}
                className="absolute right-0 top-11 z-40 w-72 border border-[#31263b] bg-[#fffcfc] p-4 shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-[#e9e5e8] pb-2">
                  <span className="font-display-expanded text-sm font-bold text-[#14141c]">
                    Export Press
                  </span>
                  <span className="font-mono text-[10px] text-[#6e6674]">
                    {ASPECTS[doc.aspect].ratio} px
                  </span>
                </div>

                <div className="mt-3">
                  <div className="mb-1.5 font-mono text-[10px] uppercase text-[#6e6674]">
                    Format
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['png', 'jpg', 'pdf'] as ExportFormat[]).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setExportFormat(f)}
                        className={`cursor-pointer border py-1.5 font-mono text-xs uppercase ${
                          exportFormat === f
                            ? 'border-[#31263b] bg-[#31263b] text-white'
                            : 'border-[#dbd7da] text-[#43394c] hover:bg-[#f2ecef]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3">
                  <div className="mb-1.5 font-mono text-[10px] uppercase text-[#6e6674]">
                    Resolution Scale
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([1, 2, 3] as (1 | 2 | 3)[]).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setExportScale(s)}
                        className={`cursor-pointer border py-1.5 font-mono text-xs ${
                          exportScale === s
                            ? 'border-[#31263b] bg-[#31263b] text-white'
                            : 'border-[#dbd7da] text-[#43394c] hover:bg-[#f2ecef]'
                        }`}
                      >
                        {s}× {s === 3 ? 'Print' : s === 2 ? 'HD' : 'Web'}
                      </button>
                    ))}
                  </div>
                </div>

                <EngineeredButton
                  variant="graphite"
                  size="sm"
                  disabled={exporting}
                  onClick={handleExport}
                  className="mt-4 w-full"
                >
                  {exporting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Rendering...
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5" />
                      Download {exportFormat.toUpperCase()}
                    </>
                  )}
                </EngineeredButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[410px_1fr]">
        {/* Left Inspector Column */}
        <aside className="flex flex-col border-b border-[#dbd7da] bg-[#fffcfc] lg:h-[calc(100vh-118px)] lg:border-b-0 lg:border-r">
          {/* Inspector Navigation Tabs */}
          <div className="grid grid-cols-6 border-b border-[#dbd7da] bg-[#fcf8f8]">
            {tabs.map(({ id, label, Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`relative flex cursor-pointer flex-col items-center gap-1 py-2.5 font-mono text-[10px] transition-colors ${
                    active ? 'bg-[#fffcfc] font-semibold text-[#14141c]' : 'text-[#6e6674] hover:text-[#31263b]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="truncate">{label}</span>
                  {active && (
                    <motion.span
                      layoutId="studio-tab-bar"
                      transition={SPRINGS.indicator}
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#31263b]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Scrollable Inspector Body */}
          <div className="studio-scroll flex-1 overflow-y-auto p-5">
            {/* TAB 1: AI DIRECTOR */}
            {tab === 'ai' && (
              <div className="space-y-5">
                <div>
                  <h3 className="font-display-expanded text-base font-bold text-[#14141c]">
                    AI Art Director
                  </h3>
                  <p className="mt-1 font-sans text-xs leading-relaxed text-[#43394c]">
                    Describe any stat story or paste raw numbers. Gemini picks the ideal format, writes editorial headlines, and harmonizes the sheet.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[10px] uppercase text-[#6e6674]">
                    Topic or Creative Brief
                  </label>
                  <textarea
                    rows={3}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g. Top 8 fastest-growing clean energy markets by GW installed in 2026..."
                    className="w-full rounded-[2px] border border-[#dbd7da] bg-[#fcf8f8] p-3 font-sans text-sm text-[#14141c] outline-none placeholder:text-[#89828d] focus:border-[#31263b]"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_PROMPTS.map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setPrompt(sp)}
                      className="cursor-pointer border border-[#e9e5e8] bg-[#fcf8f8] px-2 py-1 text-left font-sans text-[10.5px] text-[#43394c] hover:border-[#31263b]/40"
                    >
                      {sp}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[10px] uppercase text-[#6e6674]">
                    Optional Raw Data / Notes
                  </label>
                  <textarea
                    rows={3}
                    value={rawPaste}
                    onChange={(e) => setRawPaste(e.target.value)}
                    placeholder="Paste bullet notes or CSV rows to synthesize directly..."
                    className="w-full rounded-[2px] border border-[#dbd7da] bg-[#fcf8f8] p-3 font-mono text-[11px] text-[#14141c] outline-none placeholder:text-[#89828d] focus:border-[#31263b]"
                  />
                </div>

                {aiError && (
                  <div className="flex items-start gap-2 border border-[#c93c28]/40 bg-[#c93c28]/5 p-3 font-sans text-xs text-[#912618]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{aiError}</span>
                  </div>
                )}

                <EngineeredButton
                  onClick={handleAiGenerate}
                  disabled={aiLoading}
                  className="w-full"
                >
                  {aiLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Synthesizing Aestatic...
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-4 w-4" />
                      Generate Aestatic with AI
                    </>
                  )}
                </EngineeredButton>

                <div className="border-t border-[#e9e5e8] pt-4">
                  <div className="mb-2 font-mono text-[10px] uppercase text-[#6e6674]">
                    Polish Copy Tone
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {['Journalistic', 'Minimal', 'Provocative', 'Technical'].map((tone) => (
                      <button
                        key={tone}
                        type="button"
                        disabled={rewriteLoading}
                        onClick={() => handleRewriteTone(tone)}
                        className="cursor-pointer border border-[#dbd7da] bg-[#fcf8f8] py-1.5 font-mono text-[11px] text-[#31263b] hover:bg-[#efe9ec] disabled:opacity-50"
                      >
                        {rewriteLoading ? '...' : tone}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: 16 FORMATS POLYMORPH SWITCHER */}
            {tab === 'formats' && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-display-expanded text-base font-bold text-[#14141c]">
                    16 Visualization Formats
                  </h3>
                  <p className="mt-1 font-sans text-xs text-[#43394c]">
                    Swap formats instantaneously without losing your dataset.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1">
                  {(['All', 'Ranking', 'Distribution', 'Trend', 'Narrative'] as const).map((fam) => (
                    <button
                      key={fam}
                      type="button"
                      onClick={() => setFormatFamily(fam)}
                      className={`cursor-pointer border px-2 py-1 font-mono text-[10px] ${
                        formatFamily === fam
                          ? 'border-[#31263b] bg-[#31263b] text-white'
                          : 'border-[#dbd7da] text-[#43394c]'
                      }`}
                    >
                      {fam}
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  {filteredFormats.map((spec) => {
                    const active = doc.format === spec.id;
                    return (
                      <button
                        key={spec.id}
                        type="button"
                        onClick={() => onChangeDoc({ ...doc, format: spec.id })}
                        className={`flex w-full cursor-pointer items-start justify-between gap-3 border p-3 text-left transition-colors ${
                          active
                            ? 'border-[#31263b] bg-[#31263b] text-[#fffcfc]'
                            : 'border-[#dbd7da] bg-[#fcf8f8] text-[#14141c] hover:border-[#31263b]/45'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2 font-mono text-[10px] opacity-70">
                            <span>{spec.index}</span>
                            <span>{spec.family}</span>
                          </div>
                          <div className="mt-0.5 font-display-expanded text-sm font-semibold">
                            {spec.name}
                          </div>
                          <p className="mt-1 font-sans text-[11px] leading-snug opacity-80">
                            {spec.bestFor}
                          </p>
                        </div>
                        {active && <Check className="mt-1 h-4 w-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: DATA & CSV */}
            {tab === 'data' && (
              <div className="space-y-5">
                <div className="space-y-3">
                  <div className="font-mono text-[10px] uppercase text-[#a98529]">
                    Editorial Framing
                  </div>
                  <input
                    value={doc.meta.kicker}
                    onChange={(e) => updateMeta({ kicker: e.target.value })}
                    placeholder="Kicker label"
                    className="h-9 w-full border border-[#dbd7da] bg-[#fcf8f8] px-2.5 font-mono text-xs outline-none focus:border-[#31263b]"
                  />
                  <input
                    value={doc.meta.title}
                    onChange={(e) => updateMeta({ title: e.target.value })}
                    placeholder="Headline statement"
                    className="h-9 w-full border border-[#dbd7da] bg-[#fcf8f8] px-2.5 font-sans text-sm font-semibold outline-none focus:border-[#31263b]"
                  />
                  <input
                    value={doc.meta.italicAside}
                    onChange={(e) => updateMeta({ italicAside: e.target.value })}
                    placeholder="Italic editorial aside"
                    className="h-9 w-full border border-[#dbd7da] bg-[#fcf8f8] px-2.5 font-editorial-italic text-base outline-none focus:border-[#31263b]"
                  />
                  <textarea
                    rows={2}
                    value={doc.meta.subtitle}
                    onChange={(e) => updateMeta({ subtitle: e.target.value })}
                    placeholder="Supporting deck"
                    className="w-full border border-[#dbd7da] bg-[#fcf8f8] p-2.5 font-sans text-xs outline-none focus:border-[#31263b]"
                  />
                  <input
                    value={doc.meta.source}
                    onChange={(e) => updateMeta({ source: e.target.value })}
                    placeholder="Source attribution"
                    className="h-8 w-full border border-[#dbd7da] bg-[#fcf8f8] px-2.5 font-mono text-[10.5px] outline-none focus:border-[#31263b]"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      value={doc.unitPrefix}
                      onChange={(e) => onChangeDoc({ ...doc, unitPrefix: e.target.value })}
                      placeholder="Prefix ($)"
                      className="h-8 border border-[#dbd7da] bg-[#fcf8f8] px-2 font-mono text-xs outline-none focus:border-[#31263b]"
                    />
                    <input
                      value={doc.unitSuffix}
                      onChange={(e) => onChangeDoc({ ...doc, unitSuffix: e.target.value })}
                      placeholder="Suffix (%)"
                      className="h-8 border border-[#dbd7da] bg-[#fcf8f8] px-2 font-mono text-xs outline-none focus:border-[#31263b]"
                    />
                    <input
                      value={doc.heroStatValue}
                      onChange={(e) => onChangeDoc({ ...doc, heroStatValue: e.target.value })}
                      placeholder="Hero KPI"
                      className="h-8 border border-[#dbd7da] bg-[#fcf8f8] px-2 font-mono text-xs outline-none focus:border-[#31263b]"
                    />
                  </div>
                  <input
                    value={doc.annotationText}
                    onChange={(e) => onChangeDoc({ ...doc, annotationText: e.target.value })}
                    placeholder="Annotation callout note"
                    className="h-8 w-full border border-[#dbd7da] bg-[#fcf8f8] px-2.5 font-sans text-xs italic outline-none focus:border-[#31263b]"
                  />
                </div>

                {/* CSV Importer */}
                <div className="border-t border-[#e9e5e8] pt-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase text-[#0e4c56]">
                      CSV Import
                    </span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv,.tsv,.txt"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-1 border border-[#dbd7da] px-2.5 py-1 font-mono text-[10px] text-[#31263b] hover:bg-[#f2ecef]"
                    >
                      <Upload className="h-3 w-3" />
                      Upload CSV
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={rawPaste}
                    onChange={(e) => setRawPaste(e.target.value)}
                    placeholder="label,value,delta&#10;Norway,98,+4%"
                    className="w-full border border-[#dbd7da] bg-[#fcf8f8] p-2 font-mono text-[10.5px] outline-none focus:border-[#31263b]"
                  />
                  {rawPaste.trim() && (
                    <button
                      type="button"
                      onClick={() => parseCsvText(rawPaste)}
                      className="mt-1.5 w-full cursor-pointer border border-[#31263b] bg-[#31263b] py-1.5 font-mono text-[10px] text-white"
                    >
                      Parse &amp; Load Rows
                    </button>
                  )}
                </div>

                {/* Live Data Rows Editor */}
                <div className="border-t border-[#e9e5e8] pt-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase text-[#6e6674]">
                      Rows ({doc.data.length})
                    </span>
                    <button
                      type="button"
                      onClick={addRow}
                      className="inline-flex cursor-pointer items-center gap-1 border border-[#dbd7da] px-2 py-1 font-mono text-[10px] text-[#31263b] hover:bg-[#f2ecef]"
                    >
                      <Plus className="h-3 w-3" />
                      Add Row
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {doc.data.map((row, idx) => (
                      <div key={row.id || idx} className="grid grid-cols-[1fr_64px_56px_26px] items-center gap-1.5">
                        <input
                          value={row.label}
                          onChange={(e) => updateRow(idx, { label: e.target.value })}
                          className="h-8 border border-[#dbd7da] bg-[#fcf8f8] px-2 font-sans text-xs outline-none focus:border-[#31263b]"
                        />
                        <input
                          type="number"
                          value={row.value}
                          onChange={(e) => updateRow(idx, { value: Number(e.target.value) })}
                          className="h-8 border border-[#dbd7da] bg-[#fcf8f8] px-1.5 font-mono text-xs tabular-nums outline-none focus:border-[#31263b]"
                        />
                        <input
                          value={row.delta || ''}
                          onChange={(e) => updateRow(idx, { delta: e.target.value })}
                          placeholder="+Δ"
                          className="h-8 border border-[#dbd7da] bg-[#fcf8f8] px-1.5 font-mono text-[10px] outline-none focus:border-[#31263b]"
                        />
                        <button
                          type="button"
                          onClick={() => removeRow(idx)}
                          className="flex h-8 cursor-pointer items-center justify-center text-[#89828d] hover:text-[#c93c28]"
                          aria-label="Remove row"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: STYLE & GLSL SHADERS */}
            {tab === 'style' && (
              <div className="space-y-5">
                <div>
                  <div className="mb-2 font-mono text-[10px] uppercase text-[#6e6674]">
                    Paper Stock &amp; Ink Theme
                  </div>
                  <div className="space-y-2">
                    {(Object.keys(THEMES) as ThemeId[]).map((tid) => {
                      const t = THEMES[tid];
                      const active = doc.theme === tid;
                      return (
                        <button
                          key={tid}
                          type="button"
                          onClick={() => onChangeDoc({ ...doc, theme: tid })}
                          className={`flex w-full cursor-pointer items-center justify-between border p-2.5 text-left transition-colors ${
                            active ? 'border-[#31263b] bg-[#f4eff2]' : 'border-[#dbd7da] bg-[#fffcfc] hover:border-[#31263b]/40'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className="h-7 w-7 rounded-[2px] border border-black/15"
                              style={{ backgroundColor: t.canvas }}
                            />
                            <div>
                              <div className="font-sans text-xs font-semibold text-[#14141c]">{t.name}</div>
                              <div className="font-sans text-[10.5px] text-[#6e6674]">{t.description}</div>
                            </div>
                          </div>
                          {active && <Check className="h-4 w-4 text-[#31263b]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live WCAG Contrast Auditor */}
                <div className="border border-[#dbd7da] bg-[#fcf8f8] p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[#0e4c56]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    WCAG Contrast Audit
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-3 font-mono text-xs tabular-nums">
                    <div>
                      <div className="text-[10px] text-[#6e6674]">Display Ink</div>
                      <div className="mt-0.5 font-bold text-[#14141c]">
                        {inkContrast}:1 · {inkContrast >= 7 ? 'AAA' : inkContrast >= 4.5 ? 'AA' : 'Low'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#6e6674]">Deck Copy</div>
                      <div className="mt-0.5 font-bold text-[#14141c]">
                        {subContrast}:1 · {subContrast >= 4.5 ? 'AA Pass' : 'Adjust'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* GLSL Shader Surfaces */}
                <div className="border-t border-[#e9e5e8] pt-4">
                  <div className="mb-2 font-mono text-[10px] uppercase text-[#6e6674]">
                    GLSL Shader Backdrop
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SHADER_OPTIONS.map((sh) => (
                      <button
                        key={sh.id}
                        type="button"
                        onClick={() => onChangeDoc({ ...doc, shader: sh.id })}
                        className={`cursor-pointer border p-2 text-left transition-colors ${
                          doc.shader === sh.id
                            ? 'border-[#31263b] bg-[#31263b] text-white'
                            : 'border-[#dbd7da] bg-[#fcf8f8] text-[#31263b] hover:border-[#31263b]/40'
                        }`}
                      >
                        <div className="font-mono text-[10.5px] font-semibold">{sh.name}</div>
                        <div className="mt-0.5 font-sans text-[9.5px] opacity-75">{sh.caption}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Precision Sliders */}
                <div className="space-y-3 border-t border-[#e9e5e8] pt-4">
                  <label className="block">
                    <div className="mb-1 flex justify-between font-mono text-[10px] text-[#43394c]">
                      <span>Shader Intensity</span>
                      <span className="tabular-nums">{Math.round(doc.settings.shaderIntensity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={doc.settings.shaderIntensity}
                      onChange={(e) => updateSettings({ shaderIntensity: Number(e.target.value) })}
                      className="w-full accent-[#31263b]"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 flex justify-between font-mono text-[10px] text-[#43394c]">
                      <span>Paper Grain</span>
                      <span className="tabular-nums">{Math.round(doc.settings.grainOpacity * 1000)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="0.14"
                      step="0.01"
                      value={doc.settings.grainOpacity}
                      onChange={(e) => updateSettings({ grainOpacity: Number(e.target.value) })}
                      className="w-full accent-[#31263b]"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 flex justify-between font-mono text-[10px] text-[#43394c]">
                      <span>Type Scale</span>
                      <span className="tabular-nums">{Math.round(doc.settings.fontScale * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.88"
                      max="1.12"
                      step="0.02"
                      value={doc.settings.fontScale}
                      onChange={(e) => updateSettings({ fontScale: Number(e.target.value) })}
                      className="w-full accent-[#31263b]"
                    />
                  </label>
                </div>

                {/* Toggle switches */}
                <div className="grid grid-cols-2 gap-2 border-t border-[#e9e5e8] pt-4">
                  {[
                    { key: 'showGrid' as const, label: 'Drafting Grid' },
                    { key: 'showGrain' as const, label: 'Paper Grain' },
                    { key: 'showCornerMarks' as const, label: 'Corner Marks' },
                    { key: 'showAnnotations' as const, label: 'Note Callout' },
                  ].map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() =>
                        updateSettings({ [item.key]: !doc.settings[item.key] })
                      }
                      className={`flex cursor-pointer items-center justify-between border px-2.5 py-2 font-mono text-[10px] ${
                        doc.settings[item.key]
                          ? 'border-[#31263b] bg-[#31263b]/8 text-[#14141c]'
                          : 'border-[#dbd7da] text-[#89828d]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span>{doc.settings[item.key] ? 'ON' : 'OFF'}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: EDITOR'S RED PEN CRITIQUE */}
            {tab === 'critique' && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-display-expanded text-base font-bold text-[#14141c]">
                    Editor&apos;s Red Pen
                  </h3>
                  <p className="mt-1 font-sans text-xs leading-relaxed text-[#43394c]">
                    Run an automated broadsheet desk audit evaluating headline punch, numerical sanity, and optimal format fit.
                  </p>
                </div>

                <EngineeredButton
                  onClick={handleCritique}
                  disabled={critiqueLoading}
                  className="w-full"
                >
                  {critiqueLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Reviewing graphic...
                    </>
                  ) : (
                    <>
                      <PenTool className="h-4 w-4" />
                      Run Red-Pen Audit
                    </>
                  )}
                </EngineeredButton>

                {critiqueError && (
                  <div className="border border-[#c93c28]/40 bg-[#c93c28]/5 p-3 font-sans text-xs text-[#912618]">
                    {critiqueError}
                  </div>
                )}

                {critique && (
                  <div className="space-y-4 border-t border-[#e9e5e8] pt-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase text-[#6e6674]">Headline Grade</span>
                      <span className="font-display-expanded text-2xl font-bold text-[#0e4c56]">
                        {critique.headlineGrade}
                      </span>
                    </div>
                    <p className="font-sans text-xs leading-relaxed text-[#31263b]">
                      {critique.overallVerdict}
                    </p>

                    <div className="space-y-2 border border-[#dbd7da] bg-[#fcf8f8] p-3">
                      <div className="font-mono text-[10px] uppercase text-[#a98529]">
                        Recommended Upgrades
                      </div>
                      <div className="font-sans text-xs font-semibold text-[#14141c]">
                        {critique.suggestedTitle}{' '}
                        {critique.suggestedItalicAside && (
                          <span className="font-editorial-italic font-normal text-[#43394c]">
                            {critique.suggestedItalicAside}
                          </span>
                        )}
                      </div>
                      <p className="font-sans text-[11px] text-[#43394c]">
                        {critique.suggestedSubtitle}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onChangeDoc({
                            ...doc,
                            format: critique.recommendedFormat || doc.format,
                            meta: {
                              ...doc.meta,
                              title: critique.suggestedTitle,
                              italicAside: critique.suggestedItalicAside || doc.meta.italicAside,
                              subtitle: critique.suggestedSubtitle,
                            },
                            annotationText: critique.suggestedAnnotation,
                          });
                          onNotify('Applied Red-Pen headline, note & format fixes.', 'ok');
                        }}
                        className="mt-2 w-full cursor-pointer border border-[#31263b] bg-[#31263b] py-1.5 font-mono text-[10px] text-white"
                      >
                        Apply All Suggestions
                      </button>
                    </div>

                    {critique.issues.length > 0 && (
                      <div className="space-y-2">
                        <div className="font-mono text-[10px] uppercase text-[#6e6674]">
                          Notes to Fix
                        </div>
                        {critique.issues.map((iss, idx) => (
                          <div key={idx} className="border-b border-[#e9e5e8] pb-2 text-xs">
                            <div className="font-semibold text-[#14141c]">{iss.area}</div>
                            <p className="mt-0.5 text-[#43394c]">{iss.finding}</p>
                            <p className="mt-0.5 font-mono text-[10px] text-[#0e4c56]">Fix: {iss.fix}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB 6: SNAPSHOT HISTORY */}
            {tab === 'history' && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-display-expanded text-base font-bold text-[#14141c]">
                    Revision Snapshots
                  </h3>
                  <p className="mt-1 font-sans text-xs text-[#43394c]">
                    Save named milestones locally to compare drafts and branch variations.
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onSaveSnapshot(snapName.trim() || `Draft ${snapshots.length + 1}`);
                    setSnapName('');
                    onNotify('Snapshot saved.', 'ok');
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={snapName}
                    onChange={(e) => setSnapName(e.target.value)}
                    placeholder="Snapshot name..."
                    className="h-9 flex-1 border border-[#dbd7da] bg-[#fcf8f8] px-2.5 font-sans text-xs outline-none focus:border-[#31263b]"
                  />
                  <button
                    type="submit"
                    className="cursor-pointer border border-[#31263b] bg-[#31263b] px-3 font-mono text-[11px] text-white"
                  >
                    Save
                  </button>
                </form>

                <div className="space-y-2">
                  {snapshots.length === 0 ? (
                    <div className="border border-dashed border-[#dbd7da] p-6 text-center font-sans text-xs text-[#6e6674]">
                      No saved snapshots yet. Click Save Snapshot anytime.
                    </div>
                  ) : (
                    snapshots.map((snap) => (
                      <div
                        key={snap.id}
                        className="flex items-center justify-between gap-2 border border-[#dbd7da] bg-[#fcf8f8] p-3"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-sans text-xs font-semibold text-[#14141c]">
                            {snap.name}
                          </div>
                          <div className="font-mono text-[10px] text-[#6e6674]">
                            {FORMAT_BY_ID[snap.format].shortName} · {snap.timestamp}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onRestoreSnapshot(snap)}
                            className="cursor-pointer border border-[#31263b] px-2 py-1 font-mono text-[10px] text-[#31263b] hover:bg-[#31263b] hover:text-white"
                          >
                            Restore
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSnapshot(snap.id)}
                            className="cursor-pointer p-1 text-[#89828d] hover:text-[#c93c28]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Center Live Drafting Artboard Stage */}
        <section className="relative flex min-h-[600px] flex-col items-center justify-center overflow-auto bg-[#f1ede9] p-6 sm:p-10 lg:h-[calc(100vh-118px)]">
          <div className="drafting-grid pointer-events-none absolute inset-0 opacity-65" />
          <div className="relative z-10 flex w-full flex-col items-center">
            <Artboard doc={doc} artboardRef={artboardRef} />
            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 font-mono text-[10.5px] text-[#6e6674]">
              <span>{FORMAT_BY_ID[doc.format].name}</span>
              <span aria-hidden="true">·</span>
              <span>{ASPECTS[doc.aspect].label} ({ASPECTS[doc.aspect].ratio})</span>
              <span aria-hidden="true">·</span>
              <span>Theme: {activeTheme.name}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
