import React from 'react';
import { Download, ArrowRight } from 'lucide-react';
import type { AppView } from '../types/aestatic';
import { FORMAT_REGISTRY } from '../lib/themes';
import { EngineeredButton, FadingRules } from './DraftingChrome';

interface WhitePaperViewProps {
  onNavigate: (view: AppView) => void;
}

const GENIUS_FEATURES = [
  {
    num: '01',
    name: 'AI Art Director & Story Synthesizer',
    detail: 'Converts natural-language prompts or raw CSV dumps via Gemini Interactions API into normalized AestaticDoc specs — selecting the strongest visualization format, insight-led headline, italic aside, source note, and shader palette.',
  },
  {
    num: '02',
    name: 'Instant Chart-Swap Polymorph Engine',
    detail: 'Switches any active dataset across all 16 visualization formats with zero data loss, mapping ranks, series, groups, and percentages smoothly via damped spring physics.',
  },
  {
    num: '03',
    name: 'Optical Harmonizer & GLSL Shader Studio',
    detail: 'Pairs 5 curated paper/dark stocks with 5 real-time WebGL GLSL shader surfaces (Guilloché, Topographic Contours, Lavender Horizon, Stipple Field, Halftone) and a live WCAG AA luminance contrast auditor.',
  },
  {
    num: '04',
    name: 'Multi-Aspect Reflow & Safe-Zone Guides',
    detail: 'Reflows graphics cleanly across 4:5 Editorial, 1:1 Square, 16:9 Presentation, 9:16 Story, and A4 Print Sheet with export-excluded safe margins and typographic scaling.',
  },
  {
    num: '05',
    name: "Editor's Red Pen — AI Critique Coach",
    detail: 'Reviews live infographics as a senior data editor: grading headlines, flagging percentage anomalies, recommending better formats, and providing one-click applies onto the artboard.',
  },
  {
    num: '06',
    name: 'CSV Importer & Revision Snapshot Ledger',
    detail: 'Parses spreadsheet uploads or pasted tables automatically via PapaParse and stores named local snapshots so creators can branch design explorations freely.',
  },
];

export const WhitePaperView: React.FC<WhitePaperViewProps> = ({ onNavigate }) => {
  const handleDownloadBlueprint = () => {
    const md = `# Aestatics — White Paper & Architecture Blueprint (Edition 1.0)

## Executive Summary
Aestatics is an editorial infographic studio turning raw data and AI prompts into publication-grade aesthetic statistics with 16 curated visualization formats, GLSL shader paper surfaces, a custom template marketplace, and a PNG/JPG/PDF export engine.

## 16 Visualization Formats
${FORMAT_REGISTRY.map((f) => `- ${f.index}. **${f.name}** (${f.family}) — ${f.description}`).join('\n')}

## Core Differentiator Features
${GENIUS_FEATURES.map((g) => `- **${g.num}. ${g.name}** — ${g.detail}`).join('\n')}

## Architecture Layers
1. Client Layer: React 19, TypeScript, Tailwind CSS v4, Framer Motion springs, GSAP easing curves, Three.js GLSL shaders, PapaParse CSV importer, html-to-image & jsPDF export pipeline.
2. Canonical Schema: AestaticDoc unifying format, aspect ratio, theme tokens, shader mode, series, highlights, annotations, and source provenance.
3. Server Layer: Express server (server.ts) running @google/genai Interactions API (gemini-helium) with strict JSON response schemas and server-side GEMINI_API_KEY isolation.
`;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aestatics-whitepaper-blueprint.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1440px] border-x border-[#dbd7da] bg-[#fbf9f5] px-6 py-14 sm:px-12">
      {/* Editorial Monograph Header */}
      <header className="mx-auto max-w-[920px] border-b border-[#d6cebe] pb-10 text-center">
        <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#a98529]">
          White Paper &amp; Architecture Blueprint · Edition 1.0 · December 2026
        </div>
        <h1 className="mt-4 text-balance font-display-expanded text-[clamp(2.2rem,4.5vw,3.9rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#1c1917]">
          The Architecture of{' '}
          <span className="font-editorial-italic font-light text-[#31263b]">
            Aestatics
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-[60ch] font-editorial-italic text-2xl leading-snug text-[#43394c]">
          A complete technical and aesthetic specification for generating publication-grade visual statistics from structured data and AI.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <EngineeredButton size="md" onClick={() => onNavigate('studio')}>
            Open Studio
            <ArrowRight className="h-4 w-4" />
          </EngineeredButton>
          <button
            type="button"
            onClick={handleDownloadBlueprint}
            className="inline-flex h-[42px] cursor-pointer items-center gap-2 border border-[#d6cebe] bg-white px-5 font-mono text-xs text-[#1c1917] transition-colors hover:bg-[#f2ede4]"
          >
            <Download className="h-3.5 w-3.5" />
            Download Markdown
          </button>
        </div>
      </header>

      {/* Two-column editorial reading layout with margin notes */}
      <div className="mx-auto mt-12 grid max-w-[1120px] grid-cols-1 gap-12 lg:grid-cols-[1.55fr_0.65fr]">
        <article className="space-y-12 font-sans text-[15.5px] leading-[1.78] text-[#292524]">
          <section>
            <h2 className="mb-4 font-display-expanded text-2xl font-bold tracking-[-0.025em] text-[#14141c]">
              01. Executive Thesis &amp; Aesthetic Balance
            </h2>
            <p className="whitepaper-dropcap">
              Most charting tools compel teams to choose between accurate yet sterile spreadsheet defaults and four hours inside vector software. Aestatics dissolves that trade-off by encoding editorial art direction directly inside a canonical document schema. Every number inherits deliberate kerning, paper grain, corner registration marks, proportional hierarchy, and restrained color discipline.
            </p>
            <p className="mt-4">
              Our interface balances two visual sensibilities: the <strong>precision drafting paper</strong> ethos (hairline rails, masked 64px grids, eggplant ink, semi-extended grotesks paired with slender italic serifs) and <strong>pastoral digital warmth</strong> (luminous mint horizon transitions, double demonstration frames, bespoke matte ceramic/brass 3D sculptures, and optimistic human scale).
            </p>
          </section>

          <section>
            <h2 className="mb-4 font-display-expanded text-2xl font-bold tracking-[-0.025em] text-[#14141c]">
              02. System Architecture Diagram
            </h2>
            <div className="rounded-[6px] border border-[#d6cebe] bg-[#fffcfc] p-6">
              <div className="grid grid-cols-1 gap-4 text-center sm:grid-cols-3">
                <div className="border border-[#dbd7da] bg-[#fcf8f8] p-4">
                  <div className="font-mono text-[10px] uppercase text-[#a98529]">Input Layer</div>
                  <div className="mt-1 font-display-expanded text-sm font-bold text-[#14141c]">Data + AI Prompts</div>
                  <p className="mt-1 font-sans text-xs text-[#43394c]">CSV upload, table editor, natural language brief, or marketplace remix</p>
                </div>
                <div className="border border-[#31263b] bg-[#31263b] p-4 text-[#fffcfc]">
                  <div className="font-mono text-[10px] uppercase text-[#f5c0c0]">Canonical Core</div>
                  <div className="mt-1 font-display-expanded text-sm font-bold">AestaticDoc Schema</div>
                  <p className="mt-1 font-sans text-xs text-[#f5c0c0]/90">Format, aspect, theme, GLSL shader, series, highlights &amp; citations</p>
                </div>
                <div className="border border-[#dbd7da] bg-[#fcf8f8] p-4">
                  <div className="font-mono text-[10px] uppercase text-[#0e4c56]">Output Press</div>
                  <div className="mt-1 font-display-expanded text-sm font-bold text-[#14141c]">PNG / JPG / PDF</div>
                  <p className="mt-1 font-sans text-xs text-[#43394c]">High-DPI raster &amp; PDF export with shader canvas compositing</p>
                </div>
              </div>
              <div className="mt-4 border-t border-dashed border-[#dbd7da] pt-3 text-center font-mono text-[10.5px] text-[#6e6674]">
                Express Server Proxy (server.ts) · @google/genai Interactions API (gemini-helium) · Zero client-side API key exposure
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 font-display-expanded text-2xl font-bold tracking-[-0.025em] text-[#14141c]">
              03. Six Differentiator Features
            </h2>
            <div className="divide-y divide-[#d6cebe] border-y border-[#d6cebe]">
              {GENIUS_FEATURES.map((f) => (
                <div key={f.num} className="grid grid-cols-[44px_1fr] gap-4 py-4">
                  <span className="font-mono text-sm font-semibold text-[#a98529]">{f.num}</span>
                  <div>
                    <h3 className="font-display-expanded text-base font-bold text-[#14141c]">{f.name}</h3>
                    <p className="mt-1 font-sans text-sm leading-relaxed text-[#43394c]">{f.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-4 font-display-expanded text-2xl font-bold tracking-[-0.025em] text-[#14141c]">
              04. Specification of All 16 Visualization Formats
            </h2>
            <div className="overflow-x-auto border border-[#d6cebe] bg-[#fffcfc]">
              <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#d6cebe] bg-[#f4efe6] font-mono text-[10px] uppercase text-[#43394c]">
                    <th className="px-3 py-2.5">#</th>
                    <th className="px-3 py-2.5">Format</th>
                    <th className="px-3 py-2.5">Family</th>
                    <th className="px-3 py-2.5">Optimal Use</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e9e5e8]">
                  {FORMAT_REGISTRY.map((f) => (
                    <tr key={f.id}>
                      <td className="px-3 py-2.5 font-mono text-[#6e6674]">{f.index}</td>
                      <td className="px-3 py-2.5 font-semibold text-[#14141c]">{f.name}</td>
                      <td className="px-3 py-2.5 font-mono text-[10px] text-[#0e4c56]">{f.family}</td>
                      <td className="px-3 py-2.5 text-[#43394c]">{f.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </article>

        {/* Margin Notes Rail */}
        <aside className="space-y-8 border-t border-[#d6cebe] pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#6e6674]">
              Stack Inventory
            </div>
            <dl className="mt-3 space-y-2.5 border-t border-[#d6cebe] pt-3 font-mono text-[11px] text-[#31263b]">
              <div className="flex justify-between gap-2">
                <dt className="text-[#6e6674]">UI Engine</dt>
                <dd>React 19 + TS</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6e6674]">Motion</dt>
                <dd>Framer + GSAP</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6e6674]">Shaders</dt>
                <dd>Three.js GLSL</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6e6674]">AI Model</dt>
                <dd>gemini-helium</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6e6674]">CSV Parser</dt>
                <dd>PapaParse</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6e6674]">Export</dt>
                <dd>PNG / JPG / PDF</dd>
              </div>
            </dl>
          </div>

          <div className="border border-[#d6cebe] bg-[#fffcfc] p-5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#a98529]">
              Typography Rule
            </div>
            <p className="mt-2 font-editorial-italic text-xl leading-snug text-[#14141c]">
              “Display sans carries the concrete claim. Slender italic serif carries the human aside.”
            </p>
            <p className="mt-3 font-sans text-xs text-[#6e6674]">
              Archivo (Expanded Bold) · Cormorant Garamond (Light Italic) · IBM Plex Sans · IBM Plex Mono (tabular-nums)
            </p>
          </div>

          <div className="border border-[#d6cebe] bg-[#fffcfc] p-5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#0e4c56]">
              Roadmap v2.0
            </div>
            <ul className="mt-2.5 space-y-2 font-sans text-xs text-[#43394c]">
              <li>· Collaborative CRDT redline pins</li>
              <li>· Live Sheets / Airtable sync</li>
              <li>· Animated MP4 story exports</li>
              <li>· Creator payout ledger</li>
              <li>· Custom font &amp; SVG pack upload</li>
            </ul>
          </div>
        </aside>
      </div>

      <div className="mx-auto mt-16 max-w-[1120px]">
        <FadingRules />
      </div>
    </div>
  );
};
