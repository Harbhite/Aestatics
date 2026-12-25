import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import type { AestaticDoc, AppView, FormatId } from '../types/aestatic';
import { FORMAT_REGISTRY } from '../lib/themes';
import { DEFAULT_DOC, MARKETPLACE_TEMPLATES } from '../lib/presets';
import { SPRINGS, staggerDraftReveal } from '../lib/motion';
import { ShaderCanvas } from './ShaderCanvas';
import { ChevronCapsule, CornerMarks, EngineeredButton, FadingRules, HorizonStripes } from './DraftingChrome';
import { Artboard } from './Artboard';

interface LandingViewProps {
  onNavigate: (view: AppView) => void;
  onOpenDoc: (doc: AestaticDoc) => void;
}

const PREVIEW_FORMATS: { id: FormatId; label: string }[] = [
  { id: 'curved-arc', label: 'Curved Arcs' },
  { id: 'guilloche-rank', label: 'Guilloché Rank' },
  { id: 'waffle-100', label: 'Waffle 100' },
  { id: 'waves-area', label: 'Disruption Wave' },
  { id: 'arch-treemap', label: 'Arch Treemap' },
  { id: 'drafting-triptych', label: 'Drafting Triptych' },
];

const PILLARS = [
  {
    title: '16 Editorial Formats',
    caption: 'Swap any dataset seamlessly between curved arcs, guilloché ledgers, waffle matrices, treemaps, and drafting triptychs.',
    img: '/src/assets/images/icon_3d_prism_chart_1798158002637.jpg',
    actionLabel: 'Explore Studio',
    view: 'studio' as AppView,
  },
  {
    title: 'AI Art Director',
    caption: 'Describe a story or paste raw CSV notes. Our Gemini drafting desk selects the format, copy, annotations, and palette.',
    img: '/src/assets/images/icon_3d_ai_astrolabe_1798158002918.jpg',
    actionLabel: 'Open AI Desk',
    view: 'studio' as AppView,
  },
  {
    title: 'Template Marketplace',
    caption: 'Browse curated broadsheet systems, remix custom shader themes in one click, and publish your own templates.',
    img: '/src/assets/images/icon_3d_marketplace_folio_1798158003239.jpg',
    actionLabel: 'Visit Marketplace',
    view: 'marketplace' as AppView,
  },
  {
    title: 'Print-Ready Press',
    caption: 'Export lossless PNG, crisp JPG, and vector-framed PDF sheets up to 3× scale with clean WebGL shader compositing.',
    img: '/src/assets/images/icon_3d_export_press_1798158003677.jpg',
    actionLabel: 'Read Blueprint',
    view: 'whitepaper' as AppView,
  },
];

export const LandingView: React.FC<LandingViewProps> = ({ onNavigate, onOpenDoc }) => {
  const heroRef = useRef<HTMLDivElement>(null);
  const [previewFormat, setPreviewFormat] = useState<FormatId>('curved-arc');

  useEffect(() => {
    if (heroRef.current) {
      staggerDraftReveal(heroRef.current.querySelectorAll('[data-reveal]'), 0.08);
    }
  }, []);

  const previewDoc: AestaticDoc = {
    ...DEFAULT_DOC,
    format: previewFormat,
    theme:
      previewFormat === 'drafting-triptych'
        ? 'charcoal'
        : previewFormat === 'arch-treemap' || previewFormat === 'waves-area'
        ? 'archival'
        : 'paper',
    shader: previewFormat === 'drafting-triptych' ? 'dot-matrix' : 'guilloche',
    aspect: previewFormat === 'drafting-triptych' ? '16:9' : '4:5',
  };

  return (
    <div className="relative w-full">
      {/* ------------------------------------------------------------------ */}
      {/* 1. Typographic Drafting-Board Opening with Interactive Shader      */}
      {/* ------------------------------------------------------------------ */}
      <section
        ref={heroRef}
        className="relative mx-auto flex min-h-[680px] max-w-[1440px] flex-col items-center justify-center overflow-hidden border-x border-b border-[#dbd7da] bg-[#fffcfc] px-6 py-20 text-center sm:px-10"
      >
        <ShaderCanvas
          shader="guilloche"
          colorA="#cda0a5"
          colorB="#31263b"
          intensity={0.42}
          interactive
        />
        <div className="drafting-grid pointer-events-none absolute inset-0 opacity-75 [mask-image:radial-gradient(ellipse_at_center,transparent_8%,black_78%)]" />
        <div className="paper-grain pointer-events-none absolute inset-0 opacity-[0.055]" />
        <CornerMarks color="rgba(49,38,59,0.3)" size={14} offset={18} />

        <div className="relative z-10 flex max-w-[960px] flex-col items-center">
          <div
            data-reveal
            className="mb-5 font-mono text-[11px] tracking-[0.14em] uppercase text-[#a98529]"
          >
            Editorial Infographic Studio · 16 Formats · PNG / JPG / PDF
          </div>

          <h1
            data-reveal
            className="text-balance font-display-expanded text-[clamp(2.5rem,5vw,4.6rem)] font-bold leading-[1.06] tracking-[-0.035em] text-[#14141c]"
          >
            Turn raw data into{' '}
            <span className="font-editorial-italic font-light tracking-[-0.02em] text-[#31263b]">
              aesthetic statistics
            </span>
          </h1>

          <p
            data-reveal
            className="mt-6 max-w-[580px] font-sans text-lg font-light leading-relaxed text-[#43394c] sm:text-xl"
          >
            Craft publication-grade graphics from CSV sheets or AI prompts — balanced on warm drafting paper, animated with spring physics, and ready for broadsheet export.
          </p>

          <div data-reveal className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <EngineeredButton size="lg" onClick={() => onNavigate('studio')}>
              Open Aestatics Studio
              <ArrowRight className="h-4 w-4" />
            </EngineeredButton>

            <button
              type="button"
              onClick={() => onNavigate('whitepaper')}
              className="inline-flex h-[50px] cursor-pointer items-center justify-center gap-2 rounded-[1px] border border-[#dbd7da] bg-[#fffcfc]/80 px-6 font-sans text-sm font-medium text-[#31263b] transition-colors hover:border-[#afa9b1] hover:bg-[#f2ecef] whitespace-nowrap shrink-0"
            >
              Read White Paper &amp; Blueprint
            </button>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 2. Bespoke 3D Studio Sculptures (Continuous Ruled 4-Column Band)   */}
      {/* ------------------------------------------------------------------ */}
      <section className="mx-auto max-w-[1440px] border-x border-b border-[#dbd7da] bg-[#fcf8f8]">
        <div className="grid grid-cols-1 divide-y divide-[#dbd7da] md:grid-cols-2 md:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {PILLARS.map((pillar, idx) => (
            <motion.article
              key={pillar.title}
              whileHover={{ y: -3 }}
              transition={SPRINGS.detent}
              onClick={() => onNavigate(pillar.view)}
              className="group flex cursor-pointer flex-col justify-between p-7 transition-colors hover:bg-[#fffcfc]"
            >
              <div>
                <div className="relative mb-6 flex aspect-square w-full items-center justify-center overflow-hidden rounded-[6px] border border-[#e9e5e8] bg-[#fffcfc]">
                  <img
                    src={pillar.img}
                    alt={pillar.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <span className="absolute left-2.5 top-2.5 font-mono text-[10px] text-[#6e6674]">
                    0{idx + 1}
                  </span>
                </div>
                <h2 className="font-display-expanded text-lg font-bold tracking-[-0.025em] text-[#14141c]">
                  {pillar.title}
                </h2>
                <p className="mt-2 font-sans text-sm leading-relaxed text-[#43394c]">
                  {pillar.caption}
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-2 font-sans text-xs font-medium text-[#31263b] underline decoration-[#dbd7da] underline-offset-4 group-hover:decoration-[#31263b]">
                {pillar.actionLabel}
                <ChevronCapsule tone="dark" />
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Stepped pastoral mint horizon separator */}
      <HorizonStripes variant="mint" />

      {/* ------------------------------------------------------------------ */}
      {/* 3. Live Polymorphic Canvas Showcase inside Double Frame            */}
      {/* ------------------------------------------------------------------ */}
      <section className="mx-auto max-w-[1440px] border-x border-b border-[#dbd7da] bg-[#fefffc] px-6 py-20 sm:px-10">
        <div className="mx-auto grid max-w-[1220px] grid-cols-1 items-center gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="flex flex-col items-start">
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0e4c56]">
              Polymorphic Engine
            </div>
            <h2 className="mt-3 text-balance font-display-expanded text-[clamp(2rem,3.4vw,3.1rem)] font-bold leading-[1.1] tracking-[-0.03em] text-[#14141c]">
              One dataset,{' '}
              <span className="font-editorial-italic font-light text-[#31263b]">
                sixteen editorial voices
              </span>
            </h2>
            <p className="mt-4 max-w-[42ch] font-sans text-base leading-relaxed text-[#43394c]">
              Never rebuild a chart from scratch. Switch formats instantaneously below to watch the same policy dataset morph across our drafting renderers with zero data loss.
            </p>

            {/* Interactive format switcher buttons */}
            <div className="mt-7 flex flex-wrap gap-2">
              {PREVIEW_FORMATS.map((f) => {
                const active = previewFormat === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setPreviewFormat(f.id)}
                    className={`cursor-pointer rounded-[2px] border px-3.5 py-2 font-mono text-xs transition-all whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#31263b] bg-[#31263b] text-[#fffcfc]'
                        : 'border-[#dbd7da] bg-[#fffcfc] text-[#43394c] hover:border-[#31263b]/50'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-8">
              <EngineeredButton
                variant="graphite"
                onClick={() => onOpenDoc(previewDoc)}
              >
                Remix this composition
                <ChevronCapsule tone="light" />
              </EngineeredButton>
            </div>
          </div>

          <div className="double-frame">
            <div className="double-frame-inner flex items-center justify-center p-4 sm:p-6">
              <Artboard doc={previewDoc} />
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* 4. Dark Charcoal Specimen — Complete 16-Format Index               */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative mx-auto max-w-[1440px] overflow-hidden border-x border-b border-[#3a3138] bg-[#14141c] px-6 py-20 text-[#faf7f7] sm:px-10">
        <ShaderCanvas
          shader="lavender-horizon"
          colorA="#ad8eb6"
          colorB="#f5c0c0"
          intensity={0.45}
          isDark
          interactive
        />
        <div className="drafting-grid-dark pointer-events-none absolute inset-0" />

        <div className="relative z-10 mx-auto max-w-[1220px]">
          <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#f5c0c0]">
                Catalogued Specifications
              </div>
              <h2 className="mt-2 font-display-expanded text-[clamp(1.9rem,3vw,2.75rem)] font-bold tracking-[-0.03em] text-white">
                All 16 Visualization Engines
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('marketplace')}
              className="cursor-pointer border border-[#6a565b] px-4 py-2 font-mono text-xs text-[#f5c0c0] transition-colors hover:bg-[#2b252c] whitespace-nowrap shrink-0"
            >
              Browse Template Marketplace →
            </button>
          </div>

          <div className="grid grid-cols-1 gap-px bg-[#3a3138] sm:grid-cols-2 lg:grid-cols-4">
            {FORMAT_REGISTRY.map((spec) => {
              const matched = MARKETPLACE_TEMPLATES.find((t) => t.doc.format === spec.id);
              return (
                <button
                  key={spec.id}
                  type="button"
                  onClick={() =>
                    onOpenDoc(
                      matched
                        ? matched.doc
                        : { ...DEFAULT_DOC, format: spec.id }
                    )
                  }
                  className="group flex cursor-pointer flex-col justify-between bg-[#14141c] p-5 text-left transition-colors hover:bg-[#1e1b26]"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[10px] text-[#ad8eb6]">
                      <span>{spec.index}</span>
                      <span>{spec.family}</span>
                    </div>
                    <h3 className="mt-2.5 font-display-expanded text-[15px] font-semibold text-white group-hover:text-[#f5c0c0]">
                      {spec.name}
                    </h3>
                    <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#cbb2b6]">
                      {spec.description}
                    </p>
                  </div>
                  <div className="mt-4 font-mono text-[10px] text-[#99797d] group-hover:text-[#f5c0c0]">
                    Open format →
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] border-x border-[#dbd7da] bg-[#fffcfc] px-6 py-8 sm:px-10">
        <FadingRules />
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* 5. Closing Pastoral Pixel Horizon Landscape                        */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative mx-auto max-w-[1440px] overflow-hidden border-x border-b border-[#dbd7da]">
        <HorizonStripes variant="mint" />
        <div className="relative h-[440px] w-full overflow-hidden">
          <img
            src="/src/assets/images/horizon_pastoral_landscape_1798158004271.jpg"
            alt="Sunlit pastoral pixel-art park horizon leading toward a distant skyline"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

          {/* Lower-left glass promise panel echoing pastoral design language */}
          <div className="absolute bottom-6 left-6 right-6 max-w-[500px] rounded-[16px] border border-white/25 bg-black/25 p-7 text-white backdrop-blur-md sm:bottom-10 sm:left-10">
            <div className="font-pixel-accent text-xl tracking-wide text-[#e7f5f3]">
              Aestatics Edition 1.0
            </div>
            <h2 className="mt-1.5 font-editorial-italic text-3xl leading-tight sm:text-4xl">
              Data tools should feel like places worth visiting.
            </h2>
            <p className="mt-3 font-sans text-sm leading-relaxed text-white/90">
              Start from a blank CSV, prompt the AI drafting desk, or remix a curated broadsheet template straight into print-ready exports.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <EngineeredButton variant="graphite" onClick={() => onNavigate('studio')}>
                Launch Studio
                <ChevronCapsule tone="light" />
              </EngineeredButton>
              <button
                type="button"
                onClick={() => onNavigate('whitepaper')}
                className="cursor-pointer font-sans text-sm font-medium text-white underline decoration-white/60 underline-offset-4 hover:decoration-white"
              >
                Inspect Architecture
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
