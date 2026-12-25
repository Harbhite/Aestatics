import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const VALID_FORMATS = [
  'guilloche-rank',
  'horizon-bar',
  'curved-arc',
  'waffle-100',
  'dual-spline-kpi',
  'comparison-curve',
  'waves-area',
  'pictogram-grid',
  'diverging-bar',
  'paired-donuts',
  'arch-treemap',
  'torn-hero',
  'drafting-triptych',
  'case-dossier',
  'portrait-index',
  'radial-polar',
] as const;

const VALID_THEMES = ['paper', 'archival', 'charcoal', 'blueprint', 'pastoral'] as const;
const VALID_SHADERS = ['none', 'guilloche', 'contours', 'lavender-horizon', 'dot-matrix', 'halftone-warm'] as const;

const app = express();
app.use(express.json({ limit: '4mb' }));

function requireApiKey(res: Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'Gemini API key is not configured. Open Settings > Secrets to attach a GEMINI_API_KEY.',
    });
    return false;
  }
  return true;
}

function handleGeminiError(err: unknown, res: Response, fallbackMessage: string) {
  const message = err instanceof Error ? err.message : String(err);
  const statusMatch =
    typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status: unknown }).status === 'number'
      ? (err as { status: number }).status
      : 500;

  if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || statusMatch === 403) {
    res.status(403).json({
      error: 'Invalid or unauthorized Gemini API key. Please check Settings > Secrets.',
      detail: message,
    });
    return;
  }
  if (message.includes('RESOURCE_EXHAUSTED') || statusMatch === 429) {
    res.status(429).json({
      error: 'Gemini API rate or quota limit reached. Please wait briefly or verify quota in Settings > Secrets.',
      detail: message,
    });
    return;
  }
  res.status(statusMatch >= 400 && statusMatch < 600 ? statusMatch : 500).json({
    error: fallbackMessage,
    detail: message,
  });
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY) });
});

app.post('/api/ai/generate', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;

  const { prompt, rawData, preferredFormat, preferredTheme } = req.body ?? {};
  if (!prompt && !rawData) {
    res.status(400).json({ error: 'Please provide a topic prompt or raw data to generate an Aestatic.' });
    return;
  }

  try {
    const schema = {
      type: 'object',
      properties: {
        format: { type: 'string', enum: [...VALID_FORMATS] },
        theme: { type: 'string', enum: [...VALID_THEMES] },
        shader: { type: 'string', enum: [...VALID_SHADERS] },
        kicker: { type: 'string' },
        title: { type: 'string' },
        italicAside: { type: 'string' },
        subtitle: { type: 'string' },
        source: { type: 'string' },
        dateLabel: { type: 'string' },
        unitPrefix: { type: 'string' },
        unitSuffix: { type: 'string' },
        heroStatValue: { type: 'string' },
        heroStatLabel: { type: 'string' },
        heroStatNote: { type: 'string' },
        annotationText: { type: 'string' },
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              label: { type: 'string' },
              sublabel: { type: 'string' },
              value: { type: 'number' },
              secondaryValue: { type: 'number' },
              delta: { type: 'string' },
              group: { type: 'string' },
              note: { type: 'string' },
              initials: { type: 'string' },
            },
            required: ['label', 'value'],
          },
        },
        series: {
          type: 'object',
          properties: {
            labels: { type: 'array', items: { type: 'string' } },
            primaryName: { type: 'string' },
            primary: { type: 'array', items: { type: 'number' } },
            secondaryName: { type: 'string' },
            secondary: { type: 'array', items: { type: 'number' } },
          },
          required: ['labels', 'primaryName', 'primary'],
        },
        highlights: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              kicker: { type: 'string' },
              title: { type: 'string' },
              value: { type: 'string' },
              detail: { type: 'string' },
            },
            required: ['title', 'value'],
          },
        },
      },
      required: ['format', 'theme', 'shader', 'kicker', 'title', 'subtitle', 'source', 'items'],
    };

    const userMessage = [
      prompt ? `Topic / creative brief: ${String(prompt).slice(0, 2000)}` : '',
      rawData ? `Raw data / CSV / notes:\n${String(rawData).slice(0, 6000)}` : '',
      preferredFormat && VALID_FORMATS.includes(preferredFormat) ? `Preferred format: ${preferredFormat}` : '',
      preferredTheme && VALID_THEMES.includes(preferredTheme) ? `Preferred theme: ${preferredTheme}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are the senior editorial art director and data journalist at Aestatics, an aesthetic infographic studio inspired by Visual Capitalist, Quartr, Forbes, World Economic Forum, and precision drafting paper journalism. Given a topic or raw dataset, produce ONE cohesive, accurate, visually compelling infographic JSON spec. Rules: (1) Choose the single best visualization format from the allowed enum (or honor preferredFormat if given). (2) Write sharp, insightful editorial headlines (5-9 words, insight-led not generic) plus a short poetic italicAside (2-4 words). (3) Keep items realistic, plausible, properly sorted, and clean (for waffle-100 / pictogram-grid / diverging-bar / arch-treemap make item values sum cleanly to ~100). (4) For dual-spline-kpi, comparison-curve, or waves-area populate `series` with 6-10 chronological points. (5) Provide 3 concise `highlights` suitable for dossier/triptych views. (6) Always include a clear grounded `source` citation note (e.g. "Illustrative synthesis based on public industry estimates" if estimating, never fabricate fake exact audit URLs).',
      input: userMessage,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'Gemini returned an empty response. Please try again.' });
      return;
    }

    const parsed = JSON.parse(rawText);

    // Normalize outputs so every single visualization format receives valid, aligned arrays
    const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
    const safeItems = rawItems
      .map((it: Record<string, unknown>, idx: number) => {
        const val = Number(it?.value);
        return {
          label: String(it?.label || `Item ${idx + 1}`).slice(0, 48),
          sublabel: it?.sublabel ? String(it.sublabel).slice(0, 48) : undefined,
          value: Number.isFinite(val) ? val : 0,
          secondaryValue:
            it?.secondaryValue !== undefined && Number.isFinite(Number(it.secondaryValue))
              ? Number(it.secondaryValue)
              : undefined,
          delta: it?.delta ? String(it.delta).slice(0, 14) : undefined,
          group: it?.group ? String(it.group).slice(0, 28) : undefined,
          note: it?.note ? String(it.note).slice(0, 120) : undefined,
          initials: it?.initials
            ? String(it.initials).slice(0, 2).toUpperCase()
            : String(it?.label || 'X').slice(0, 2).toUpperCase(),
        };
      })
      .filter((it: { label: string }) => Boolean(it.label));

    parsed.items = safeItems.length >= 2
      ? safeItems
      : [
          { label: 'Primary', value: 62, initials: 'PR' },
          { label: 'Secondary', value: 38, initials: 'SC' },
        ];

    // Ensure aligned series arrays
    const baseLabels =
      parsed.series && Array.isArray(parsed.series.labels) && parsed.series.labels.length >= 3
        ? parsed.series.labels.map(String)
        : parsed.items.map((it: { label: string }) => it.label.slice(0, 8));
    const basePrimary =
      parsed.series && Array.isArray(parsed.series.primary) && parsed.series.primary.length >= 3
        ? parsed.series.primary.map((v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0))
        : parsed.items.map((it: { value: number }) => it.value);
    const minLen = Math.min(baseLabels.length, basePrimary.length);
    const alignedLabels = baseLabels.slice(0, minLen);
    const alignedPrimary = basePrimary.slice(0, minLen);
    const rawSecondary =
      parsed.series && Array.isArray(parsed.series.secondary)
        ? parsed.series.secondary.map((v: unknown) => (Number.isFinite(Number(v)) ? Number(v) : 0))
        : [];
    const alignedSecondary = alignedPrimary.map((v: number, i: number) =>
      rawSecondary[i] !== undefined ? rawSecondary[i] : Math.round(v * 0.72)
    );

    parsed.series = {
      labels: alignedLabels,
      primaryName: String(parsed.series?.primaryName || 'Current'),
      primary: alignedPrimary,
      secondaryName: String(parsed.series?.secondaryName || 'Baseline'),
      secondary: alignedSecondary,
    };

    // Ensure at least 3 highlights exist for Triptych & Case Dossier
    const rawHighlights = Array.isArray(parsed.highlights) ? parsed.highlights : [];
    parsed.highlights =
      rawHighlights.length >= 3
        ? rawHighlights.slice(0, 3)
        : [0, 1, 2].map((idx) => ({
            kicker: `00${idx + 1}`,
            title: rawHighlights[idx]?.title || parsed.items[idx]?.label || `Pillar ${idx + 1}`,
            value:
              rawHighlights[idx]?.value ||
              `${parsed.unitPrefix || ''}${parsed.items[idx]?.value ?? 0}${parsed.unitSuffix || ''}`,
            detail:
              rawHighlights[idx]?.detail ||
              parsed.items[idx]?.note ||
              parsed.items[idx]?.sublabel ||
              'Key driver identified in dataset.',
          }));

    res.json({ doc: parsed });
  } catch (err) {
    handleGeminiError(err, res, 'Failed to generate infographic specification.');
  }
});

app.post('/api/ai/critique', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;

  const { doc } = req.body ?? {};
  if (!doc || typeof doc !== 'object') {
    res.status(400).json({ error: 'Active infographic document is required for critique.' });
    return;
  }

  try {
    const schema = {
      type: 'object',
      properties: {
        headlineGrade: { type: 'string' },
        overallVerdict: { type: 'string' },
        strengths: { type: 'array', items: { type: 'string' } },
        issues: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              area: { type: 'string' },
              finding: { type: 'string' },
              fix: { type: 'string' },
            },
            required: ['area', 'finding', 'fix'],
          },
        },
        suggestedTitle: { type: 'string' },
        suggestedItalicAside: { type: 'string' },
        suggestedSubtitle: { type: 'string' },
        suggestedAnnotation: { type: 'string' },
        recommendedFormat: { type: 'string', enum: [...VALID_FORMATS] },
      },
      required: [
        'headlineGrade',
        'overallVerdict',
        'strengths',
        'issues',
        'suggestedTitle',
        'suggestedSubtitle',
        'suggestedAnnotation',
        'recommendedFormat',
      ],
    };

    const summary = JSON.stringify({
      format: doc.format,
      theme: doc.theme,
      meta: doc.meta,
      unitPrefix: doc.unitPrefix,
      unitSuffix: doc.unitSuffix,
      itemCount: Array.isArray(doc.data) ? doc.data.length : 0,
      items: Array.isArray(doc.data) ? doc.data.slice(0, 12).map((d: Record<string, unknown>) => ({ label: d.label, value: d.value, delta: d.delta, group: d.group })) : [],
      series: doc.series,
      annotationText: doc.annotationText,
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are the Editor-in-Chief and Red-Pen Critic at an elite data journalism publication. Review this infographic spec rigorously for: (1) Headline clarity and insight (does it state the takeaway, not just the topic?), (2) Data honesty (percentage sums, scale sanity, outlier clarity), (3) Format fit (would another of the 16 formats tell the story better?), (4) Sharp editorial annotation suggestions. Be direct, practical, specific, and concise.',
      input: `Critique this Aestatic infographic document:\n${summary}`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'Gemini returned an empty critique response.' });
      return;
    }

    res.json({ critique: JSON.parse(rawText) });
  } catch (err) {
    handleGeminiError(err, res, 'Failed to critique infographic.');
  }
});

app.post('/api/ai/rewrite', async (req: Request, res: Response) => {
  if (!requireApiKey(res)) return;

  const { title, italicAside, subtitle, source, tone } = req.body ?? {};
  try {
    const schema = {
      type: 'object',
      properties: {
        title: { type: 'string' },
        italicAside: { type: 'string' },
        subtitle: { type: 'string' },
        annotationText: { type: 'string' },
      },
      required: ['title', 'italicAside', 'subtitle', 'annotationText'],
    };

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: `Rewrite the editorial headline, italic aside (2-4 poetic words), supporting deck (1-2 crisp sentences), and a 1-sentence chart annotation in a "${String(tone || 'journalistic')}" voice suitable for an editorial broadsheet infographic.`,
      input: `Title: ${String(title || '')}\nAside: ${String(italicAside || '')}\nSubtitle: ${String(subtitle || '')}\nSource: ${String(source || '')}`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema,
      },
      generation_config: {
        thinking_level: 'minimal',
      },
      store: false,
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: 'Empty rewrite response.' });
      return;
    }

    res.json({ copy: JSON.parse(rawText) });
  } catch (err) {
    handleGeminiError(err, res, 'Failed to rewrite editorial copy.');
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aestatics server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
