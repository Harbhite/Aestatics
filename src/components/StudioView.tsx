import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  Undo2,
  Redo2,
  ArrowUpDown,
  RotateCcw,
  Copy,
  Eye,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  AestaticDoc,
  AspectId,
  CritiqueResult,
  DataItem,
  FormatId,
  HighlightItem,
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
import { DEFAULT_DOC } from '../lib/presets';
import {
  copyArtboardPngToClipboard,
  exportArtboard,
  type ExportFormat,
} from '../lib/exportEngine';
import { SPRINGS } from '../lib/motion';
import { Artboard } from './Artboard';
import { PastoralButton } from './DraftingChrome';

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
type ZoomOption = { label: string; value: number };

const ZOOM_OPTIONS: ZoomOption[] = [
  { label: '75%', value: 0.75 },
  { label: 'Fit', value: 0.92 },
  { label: '100%', value: 1 },
  { label: '125%', value: 1.25 },
];

const SAMPLE_PROMPTS = [
  'Top 6 renewable energy countries by share of grid electricity in 2026',
  'Quarterly AI startup funding wave vs traditional SaaS 2020–2026',
  'Global household spending allocation summing cleanly to 100%',
  'Survey of 100 designers on whether generative tools save weekly time',
];

function cloneDoc(d: AestaticDoc): AestaticDoc {
  return JSON.parse(JSON.stringify(d)) as AestaticDoc;
}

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
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [zoom, setZoom] = useState<number>(0.92);

  // Local Undo / Redo history stack
  const [historyPast, setHistoryPast] = useState<AestaticDoc[]>([]);
  const [historyFuture, setHistoryFuture] = useState<AestaticDoc[]>([]);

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

  // Data editor toggles
  const [showSecondaryCol, setShowSecondaryCol] = useState(false);
  const [sortAsc, setSortAsc] = useState(false);

  // Export popover state
  const [showExport, setShowExport] = useState(false);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('png');
  const [exportScale, setExportScale] = useState<1 | 2 | 3>(2);
  const [exporting, setExporting] = useState(false);
  const [copying, setCopying] = useState(false);

  const activeTheme = THEMES[doc.theme];
  const inkContrast = contrastRatio(activeTheme.ink, activeTheme.canvas);
  const subContrast = contrastRatio(activeTheme.secondaryInk, activeTheme.canvas);

  const isSeriesFormat =
    doc.format === 'dual-spline-kpi' ||
    doc.format === 'comparison-curve' ||
    doc.format === 'waves-area';

  const isHighlightFormat =
    doc.format === 'drafting-triptych' ||
    doc.format === 'case-dossier';

  const isSecondaryFormat =
    doc.format === 'diverging-bar' ||
    doc.format === 'paired-donuts' ||
    showSecondaryCol;

  // Wrapped updater recording Undo snapshots cleanly
  const commitDoc = useCallback(
    (next: AestaticDoc) => {
      setHistoryPast((prev) => [...prev.slice(-39), cloneDoc(doc)]);
      setHistoryFuture([]);
      onChangeDoc(next);
    },
    [doc, onChangeDoc]
  );

  const handleUndo = useCallback(() => {
    if (!historyPast.length) return;
    const previous = historyPast[historyPast.length - 1];
    setHistoryPast((prev) => prev.slice(0, -1));
    setHistoryFuture((prev) => [cloneDoc(doc), ...prev.slice(0, 39)]);
    onChangeDoc(previous);
    onNotify('Undid last change.', 'info');
  }, [historyPast, doc, onChangeDoc, onNotify]);

  const handleRedo = useCallback(() => {
    if (!historyFuture.length) return;
    const next = historyFuture[0];
    setHistoryFuture((prev) => prev.slice(1));
    setHistoryPast((prev) => [...prev.slice(-39), cloneDoc(doc)]);
    onChangeDoc(next);
    onNotify('Redid change.', 'info');
  }, [historyFuture, doc, onChangeDoc, onNotify]);

  // Keyboard shortcuts for Undo / Redo (ignore when focused inside text inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isField =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isField) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  const updateMeta = (patch: Partial<AestaticDoc['meta']>) =>
    commitDoc({ ...doc, meta: { ...doc.meta, ...patch } });

  const updateSettings = (patch: Partial<AestaticDoc['settings']>) =>
    commitDoc({ ...doc, settings: { ...doc.settings, ...patch } });

  const updateRow = (index: number, patch: Partial<DataItem>) => {
    const next = [...doc.data];
    next[index] = { ...next[index], ...patch };
    commitDoc({ ...doc, data: next });
  };

  const addRow = () => {
    const id = String(Date.now());
    commitDoc({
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
    commitDoc({ ...doc, data: doc.data.filter((_, i) => i !== index) });
  };

  const handleSortRows = () => {
    const nextAsc = !sortAsc;
    setSortAsc(nextAsc);
    const sorted = [...doc.data].sort((a, b) =>
      nextAsc ? a.value - b.value : b.value - a.value
    );
    commitDoc({ ...doc, data: sorted });
    onNotify(`Sorted rows ${nextAsc ? 'ascending' : 'descending'}.`, 'info');
  };

  const handleResetSample = () => {
    commitDoc(cloneDoc(DEFAULT_DOC));
    onNotify('Reset artboard to default sample.', 'ok');
  };

  const updateSeriesPoint = (
    idx: number,
    field: 'labels' | 'primary' | 'secondary',
    raw: string
  ) => {
    const labels = [...doc.series.labels];
    const primary = [...doc.series.primary];
    const secondary = [...doc.series.secondary];
    if (field === 'labels') {
      labels[idx] = raw;
    } else if (field === 'primary') {
      primary[idx] = Number(raw) || 0;
    } else {
      secondary[idx] = Number(raw) || 0;
    }
    commitDoc({
      ...doc,
      series: { ...doc.series, labels, primary, secondary },
    });
  };

  const addSeriesPoint = () => {
    const lastP = doc.series.primary[doc.series.primary.length - 1] ?? 10;
    const lastS = doc.series.secondary[doc.series.secondary.length - 1] ?? 8;
    commitDoc({
      ...doc,
      series: {
        ...doc.series,
        labels: [...doc.series.labels, `P${doc.series.labels.length + 1}`],
        primary: [...doc.series.primary, Math.round(lastP * 1.05)],
        secondary: [...doc.series.secondary, Math.round(lastS * 1.02)],
      },
    });
  };

  const removeSeriesPoint = (idx: number) => {
    if (doc.series.labels.length <= 2) return;
    commitDoc({
      ...doc,
      series: {
        ...doc.series,
        labels: doc.series.labels.filter((_, i) => i !== idx),
        primary: doc.series.primary.filter((_, i) => i !== idx),
        secondary: doc.series.secondary.filter((_, i) => i !== idx),
      },
    });
  };

  const updateHighlight = (idx: number, patch: Partial<HighlightItem>) => {
    const base: HighlightItem[] =
      doc.highlights.length >= 3
        ? doc.highlights.slice(0, 3)
        : [
            doc.highlights[0] || { kicker: '001', title: 'Highlight 1', value: '—', detail: '' },
            doc.highlights[1] || { kicker: '002', title: 'Highlight 2', value: '—', detail: '' },
            doc.highlights[2] || { kicker: '003', title: 'Highlight 3', value: '—', detail: '' },
          ];
    const next = [...base];
    next[idx] = { ...next[idx], ...patch };
    commitDoc({ ...doc, highlights: next });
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
    const secondaryCol = headers.find((h) => /secondary|prior|prev|compare|baseline|alt/i.test(h));
    const deltaCol = headers.find((h) => /delta|change|diff|growth|yoy/i.test(h));
    const subCol = headers.find((h) => /sub|source|group|region|note/i.test(h));

    const rows: DataItem[] = parsed.data
      .map((row, i) => {
        const rawVal = String(row[valueCol] ?? '').replace(/[^0-9.-]/g, '');
        const num = Number(rawVal);
        if (!row[labelCol] || Number.isNaN(num)) return null;
        const secRaw = secondaryCol ? String(row[secondaryCol] ?? '').replace(/[^0-9.-]/g, '') : '';
        const secNum = secRaw !== '' && !Number.isNaN(Number(secRaw)) ? Number(secRaw) : undefined;
        return {
          id: `csv-${i}-${Date.now()}`,
          label: String(row[labelCol]).trim(),
          value: num,
          secondaryValue: secNum,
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

    commitDoc({
      ...doc,
      data: rows,
      series: {
        ...doc.series,
        labels: rows.map((r) => r.label.slice(0, 6)),
        primary: rows.map((r) => r.value),
        secondary: rows.map((r) => r.secondaryValue ?? Math.round(r.value * 0.78)),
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
        highlights:
          Array.isArray(g.highlights) && g.highlights.length >= 3
            ? g.highlights.slice(0, 3).map((h: Record<string, unknown>, idx: number) => ({
                kicker: h.kicker ? String(h.kicker) : `00${idx + 1}`,
                title: String(h.title || `Highlight ${idx + 1}`),
                value: String(h.value || ''),
                detail: String(h.detail || ''),
              }))
            : doc.highlights,
      };
      commitDoc(nextDoc);
      setMobilePane('preview');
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
        commitDoc({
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
      const dims = await exportArtboard(artboardRef.current, {
        format: exportFormat,
        scale: exportScale,
        aspect: doc.aspect,
        fileName: `${doc.meta.title}-${doc.format}`,
        backgroundColor: activeTheme.canvas,
      });
      setShowExport(false);
      onNotify(
        `Exported ${exportFormat.toUpperCase()} (${dims.width} × ${dims.height} px).`,
        'ok'
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Export failed.';
      onNotify(msg, 'error');
    } finally {
      setExporting(false);
    }
  };

  const handleCopyPng = async () => {
    if (!artboardRef.current) return;
    setCopying(true);
    try {
      await copyArtboardPngToClipboard(artboardRef.current, doc.aspect, activeTheme.canvas);
      onNotify('Copied crisp PNG directly to clipboard.', 'ok');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Clipboard copy unavailable.';
      onNotify(msg, 'error');
    } finally {
      setCopying(false);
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

  const fieldCls =
    'rounded-[8px] border border-[#e5e5e5] bg-[#f9faf7] text-[#2c2c2c] outline-none placeholder:text-[#646464]/80 focus:border-[#2c2c2c]';

  return (
    <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col bg-[#fefffc] pt-[84px]">
      {/* Studio Contextual Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#dee2de] bg-[#fefffc] px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#646464]">
            Aspect
          </span>
          {(Object.keys(ASPECTS) as AspectId[]).map((aspectId) => (
            <button
              key={aspectId}
              type="button"
              onClick={() => commitDoc({ ...doc, aspect: aspectId })}
              className={`cursor-pointer rounded-[8px] border px-2.5 py-1 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                doc.aspect === aspectId
                  ? 'border-[#282834] bg-[#1f1f29] text-white'
                  : 'border-[#dee2de] bg-[#f9faf7] text-[#444141] hover:border-[#b4b8b4]'
              }`}
            >
              {aspectId}
            </button>
          ))}
          <button
            type="button"
            onClick={() => updateSettings({ showSafeZones: !doc.settings.showSafeZones })}
            className={`ml-1 cursor-pointer rounded-[8px] border px-2.5 py-1 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
              doc.settings.showSafeZones
                ? 'border-[#0081c0] bg-[#0081c0]/10 text-[#0081c0]'
                : 'border-[#dee2de] bg-[#fefffc] text-[#646464] hover:text-[#2c2c2c]'
            }`}
          >
            Safe Margin
          </button>
        </div>

        <div className="relative flex flex-wrap items-center gap-2">
          {/* Undo / Redo */}
          <div className="inline-flex items-center overflow-hidden rounded-[8px] border border-[#dee2de] bg-[#f9faf7]">
            <button
              type="button"
              onClick={handleUndo}
              disabled={historyPast.length === 0}
              title="Undo (Ctrl/Cmd+Z)"
              aria-label="Undo"
              className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center border-r border-[#dee2de] text-[#2c2c2c] transition-colors hover:bg-[#eef1ed] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={historyFuture.length === 0}
              title="Redo (Ctrl/Cmd+Shift+Z)"
              aria-label="Redo"
              className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center text-[#2c2c2c] transition-colors hover:bg-[#eef1ed] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onSaveSnapshot(
                `${FORMAT_BY_ID[doc.format].shortName} · ${new Date().toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}`
              );
              onNotify('Saved revision snapshot locally.', 'ok');
            }}
            className="inline-flex h-[36px] cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#dee2de] bg-[#fefffc] px-3 font-ui text-[13px] font-medium text-[#2c2c2c] hover:bg-[#f9faf7] whitespace-nowrap shrink-0"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Snapshot</span>
          </button>

          <button
            type="button"
            onClick={onGoToMarketplace}
            className="hidden h-[36px] cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#dee2de] bg-[#fefffc] px-3 font-ui text-[13px] font-medium text-[#2c2c2c] hover:bg-[#f9faf7] md:inline-flex whitespace-nowrap shrink-0"
          >
            <Layers className="h-3.5 w-3.5" />
            Templates
          </button>

          <PastoralButton onClick={() => setShowExport((v) => !v)}>
            <Download className="h-3.5 w-3.5" />
            Export
          </PastoralButton>

          {/* Export Engine Popover */}
          <AnimatePresence>
            {showExport && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                transition={SPRINGS.detent}
                className="absolute right-0 top-12 z-40 w-[290px] rounded-[16px] border border-[#dee2de] bg-[#fefffc] p-4 shadow-[0_8px_28px_rgba(0,0,0,0.12)]"
              >
                <div className="flex items-center justify-between border-b border-[#eef1ed] pb-2.5">
                  <span className="font-pixel-serif text-[22px] text-[#2c2c2c]">
                    Export Press
                  </span>
                  <span className="font-mono text-[10px] text-[#646464] tabular-nums">
                    {ASPECTS[doc.aspect].ratio} px
                  </span>
                </div>

                <div className="mt-3">
                  <div className="mb-1.5 font-mono text-[10px] uppercase text-[#646464]">
                    Format
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['png', 'jpg', 'pdf'] as ExportFormat[]).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setExportFormat(f)}
                        className={`cursor-pointer rounded-[8px] border py-1.5 font-mono text-[11px] uppercase ${
                          exportFormat === f
                            ? 'border-[#282834] bg-[#1f1f29] text-white'
                            : 'border-[#dee2de] bg-[#f9faf7] text-[#444141] hover:border-[#b4b8b4]'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-3">
                  <div className="mb-1.5 font-mono text-[10px] uppercase text-[#646464]">
                    Resolution Scale
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([1, 2, 3] as (1 | 2 | 3)[]).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setExportScale(s)}
                        className={`cursor-pointer rounded-[8px] border py-1.5 font-mono text-[11px] ${
                          exportScale === s
                            ? 'border-[#282834] bg-[#1f1f29] text-white'
                            : 'border-[#dee2de] bg-[#f9faf7] text-[#444141] hover:border-[#b4b8b4]'
                        }`}
                      >
                        {s === 1 ? '1× Web' : s === 2 ? '1.5× HD' : '2× Print'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <PastoralButton
                    disabled={exporting}
                    onClick={handleExport}
                    className="w-full"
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
                  </PastoralButton>

                  <PastoralButton
                    variant="outline"
                    showChevron={false}
                    disabled={copying || exporting}
                    onClick={handleCopyPng}
                    className="w-full"
                  >
                    {copying ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Copying...
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy PNG to Clipboard
                      </>
                    )}
                  </PastoralButton>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile Editor / Preview Segmented Toggle */}
      <div className="border-b border-[#dee2de] bg-[#f9faf7] p-2 lg:hidden">
        <div className="grid grid-cols-2 gap-1 rounded-[10px] border border-[#dee2de] bg-[#eef1ed] p-1">
          <button
            type="button"
            onClick={() => setMobilePane('editor')}
            className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] font-ui text-[13px] font-medium transition-colors ${
              mobilePane === 'editor' ? 'bg-[#fefffc] text-[#2c2c2c] shadow-sm' : 'text-[#646464]'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Editor
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('preview')}
            className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] font-ui text-[13px] font-medium transition-colors ${
              mobilePane === 'preview' ? 'bg-[#fefffc] text-[#2c2c2c] shadow-sm' : 'text-[#646464]'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[410px_1fr]">
        {/* Left Inspector Column */}
        <aside
          className={`${
            mobilePane === 'preview' ? 'hidden lg:flex' : 'flex'
          } flex-col border-b border-[#dee2de] bg-[#fefffc] lg:h-[calc(100vh-142px)] lg:border-b-0 lg:border-r`}
        >
          {/* Inspector Navigation Tabs */}
          <div className="grid grid-cols-6 border-b border-[#dee2de] bg-[#f9faf7]">
            {tabs.map(({ id, label, Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`relative flex cursor-pointer flex-col items-center gap-1 py-2.5 font-mono text-[10px] transition-colors ${
                    active ? 'bg-[#fefffc] font-semibold text-[#2c2c2c]' : 'text-[#646464] hover:text-[#2c2c2c]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="truncate">{label}</span>
                  {active && (
                    <motion.span
                      layoutId="studio-tab-bar"
                      transition={SPRINGS.indicator}
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#2c2c2c]"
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
                  <h3 className="font-pixel-serif text-[28px] text-[#2c2c2c]">
                    AI Art Director
                  </h3>
                  <p className="mt-1 font-ui text-[13.5px] font-normal leading-relaxed text-[#444141]">
                    Describe any stat story or paste raw numbers. The studio selects the strongest format, writes editorial headlines, and harmonizes the sheet.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[10px] uppercase text-[#646464]">
                    Topic or Creative Brief
                  </label>
                  <textarea
                    rows={3}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g. Top 8 fastest-growing clean energy markets by GW installed in 2026..."
                    className={`w-full p-3 font-ui text-[14px] ${fieldCls}`}
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_PROMPTS.map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => setPrompt(sp)}
                      className="cursor-pointer rounded-[8px] border border-[#dee2de] bg-[#f9faf7] px-2.5 py-1.5 text-left font-ui text-[11.5px] font-normal text-[#444141] hover:border-[#b4b8b4]"
                    >
                      {sp}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="mb-1.5 block font-mono text-[10px] uppercase text-[#646464]">
                    Optional Raw Data / Notes
                  </label>
                  <textarea
                    rows={3}
                    value={rawPaste}
                    onChange={(e) => setRawPaste(e.target.value)}
                    placeholder="Paste bullet notes or CSV rows to synthesize directly..."
                    className={`w-full p-3 font-mono text-[11.5px] ${fieldCls}`}
                  />
                </div>

                {aiError && (
                  <div className="flex items-start gap-2 rounded-[10px] border border-[#c93c28]/35 bg-[#fff5f3] p-3 font-ui text-[12.5px] text-[#912618]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{aiError}</span>
                  </div>
                )}

                <PastoralButton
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
                </PastoralButton>

                <div className="border-t border-[#eef1ed] pt-4">
                  <div className="mb-2 font-mono text-[10px] uppercase text-[#646464]">
                    Polish Copy Tone
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {['Journalistic', 'Minimal', 'Provocative', 'Technical'].map((tone) => (
                      <button
                        key={tone}
                        type="button"
                        disabled={rewriteLoading}
                        onClick={() => handleRewriteTone(tone)}
                        className="cursor-pointer rounded-[8px] border border-[#dee2de] bg-[#f9faf7] py-1.5 font-ui text-[12.5px] font-medium text-[#2c2c2c] hover:bg-[#eef1ed] disabled:opacity-50"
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
                  <h3 className="font-pixel-serif text-[28px] text-[#2c2c2c]">
                    16 Visualization Formats
                  </h3>
                  <p className="mt-1 font-ui text-[13px] font-normal text-[#444141]">
                    Swap formats instantaneously without losing your dataset.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(['All', 'Ranking', 'Distribution', 'Trend', 'Narrative'] as const).map((fam) => (
                    <button
                      key={fam}
                      type="button"
                      onClick={() => setFormatFamily(fam)}
                      className={`cursor-pointer rounded-[8px] border px-2.5 py-1 font-mono text-[10.5px] ${
                        formatFamily === fam
                          ? 'border-[#282834] bg-[#1f1f29] text-white'
                          : 'border-[#dee2de] bg-[#f9faf7] text-[#444141]'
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
                        onClick={() => {
                          commitDoc({ ...doc, format: spec.id });
                          setMobilePane('preview');
                        }}
                        className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-[12px] border p-3 text-left transition-colors ${
                          active
                            ? 'border-[#282834] bg-[#1f1f29] text-white'
                            : 'border-[#dee2de] bg-[#f9faf7] text-[#2c2c2c] hover:border-[#b4b8b4]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2 font-mono text-[10px] opacity-70 tabular-nums">
                            <span>{spec.index}</span>
                            <span>{spec.family}</span>
                          </div>
                          <div className="mt-0.5 font-ui text-[14px] font-semibold">
                            {spec.name}
                          </div>
                          <p className="mt-1 font-ui text-[12px] font-normal leading-snug opacity-80">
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

            {/* TAB 3: DATA, SERIES, HIGHLIGHTS & CSV */}
            {tab === 'data' && (
              <div className="space-y-5">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase text-[#646464]">
                      Editorial Framing
                    </span>
                    <button
                      type="button"
                      onClick={handleResetSample}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] border border-[#dee2de] bg-[#f9faf7] px-2 py-1 font-mono text-[10px] text-[#444141] hover:bg-[#eef1ed]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset Sample
                    </button>
                  </div>
                  <input
                    value={doc.meta.kicker}
                    onChange={(e) => updateMeta({ kicker: e.target.value })}
                    placeholder="Kicker label"
                    className={`h-9 w-full px-2.5 font-mono text-[11.5px] ${fieldCls}`}
                  />
                  <input
                    value={doc.meta.title}
                    onChange={(e) => updateMeta({ title: e.target.value })}
                    placeholder="Headline statement"
                    className={`h-9 w-full px-2.5 font-ui text-[14px] font-semibold ${fieldCls}`}
                  />
                  <input
                    value={doc.meta.italicAside}
                    onChange={(e) => updateMeta({ italicAside: e.target.value })}
                    placeholder="Italic editorial aside"
                    className={`h-9 w-full px-2.5 font-editorial-italic text-base ${fieldCls}`}
                  />
                  <textarea
                    rows={2}
                    value={doc.meta.subtitle}
                    onChange={(e) => updateMeta({ subtitle: e.target.value })}
                    placeholder="Supporting deck"
                    className={`w-full p-2.5 font-ui text-[12.5px] font-normal ${fieldCls}`}
                  />
                  <input
                    value={doc.meta.source}
                    onChange={(e) => updateMeta({ source: e.target.value })}
                    placeholder="Source attribution"
                    className={`h-8 w-full px-2.5 font-mono text-[10.5px] ${fieldCls}`}
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      value={doc.unitPrefix}
                      onChange={(e) => commitDoc({ ...doc, unitPrefix: e.target.value })}
                      placeholder="Prefix ($)"
                      className={`h-8 px-2 font-mono text-[11.5px] ${fieldCls}`}
                    />
                    <input
                      value={doc.unitSuffix}
                      onChange={(e) => commitDoc({ ...doc, unitSuffix: e.target.value })}
                      placeholder="Suffix (%)"
                      className={`h-8 px-2 font-mono text-[11.5px] ${fieldCls}`}
                    />
                    <input
                      value={doc.heroStatValue}
                      onChange={(e) => commitDoc({ ...doc, heroStatValue: e.target.value })}
                      placeholder="Hero KPI"
                      className={`h-8 px-2 font-mono text-[11.5px] ${fieldCls}`}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={doc.heroStatLabel}
                      onChange={(e) => commitDoc({ ...doc, heroStatLabel: e.target.value })}
                      placeholder="Hero label"
                      className={`h-8 px-2 font-ui text-[12px] ${fieldCls}`}
                    />
                    <input
                      value={doc.heroStatNote}
                      onChange={(e) => commitDoc({ ...doc, heroStatNote: e.target.value })}
                      placeholder="Hero subnote"
                      className={`h-8 px-2 font-ui text-[12px] ${fieldCls}`}
                    />
                  </div>
                  <input
                    value={doc.annotationText}
                    onChange={(e) => commitDoc({ ...doc, annotationText: e.target.value })}
                    placeholder="Annotation callout note"
                    className={`h-8 w-full px-2.5 font-ui text-[12px] italic ${fieldCls}`}
                  />
                </div>

                {/* CSV Importer */}
                <div className="border-t border-[#eef1ed] pt-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase text-[#0081c0]">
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
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[8px] border border-[#dee2de] bg-[#f9faf7] px-2.5 py-1 font-mono text-[10px] text-[#2c2c2c] hover:bg-[#eef1ed]"
                    >
                      <Upload className="h-3 w-3" />
                      Upload CSV
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={rawPaste}
                    onChange={(e) => setRawPaste(e.target.value)}
                    placeholder="label,value,secondary,delta&#10;Norway,98,84,+4%"
                    className={`w-full p-2 font-mono text-[10.5px] ${fieldCls}`}
                  />
                  {rawPaste.trim() && (
                    <PastoralButton
                      onClick={() => parseCsvText(rawPaste)}
                      className="mt-2 w-full"
                    >
                      Parse &amp; Load Rows
                    </PastoralButton>
                  )}
                </div>

                {/* Live Data Rows Editor */}
                <div className="border-t border-[#eef1ed] pt-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase text-[#646464]">
                      Rows ({doc.data.length})
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setShowSecondaryCol((v) => !v)}
                        className={`cursor-pointer rounded-[6px] border px-2 py-1 font-mono text-[10px] ${
                          isSecondaryFormat
                            ? 'border-[#0081c0] bg-[#0081c0]/10 text-[#0081c0]'
                            : 'border-[#dee2de] bg-[#f9faf7] text-[#646464]'
                        }`}
                      >
                        2nd Val
                      </button>
                      <button
                        type="button"
                        onClick={handleSortRows}
                        title="Sort rows by value"
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] border border-[#dee2de] bg-[#f9faf7] px-2 py-1 font-mono text-[10px] text-[#2c2c2c] hover:bg-[#eef1ed]"
                      >
                        <ArrowUpDown className="h-3 w-3" />
                        Sort
                      </button>
                      <button
                        type="button"
                        onClick={addRow}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] border border-[#dee2de] bg-[#f9faf7] px-2 py-1 font-mono text-[10px] text-[#2c2c2c] hover:bg-[#eef1ed]"
                      >
                        <Plus className="h-3 w-3" />
                        Add
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    {doc.data.map((row, idx) => (
                      <div
                        key={row.id || idx}
                        className={`grid items-center gap-1.5 ${
                          isSecondaryFormat
                            ? 'grid-cols-[1fr_54px_54px_48px_24px]'
                            : 'grid-cols-[1fr_62px_56px_24px]'
                        }`}
                      >
                        <input
                          value={row.label}
                          onChange={(e) => updateRow(idx, { label: e.target.value })}
                          className={`h-8 px-2 font-ui text-[12px] ${fieldCls}`}
                        />
                        <input
                          type="number"
                          value={row.value}
                          onChange={(e) => updateRow(idx, { value: Number(e.target.value) })}
                          className={`h-8 px-1.5 font-mono text-[11.5px] tabular-nums ${fieldCls}`}
                        />
                        {isSecondaryFormat && (
                          <input
                            type="number"
                            value={row.secondaryValue ?? ''}
                            placeholder="2nd"
                            onChange={(e) =>
                              updateRow(idx, {
                                secondaryValue:
                                  e.target.value === '' ? undefined : Number(e.target.value),
                              })
                            }
                            className={`h-8 px-1.5 font-mono text-[11px] tabular-nums ${fieldCls}`}
                          />
                        )}
                        <input
                          value={row.delta || ''}
                          onChange={(e) => updateRow(idx, { delta: e.target.value })}
                          placeholder="+Δ"
                          className={`h-8 px-1.5 font-mono text-[10px] ${fieldCls}`}
                        />
                        <button
                          type="button"
                          onClick={() => removeRow(idx)}
                          className="flex h-8 cursor-pointer items-center justify-center text-[#646464] hover:text-[#c93c28]"
                          aria-label="Remove row"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Series Data Editor (Spline / Comparison Curve / Waves) */}
                {isSeriesFormat && (
                  <div className="border-t border-[#eef1ed] pt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase text-[#0081c0]">
                        Time Series ({doc.series.labels.length})
                      </span>
                      <button
                        type="button"
                        onClick={addSeriesPoint}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] border border-[#dee2de] bg-[#f9faf7] px-2 py-1 font-mono text-[10px] text-[#2c2c2c] hover:bg-[#eef1ed]"
                      >
                        <Plus className="h-3 w-3" />
                        Point
                      </button>
                    </div>
                    <div className="mb-2 grid grid-cols-2 gap-1.5">
                      <input
                        value={doc.series.primaryName}
                        onChange={(e) =>
                          commitDoc({ ...doc, series: { ...doc.series, primaryName: e.target.value } })
                        }
                        placeholder="Primary name"
                        className={`h-8 px-2 font-ui text-[12px] ${fieldCls}`}
                      />
                      <input
                        value={doc.series.secondaryName}
                        onChange={(e) =>
                          commitDoc({ ...doc, series: { ...doc.series, secondaryName: e.target.value } })
                        }
                        placeholder="Secondary name"
                        className={`h-8 px-2 font-ui text-[12px] ${fieldCls}`}
                      />
                    </div>
                    <div className="space-y-1.5">
                      {doc.series.labels.map((lbl, idx) => (
                        <div key={idx} className="grid grid-cols-[1fr_64px_64px_24px] items-center gap-1.5">
                          <input
                            value={lbl}
                            onChange={(e) => updateSeriesPoint(idx, 'labels', e.target.value)}
                            className={`h-8 px-2 font-mono text-[11px] ${fieldCls}`}
                          />
                          <input
                            type="number"
                            value={doc.series.primary[idx] ?? 0}
                            onChange={(e) => updateSeriesPoint(idx, 'primary', e.target.value)}
                            className={`h-8 px-1.5 font-mono text-[11px] tabular-nums ${fieldCls}`}
                          />
                          <input
                            type="number"
                            value={doc.series.secondary[idx] ?? 0}
                            onChange={(e) => updateSeriesPoint(idx, 'secondary', e.target.value)}
                            className={`h-8 px-1.5 font-mono text-[11px] tabular-nums ${fieldCls}`}
                          />
                          <button
                            type="button"
                            onClick={() => removeSeriesPoint(idx)}
                            className="flex h-8 cursor-pointer items-center justify-center text-[#646464] hover:text-[#c93c28]"
                            aria-label="Remove series point"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Highlights Editor (Triptych / Case Dossier) */}
                {isHighlightFormat && (
                  <div className="border-t border-[#eef1ed] pt-4">
                    <div className="mb-2 font-mono text-[10px] uppercase text-[#0081c0]">
                      Three Highlight Plates
                    </div>
                    <div className="space-y-3">
                      {[0, 1, 2].map((idx) => {
                        const h = doc.highlights[idx] || { kicker: `00${idx + 1}`, title: '', value: '', detail: '' };
                        return (
                          <div key={idx} className="space-y-1.5 rounded-[10px] border border-[#dee2de] bg-[#f9faf7] p-2.5">
                            <div className="grid grid-cols-[1fr_76px] gap-1.5">
                              <input
                                value={h.title}
                                onChange={(e) => updateHighlight(idx, { title: e.target.value })}
                                placeholder={`Plate ${idx + 1} title`}
                                className={`h-8 px-2 font-ui text-[12px] font-medium ${fieldCls}`}
                              />
                              <input
                                value={h.value}
                                onChange={(e) => updateHighlight(idx, { value: e.target.value })}
                                placeholder="Value"
                                className={`h-8 px-2 font-mono text-[11.5px] ${fieldCls}`}
                              />
                            </div>
                            <input
                              value={h.detail}
                              onChange={(e) => updateHighlight(idx, { detail: e.target.value })}
                              placeholder="Supporting line"
                              className={`h-8 w-full px-2 font-ui text-[11.5px] ${fieldCls}`}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: STYLE & GLSL SHADERS */}
            {tab === 'style' && (
              <div className="space-y-5">
                <div>
                  <div className="mb-2 font-mono text-[10px] uppercase text-[#646464]">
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
                          onClick={() => commitDoc({ ...doc, theme: tid })}
                          className={`flex w-full cursor-pointer items-center justify-between rounded-[12px] border p-2.5 text-left transition-colors ${
                            active ? 'border-[#2c2c2c] bg-[#f9faf7]' : 'border-[#dee2de] bg-[#fefffc] hover:border-[#b4b8b4]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className="h-7 w-7 rounded-[6px] border border-black/15"
                              style={{ backgroundColor: t.canvas }}
                            />
                            <div>
                              <div className="font-ui text-[13px] font-semibold text-[#2c2c2c]">{t.name}</div>
                              <div className="font-ui text-[11px] font-normal text-[#646464]">{t.description}</div>
                            </div>
                          </div>
                          {active && <Check className="h-4 w-4 text-[#2c2c2c]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live WCAG Contrast Auditor */}
                <div className="rounded-[12px] border border-[#dee2de] bg-[#f9faf7] p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[#0081c0]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    WCAG Contrast Audit
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-3 font-mono text-[12px] tabular-nums">
                    <div>
                      <div className="text-[10px] text-[#646464]">Display Ink</div>
                      <div className="mt-0.5 font-semibold text-[#2c2c2c]">
                        {inkContrast}:1 · {inkContrast >= 7 ? 'AAA' : inkContrast >= 4.5 ? 'AA' : 'Low'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#646464]">Deck Copy</div>
                      <div className="mt-0.5 font-semibold text-[#2c2c2c]">
                        {subContrast}:1 · {subContrast >= 4.5 ? 'AA Pass' : 'Adjust'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* GLSL Shader Surfaces */}
                <div className="border-t border-[#eef1ed] pt-4">
                  <div className="mb-2 font-mono text-[10px] uppercase text-[#646464]">
                    GLSL Shader Backdrop
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SHADER_OPTIONS.map((sh) => (
                      <button
                        key={sh.id}
                        type="button"
                        onClick={() => commitDoc({ ...doc, shader: sh.id })}
                        className={`cursor-pointer rounded-[10px] border p-2.5 text-left transition-colors ${
                          doc.shader === sh.id
                            ? 'border-[#282834] bg-[#1f1f29] text-white'
                            : 'border-[#dee2de] bg-[#f9faf7] text-[#2c2c2c] hover:border-[#b4b8b4]'
                        }`}
                      >
                        <div className="font-mono text-[10.5px] font-semibold">{sh.name}</div>
                        <div className="mt-0.5 font-ui text-[10px] font-normal opacity-75">{sh.caption}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Precision Sliders */}
                <div className="space-y-3 border-t border-[#eef1ed] pt-4">
                  <label className="block">
                    <div className="mb-1 flex justify-between font-mono text-[10px] text-[#444141]">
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
                      className="w-full accent-[#1f1f29]"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 flex justify-between font-mono text-[10px] text-[#444141]">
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
                      className="w-full accent-[#1f1f29]"
                    />
                  </label>
                  <label className="block">
                    <div className="mb-1 flex justify-between font-mono text-[10px] text-[#444141]">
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
                      className="w-full accent-[#1f1f29]"
                    />
                  </label>
                </div>

                {/* Toggle switches */}
                <div className="grid grid-cols-2 gap-2 border-t border-[#eef1ed] pt-4">
                  {[
                    { key: 'showGrid' as const, label: 'Drafting Grid' },
                    { key: 'showGrain' as const, label: 'Paper Grain' },
                    { key: 'showCornerMarks' as const, label: 'Corner Marks' },
                    { key: 'showAnnotations' as const, label: 'Note Callout' },
                  ].map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => updateSettings({ [item.key]: !doc.settings[item.key] })}
                      className={`flex cursor-pointer items-center justify-between rounded-[8px] border px-2.5 py-2 font-mono text-[10px] ${
                        doc.settings[item.key]
                          ? 'border-[#2c2c2c] bg-[#f9faf7] text-[#2c2c2c]'
                          : 'border-[#dee2de] text-[#646464]'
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
                  <h3 className="font-pixel-serif text-[28px] text-[#2c2c2c]">
                    Editor&apos;s Red Pen
                  </h3>
                  <p className="mt-1 font-ui text-[13px] font-normal leading-relaxed text-[#444141]">
                    Run an automated broadsheet desk audit evaluating headline punch, numerical sanity, and optimal format fit.
                  </p>
                </div>

                <PastoralButton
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
                </PastoralButton>

                {critiqueError && (
                  <div className="rounded-[10px] border border-[#c93c28]/35 bg-[#fff5f3] p-3 font-ui text-[12.5px] text-[#912618]">
                    {critiqueError}
                  </div>
                )}

                {critique && (
                  <div className="space-y-4 border-t border-[#eef1ed] pt-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase text-[#646464]">Headline Grade</span>
                      <span className="font-pixel-serif text-[34px] text-[#0081c0]">
                        {critique.headlineGrade}
                      </span>
                    </div>
                    <p className="font-ui text-[13px] font-normal leading-relaxed text-[#2c2c2c]">
                      {critique.overallVerdict}
                    </p>

                    <div className="space-y-2 rounded-[12px] border border-[#dee2de] bg-[#f9faf7] p-3.5">
                      <div className="font-mono text-[10px] uppercase text-[#646464]">
                        Recommended Upgrades
                      </div>
                      <div className="font-ui text-[13px] font-semibold text-[#2c2c2c]">
                        {critique.suggestedTitle}{' '}
                        {critique.suggestedItalicAside && (
                          <span className="font-editorial-italic font-normal text-[#444141]">
                            {critique.suggestedItalicAside}
                          </span>
                        )}
                      </div>
                      <p className="font-ui text-[12px] font-normal text-[#444141]">
                        {critique.suggestedSubtitle}
                      </p>
                      <PastoralButton
                        onClick={() => {
                          commitDoc({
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
                        className="mt-2 w-full"
                      >
                        Apply All Suggestions
                      </PastoralButton>
                    </div>

                    {critique.issues.length > 0 && (
                      <div className="space-y-2.5">
                        <div className="font-mono text-[10px] uppercase text-[#646464]">
                          Notes to Fix
                        </div>
                        {critique.issues.map((iss, idx) => (
                          <div key={idx} className="border-b border-[#eef1ed] pb-2.5 text-[12.5px]">
                            <div className="font-semibold text-[#2c2c2c]">{iss.area}</div>
                            <p className="mt-0.5 font-normal text-[#444141]">{iss.finding}</p>
                            <p className="mt-0.5 font-mono text-[10.5px] text-[#0081c0]">Fix: {iss.fix}</p>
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
                  <h3 className="font-pixel-serif text-[28px] text-[#2c2c2c]">
                    Revision Snapshots
                  </h3>
                  <p className="mt-1 font-ui text-[13px] font-normal text-[#444141]">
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
                    className={`h-[36px] flex-1 px-2.5 font-ui text-[13px] ${fieldCls}`}
                  />
                  <PastoralButton type="submit" showChevron={false}>
                    Save
                  </PastoralButton>
                </form>

                <div className="space-y-2">
                  {snapshots.length === 0 ? (
                    <div className="rounded-[12px] border border-dashed border-[#dee2de] bg-[#f9faf7] p-6 text-center font-ui text-[12.5px] text-[#646464]">
                      No saved snapshots yet. Click Snapshot anytime.
                    </div>
                  ) : (
                    snapshots.map((snap) => (
                      <div
                        key={snap.id}
                        className="flex items-center justify-between gap-2 rounded-[12px] border border-[#dee2de] bg-[#f9faf7] p-3"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-ui text-[13px] font-semibold text-[#2c2c2c]">
                            {snap.name}
                          </div>
                          <div className="font-mono text-[10px] text-[#646464]">
                            {FORMAT_BY_ID[snap.format].shortName} · {snap.timestamp}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onRestoreSnapshot(snap)}
                            className="cursor-pointer rounded-[6px] border border-[#2c2c2c] px-2.5 py-1 font-mono text-[10px] text-[#2c2c2c] hover:bg-[#1f1f29] hover:text-white"
                          >
                            Restore
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSnapshot(snap.id)}
                            className="cursor-pointer p-1 text-[#646464] hover:text-[#c93c28]"
                            aria-label="Delete snapshot"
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

        {/* Right Live Pastoral Artboard Stage */}
        <section
          className={`${
            mobilePane === 'editor' ? 'hidden lg:flex' : 'flex'
          } studio-scroll relative min-h-[600px] flex-col items-center overflow-auto bg-[#f9faf7] p-4 sm:p-8 lg:h-[calc(100vh-142px)]`}
        >
          {/* Zoom control bar */}
          <div className="mb-4 flex w-full max-w-[780px] flex-wrap items-center justify-between gap-2">
            <div className="font-mono text-[10.5px] text-[#646464]">
              {FORMAT_BY_ID[doc.format].name} · {ASPECTS[doc.aspect].ratio}
            </div>
            <div className="inline-flex items-center gap-1 rounded-[8px] border border-[#dee2de] bg-[#fefffc] p-1">
              {ZOOM_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setZoom(opt.value)}
                  className={`cursor-pointer rounded-[6px] px-2 py-0.5 font-mono text-[10.5px] transition-colors ${
                    zoom === opt.value
                      ? 'bg-[#1f1f29] text-white'
                      : 'text-[#646464] hover:text-[#2c2c2c]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="my-auto flex w-full flex-col items-center">
            <div className="double-frame max-w-full overflow-x-auto">
              <div className="double-frame-inner bg-transparent p-1.5 shadow-none">
                <Artboard doc={doc} artboardRef={artboardRef} zoom={zoom} />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 font-mono text-[10.5px] text-[#646464]">
              <span>Theme: {activeTheme.name}</span>
              <span aria-hidden="true">·</span>
              <span>Shader: {SHADER_OPTIONS.find((s) => s.id === doc.shader)?.name}</span>
              <span aria-hidden="true">·</span>
              <span>{ASPECTS[doc.aspect].label}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
