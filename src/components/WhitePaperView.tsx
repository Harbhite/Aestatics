import React from 'react';
import { Download } from 'lucide-react';
import type { AppView } from '../types/aestatic';
import { FORMAT_REGISTRY } from '../lib/themes';
import { HorizonStripes, PastoralButton } from './DraftingChrome';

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
    detail: 'Pairs 5 curated paper/dark stocks with 5 real-time WebGL GLSL shader surfaces (Guilloché, Topographic Contours, Horizon Glow, Stipple Field, Halftone) and a live WCAG AA luminance contrast auditor.',
  },
  {
    num: '04',
    name: 'Multi-Aspect Reflow & Safe-Zone Guides',
    detail: 'Reflows graphics cleanly across 4:5 Editorial, 1:1 Square, 16:9 Presentation, 9:16 Story, and A4 Print Sheet with export-excluded safe margins, canvas zoom, and typographic scaling.',
  },
  {
    num: '05',
    name: "Editor's Red Pen — AI Critique Coach",
    detail: 'Reviews live infographics as a senior data editor: grading headlines, flagging percentage anomalies, recommending better formats, and providing one-click applies onto the artboard.',
  },
  {
    num: '06',
    name: 'Undo/Redo Stack, CSV Importer & Revision Ledger',
    detail: 'Full keyboard-accessible undo/redo history, PapaParse CSV upload, direct series & highlight editing, PNG clipboard copy, and named local snapshots.',
  },
];

export const WhitePaperView: React.FC<WhitePaperViewProps> = ({ onNavigate }) => {
  const handleDownloadBlueprint = () => {
    const md = `# Aestatics — White Paper & Architecture Blueprint (Edition 1.1)

## Executive Summary
Aestatics is an editorial infographic studio turning raw data and AI prompts into publication-grade aesthetic statistics with 16 curated visualization formats, GLSL shader paper surfaces, a custom template marketplace, and a PNG/JPG/PDF export engine.

## 16 Visualization Formats
${FORMAT_REGISTRY.map((f) => `- ${f.index}. **${f.name}** (${f.family}) — ${f.description}`).join('\n')}

## Core Differentiator Features
${GENIUS_FEATURES.map((g) => `- **${g.num}. ${g.name}** — ${g.detail}`).join('\n')}

## Architecture Layers
1. Client Layer: React 19, TypeScript, Tailwind CSS v4, Framer Motion springs, GSAP easing curves, Three.js GLSL shaders, PapaParse CSV importer, html-to-image & jsPDF export pipeline with CORS font fallback.
2. Canonical Schema: AestaticDoc unifying format, aspect ratio, theme tokens, shader mode, series, highlights, annotations, and source provenance.
3. Server Layer: Express server (server.ts) running @google/genai Interactions API (gemini-helium) with strict JSON response schemas, server-side payload normalization, and GEMINI_API_KEY isolation.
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
    <div className="bg-[#fefffc] px-6 pb-20 pt-28 sm:px-10">
      {/* Editorial Monograph Header */}
      <header className="mx-auto max-w-[920px] border-b border-[#dee2de] pb-10 text-center">
        <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#646464]">
          White Paper &amp; Architecture Blueprint · Edition 1.1
        </div>
        <h1 className="mt-4 text-balance font-pixel-serif text-[44px] text-[#2c2c2c] sm:text-[62px]">
          The Architecture of Aestatics
        </h1>
        <p className="mx-auto mt-4 max-w-[58ch] font-ui text-[16px] font-medium leading-[1.5] text-[#444141]">
          A complete technical and visual specification for generating publication-grade editorial statistics from structured data and AI.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <PastoralButton onClick={() => onNavigate('studio')}>
            Open Studio
          </PastoralButton>
          <PastoralButton variant="outline" showChevron={false} onClick={handleDownloadBlueprint}>
            <Download className="h-3.5 w-3.5" />
            Download Markdown
          </PastoralButton>
        </div>
      </header>

      {/* Two-column editorial reading layout with margin notes */}
      <div className="mx-auto mt-14 grid max-w-[1140px] grid-cols-1 gap-12 lg:grid-cols-[1.55fr_0.65fr]">
        <article className="space-y-12 font-ui text-[15px] font-normal leading-[1.7] text-[#444141]">
          <section>
            <h2 className="mb-4 font-pixel-serif text-[32px] text-[#2c2c2c]">
              01. Executive Thesis &amp; Design Language
            </h2>
            <p>
              Most charting tools compel teams to choose between accurate yet sterile spreadsheet defaults and hours inside vector software. Aestatics dissolves that trade-off by encoding editorial art direction directly inside a canonical document schema. Every number inherits deliberate kerning, paper grain, registration marks, proportional honesty, and calm color discipline.
            </p>
            <p className="mt-4">
              The surrounding workspace embraces <strong className="font-semibold text-[#2c2c2c]">pastoral pixel futurism</strong>: luminous daylight ivory canvas (<code className="rounded bg-[#f9faf7] px-1 font-mono text-[13px]">#fefffc</code>), delicate sage-gray rules (<code className="rounded bg-[#f9faf7] px-1 font-mono text-[13px]">#dee2de</code>), double-framed demonstrations, pixel-serif headlines, stepped horizon stripes, and sunlit landscape pacing — keeping the studio serene so the exported infographic commands full attention.
            </p>
          </section>

          <section>
            <h2 className="mb-4 font-pixel-serif text-[32px] text-[#2c2c2c]">
              02. System Architecture Diagram
            </h2>
            <div className="double-frame">
              <div className="double-frame-inner p-6">
                <div className="grid grid-cols-1 gap-4 text-center sm:grid-cols-3">
                  <div className="rounded-[12px] border border-[#dee2de] bg-[#f9faf7] p-4">
                    <div className="font-mono text-[10px] uppercase text-[#646464]">Input Layer</div>
                    <div className="mt-1 font-pixel-serif text-[22px] text-[#2c2c2c]">Data + Prompts</div>
                    <p className="mt-1 font-ui text-[12.5px] text-[#444141]">CSV upload, inline table/series editor, AI brief, or template remix</p>
                  </div>
                  <div className="rounded-[12px] border border-[#282834] bg-[#1f1f29] p-4 text-white">
                    <div className="font-mono text-[10px] uppercase text-[#a0d7d1]">Canonical Core</div>
                    <div className="mt-1 font-pixel-serif text-[22px]">AestaticDoc</div>
                    <p className="mt-1 font-ui text-[12.5px] text-white/80">Format, aspect, theme, GLSL shader, series, highlights &amp; sources</p>
                  </div>
                  <div className="rounded-[12px] border border-[#dee2de] bg-[#f9faf7] p-4">
                    <div className="font-mono text-[10px] uppercase text-[#0081c0]">Output Press</div>
                    <div className="mt-1 font-pixel-serif text-[22px] text-[#2c2c2c]">PNG / JPG / PDF</div>
                    <p className="mt-1 font-ui text-[12.5px] text-[#444141]">True-scale DPI export, clipboard copy &amp; WebGL snapshot compositing</p>
                  </div>
                </div>
                <div className="mt-4 border-t border-dashed border-[#dee2de] pt-3 text-center font-mono text-[10.5px] text-[#646464]">
                  Express Server Proxy (server.ts) · @google/genai Interactions API · Server-side payload normalization
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 font-pixel-serif text-[32px] text-[#2c2c2c]">
              03. Six Differentiator Features
            </h2>
            <div className="divide-y divide-[#dee2de] border-y border-[#dee2de]">
              {GENIUS_FEATURES.map((f) => (
                <div key={f.num} className="grid grid-cols-[44px_1fr] gap-4 py-4">
                  <span className="font-mono text-[13px] font-medium text-[#0081c0] tabular-nums">{f.num}</span>
                  <div>
                    <h3 className="font-ui text-[15px] font-semibold text-[#2c2c2c]">{f.name}</h3>
                    <p className="mt-1 font-ui text-[14px] leading-relaxed text-[#444141]">{f.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-4 font-pixel-serif text-[32px] text-[#2c2c2c]">
              04. Specification of All 16 Visualization Formats
            </h2>
            <div className="overflow-x-auto rounded-[16px] border border-[#dee2de] bg-[#fefffc]">
              <table className="w-full min-w-[540px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#dee2de] bg-[#f9faf7] font-mono text-[10.5px] uppercase text-[#646464]">
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Format</th>
                    <th className="px-4 py-3">Family</th>
                    <th className="px-4 py-3">Optimal Use</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eef1ed]">
                  {FORMAT_REGISTRY.map((f) => (
                    <tr key={f.id}>
                      <td className="px-4 py-2.5 font-mono text-[#646464] tabular-nums">{f.index}</td>
                      <td className="px-4 py-2.5 font-medium text-[#2c2c2c]">{f.name}</td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-[#0081c0]">{f.family}</td>
                      <td className="px-4 py-2.5 text-[#444141]">{f.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </article>

        {/* Margin Notes Rail */}
        <aside className="space-y-6 border-t border-[#dee2de] pt-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div className="rounded-[16px] border border-[#dee2de] bg-[#f9faf7] p-5">
            <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#646464]">
              Stack Inventory
            </div>
            <dl className="mt-3 space-y-2.5 border-t border-[#dee2de] pt-3 font-mono text-[11.5px] text-[#2c2c2c]">
              <div className="flex justify-between gap-2">
                <dt className="text-[#646464]">UI Engine</dt>
                <dd>React 19 + TS</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#646464]">Motion</dt>
                <dd>Framer + GSAP</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#646464]">Shaders</dt>
                <dd>Three.js GLSL</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#646464]">AI Model</dt>
                <dd>gemini-helium</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#646464]">CSV Parser</dt>
                <dd>PapaParse</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#646464]">Export</dt>
                <dd>PNG / JPG / PDF</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-[16px] border border-[#dee2de] bg-[#fefffc] p-5">
            <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#0081c0]">
              Typography Voice
            </div>
            <p className="mt-2 font-pixel-serif text-[26px] text-[#2c2c2c]">
              “Pixel-serif leads the imagination. Clean grotesk carries the facts.”
            </p>
            <p className="mt-3 font-ui text-[12.5px] text-[#646464]">
              Jacquard 12 (Display Identity) · Inter (Studio UI) · IBM Plex Mono (Tabular Numerals) · Archivo &amp; Cormorant Garamond (Export Artboards)
            </p>
          </div>

          <div className="rounded-[16px] border border-[#dee2de] bg-[#f9faf7] p-5">
            <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#646464]">
              Output Audit Fixes
            </div>
            <ul className="mt-2.5 space-y-2 font-ui text-[13px] text-[#444141]">
              <li>· Exact 100-unit largest-remainder allocation</li>
              <li>· Upright curved-arc labels &amp; non-colliding curves</li>
              <li>· True export DPI with CORS font fallback</li>
              <li>· Word-wrapped clamped wave annotations</li>
              <li>· Real secondary data strips &amp; derived dossier slider</li>
            </ul>
          </div>
        </aside>
      </div>

      <div className="mx-auto mt-16 max-w-[1140px]">
        <HorizonStripes variant="mint" />
      </div>
    </div>
  );
};
