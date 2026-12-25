import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { AestaticDoc, AppView, FormatId } from '../types/aestatic';
import { DEFAULT_DOC, MARKETPLACE_TEMPLATES } from '../lib/presets';
import { FORMAT_BY_ID } from '../lib/themes';
import { EASINGS, SPRINGS } from '../lib/motion';
import { Artboard } from './Artboard';
import {
  BlueSkyArt,
  HorizonStripes,
  PastoralButton,
  PastoralTextAction,
  PixelSpecimen,
} from './DraftingChrome';

interface LandingViewProps {
  onNavigate: (view: AppView) => void;
  onOpenDoc: (doc: AestaticDoc) => void;
}

const SHOWCASE_FORMATS: { id: FormatId; label: string; tplIndex: number }[] = [
  { id: 'curved-arc', label: 'Curved Arcs', tplIndex: 0 },
  { id: 'guilloche-rank', label: 'Guilloché Ledger', tplIndex: 1 },
  { id: 'waffle-100', label: 'Waffle 100', tplIndex: 3 },
  { id: 'waves-area', label: 'Disruption Wave', tplIndex: 4 },
  { id: 'drafting-triptych', label: 'Drafting Triptych', tplIndex: 6 },
  { id: 'arch-treemap', label: 'Arch Treemap', tplIndex: 7 },
  { id: 'radial-polar', label: 'Polar Rings', tplIndex: 11 },
];

const PROGRESSION_STEPS = [
  {
    num: '01',
    title: 'Raw Data',
    caption: 'Paste notes, upload CSV sheets, or type a single brief.',
    aspect: '1:1' as const,
    showGrid: true,
    showAnnotations: false,
  },
  {
    num: '02',
    title: 'Editorial Structure',
    caption: 'Swap across 16 publication formats with zero data loss.',
    aspect: '4:5' as const,
    showGrid: true,
    showAnnotations: true,
  },
  {
    num: '03',
    title: 'Published Visual',
    caption: 'Harmonize paper stock, GLSL grain, and export crisp PNG, JPG, or PDF.',
    aspect: '4:5' as const,
    showGrid: false,
    showAnnotations: true,
  },
];

const STORY_WINDOWS = [
  {
    image: '/src/assets/images/icon_3d_prism_chart_1798158002637.jpg',
    title: 'Sixteen Formats, One Schema',
    caption: 'From guilloché rankings to architectural treemaps, every shape reads the same clean dataset.',
    cta: 'Open the Studio',
    view: 'studio' as AppView,
  },
  {
    image: '/src/assets/images/icon_3d_marketplace_folio_1798158003239.jpg',
    title: 'Curated Template Marketplace',
    caption: 'Clone community-crafted visual systems or publish your own custom artboard configurations.',
    cta: 'Browse Marketplace',
    view: 'marketplace' as AppView,
  },
  {
    image: '/src/assets/images/icon_3d_export_press_1798158003677.jpg',
    title: 'Print-Grade Export Engine',
    caption: 'High-DPI raster and PDF exports with live WebGL shader compositing and safe-zone guides.',
    cta: 'Read White Paper',
    view: 'whitepaper' as AppView,
  },
];

export const LandingView: React.FC<LandingViewProps> = ({ onNavigate, onOpenDoc }) => {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const activePreset = SHOWCASE_FORMATS[selectedIdx];
  const stageDoc = useMemo<AestaticDoc>(() => {
    const base = MARKETPLACE_TEMPLATES[activePreset.tplIndex]?.doc || DEFAULT_DOC;
    const step = PROGRESSION_STEPS[activeStep];
    return {
      ...base,
      aspect: base.format === 'drafting-triptych' ? '16:9' : step.aspect,
      settings: {
        ...base.settings,
        showGrid: step.showGrid,
        showAnnotations: step.showAnnotations,
        showCornerMarks: activeStep >= 1,
        showGrain: activeStep >= 2,
      },
    };
  }, [activePreset, activeStep]);

  return (
    <div className="bg-[#fefffc] text-[#2c2c2c]">
      {/* WORLD 1: Full-Bleed Pastoral Opening Landscape */}
      <section className="relative flex min-h-[680px] flex-col justify-between overflow-hidden sm:min-h-[780px]">
        <img
          src="/src/assets/images/horizon_pastoral_landscape_1798158004271.jpg"
          alt="Sunlit pastoral landscape framing the Aestatics editorial studio"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Gentle daylight veil for legible upper identity & lower glass panel */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(15,24,28,0.22)_0%,rgba(15,24,28,0.06)_36%,rgba(15,24,28,0.36)_100%)]"
        />

        {/* Small centered two-line pixel-serif identity in upper sky */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASINGS.editorial }}
          className="relative z-10 pt-24 text-center sm:pt-28"
        >
          <div className="font-pixel-identity text-[27px] leading-[1.12] tracking-[-0.03em] text-white drop-shadow-[0_1px_10px_rgba(0,0,0,0.28)]">
            Aestatics
            <br />
            Studio
          </div>
        </motion.div>

        {/* Lower-left 500px translucent glass promise panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.12, ease: EASINGS.editorial }}
          className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-10 sm:px-8 sm:pb-14"
        >
          <div className="landscape-glass max-w-[500px] p-6 sm:p-8">
            <h1 className="font-pixel-serif text-[34px] text-white sm:text-[42px]">
              Make your numbers look like literature.
            </h1>
            <p className="mt-3 max-w-[44ch] font-ui text-[15px] font-medium leading-[1.45] text-white/90">
              An editorial infographic studio turning raw datasets and AI briefs into sixteen timeless print formats — exported sharp in PNG, JPG, and PDF.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <PastoralTextAction tone="light" onClick={() => onNavigate('studio')}>
                Enter the Studio
              </PastoralTextAction>
              <button
                type="button"
                onClick={() => onNavigate('whitepaper')}
                className="cursor-pointer font-ui text-[14px] font-medium text-white/80 underline decoration-white/40 underline-offset-4 transition-colors hover:text-white whitespace-nowrap shrink-0"
              >
                Read blueprint
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stepped Dusk Horizon Transition */}
      <HorizonStripes variant="dusk" />

      {/* WORLD 2: Botanical Pixel Specimen & Editorial Thesis */}
      <section className="mx-auto max-w-[1160px] px-6 py-24 sm:px-10 sm:py-32">
        <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-[0.85fr_1.15fr] md:gap-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.6, ease: EASINGS.editorial }}
            className="flex justify-center md:justify-end"
          >
            <div className="relative rounded-[24px] border border-[#dee2de] bg-[#f9faf7] p-10 sm:p-12">
              <PixelSpecimen className="w-[200px] sm:w-[240px]" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.65, ease: EASINGS.editorial }}
            className="max-w-[520px]"
          >
            <p className="max-w-[360px] font-ui text-[15px] font-medium leading-[1.5] text-[#444141]">
              Charts should not feel like cold spreadsheet debris. They deserve balanced ink, tactile paper grain, honest proportions, and quiet authority.
            </p>
            <h2 className="mt-6 font-pixel-serif text-[38px] text-[#2c2c2c] sm:text-[48px]">
              Clarity grows when structure and warmth share the same frame.
            </h2>
            <div className="mt-6">
              <PastoralTextAction onClick={() => onNavigate('whitepaper')}>
                Explore the architecture
              </PastoralTextAction>
            </div>
          </motion.div>
        </div>
      </section>

      {/* WORLD 3: Schematic Progression & Live Double-Framed Stage */}
      <section className="relative border-y border-[#dee2de] bg-[#f9faf7]/55 py-20 sm:py-28">
        <div className="mx-auto max-w-[1320px] px-6 sm:px-10">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
            {/* Left thesis + 3-step progression + format switcher */}
            <div className="space-y-8">
              <div>
                <h2 className="font-pixel-serif text-[36px] text-[#2c2c2c] sm:text-[44px]">
                  One dataset. Sixteen editorial voices.
                </h2>
                <p className="mt-3 max-w-[44ch] font-ui text-[15px] font-medium leading-[1.48] text-[#444141]">
                  Step through the Aestatics pipeline and switch chart grammars instantaneously — your rows, labels, and citations stay intact.
                </p>
              </div>

              {/* 3-step progression controls */}
              <div className="space-y-2 border-t border-[#dee2de] pt-5">
                {PROGRESSION_STEPS.map((step, idx) => {
                  const active = activeStep === idx;
                  return (
                    <button
                      key={step.num}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className={`flex w-full cursor-pointer items-start gap-4 rounded-[12px] border px-4 py-3.5 text-left transition-all ${
                        active
                          ? 'border-[#2c2c2c] bg-[#fefffc] shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                          : 'border-transparent hover:border-[#dee2de] hover:bg-[#fefffc]/70'
                      }`}
                    >
                      <span className={`font-mono text-[12px] font-medium tabular-nums ${active ? 'text-[#0081c0]' : 'text-[#646464]'}`}>
                        {step.num}
                      </span>
                      <span>
                        <span className="block font-ui text-[15px] font-semibold text-[#2c2c2c]">
                          {step.title}
                        </span>
                        <span className="mt-0.5 block font-ui text-[13px] font-normal leading-snug text-[#646464]">
                          {step.caption}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Format switcher chips */}
              <div>
                <div className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#646464]">
                  Switch live format
                </div>
                <div className="flex flex-wrap gap-2">
                  {SHOWCASE_FORMATS.map((f, idx) => {
                    const active = selectedIdx === idx;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setSelectedIdx(idx)}
                        className={`cursor-pointer rounded-[8px] border px-3 py-1.5 font-ui text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-[#282834] bg-[#1f1f29] text-white'
                            : 'border-[#dee2de] bg-[#fefffc] text-[#444141] hover:border-[#b4b8b4]'
                        }`}
                      >
                        {f.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-1">
                <PastoralButton onClick={() => onOpenDoc(stageDoc)}>
                  Remix {FORMAT_BY_ID[stageDoc.format].shortName} in Studio
                </PastoralButton>
              </div>
            </div>

            {/* Right: Double demonstration frame with live Artboard */}
            <motion.div
              layout
              transition={SPRINGS.sheet}
              className="double-frame relative overflow-hidden"
            >
              {/* Faint sage-gray schematic drafting accent */}
              <svg
                aria-hidden="true"
                viewBox="0 0 600 40"
                className="pointer-events-none mb-2 h-6 w-full text-[#b4b8b4]"
                fill="none"
              >
                <line x1="0" y1="20" x2="600" y2="20" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
                <circle cx="16" cy="20" r="3" stroke="currentColor" />
                <circle cx="584" cy="20" r="3" stroke="currentColor" />
              </svg>
              <div className="double-frame-inner overflow-hidden p-4 sm:p-6">
                <Artboard doc={stageDoc} zoom={stageDoc.aspect === '16:9' ? 0.92 : 0.88} />
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#eef1ed] pt-3 font-mono text-[11px] text-[#646464]">
                  <span>{FORMAT_BY_ID[stageDoc.format].name}</span>
                  <span>Step {PROGRESSION_STEPS[activeStep].num} · {PROGRESSION_STEPS[activeStep].title}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* WORLD 4: Broad #0081c0 Blue Sky Product Invitation Panel */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 sm:py-24">
        <div className="sky-invitation-panel relative min-h-[380px] p-8 sm:min-h-[430px] sm:p-14">
          <BlueSkyArt />
          {/* Left-edge protective gradient for razor-sharp contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,113,172,0.88)_0%,rgba(0,129,192,0.55)_46%,rgba(0,129,192,0.05)_78%)]"
          />

          <div className="relative z-10 flex max-w-[500px] flex-col items-start justify-between">
            <h2 className="font-pixel-serif text-[42px] text-white sm:text-[54px]">
              Turn a plain sentence into a finished broadsheet.
            </h2>
            <p className="mt-4 max-w-[40ch] font-ui text-[15px] font-medium leading-[1.48] text-white/92">
              Describe your story or paste a messy table. The studio picks the ideal format, audits visual contrast, and runs an editor&apos;s red-pen review right inside the canvas.
            </p>
            <div className="mt-8">
              <PastoralButton variant="sky-glass" onClick={() => onNavigate('studio')}>
                Launch AI Desk
              </PastoralButton>
            </div>
          </div>
        </div>
      </section>

      {/* WORLD 5: Three Editorial Story Windows with 3D Sculptures */}
      <section className="mx-auto max-w-[1320px] px-6 pb-20 pt-4 sm:px-10 sm:pb-24">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="font-pixel-serif text-[36px] text-[#2c2c2c] sm:text-[46px]">
            Crafted tools for calm publishing.
          </h2>
          <PastoralTextAction onClick={() => onNavigate('marketplace')}>
            See all templates
          </PastoralTextAction>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {STORY_WINDOWS.map((card) => (
            <motion.button
              key={card.title}
              type="button"
              whileHover={{ y: -4 }}
              transition={SPRINGS.detent}
              onClick={() => onNavigate(card.view)}
              className="group relative flex h-[390px] cursor-pointer flex-col justify-end overflow-hidden rounded-[16px] border border-[#dee2de] bg-[#f9faf7] text-left"
            >
              <img
                src={card.image}
                alt={card.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="relative z-10 m-3 rounded-[12px] border border-white/70 bg-white/85 p-5 backdrop-blur-md">
                <h3 className="font-pixel-serif text-[25px] text-[#2c2c2c]">
                  {card.title}
                </h3>
                <p className="mt-1.5 font-ui text-[13.5px] font-medium leading-[1.42] text-[#444141]">
                  {card.caption}
                </p>
                <span className="mt-3 inline-flex items-center gap-1.5 font-ui text-[13px] font-semibold text-[#171717] underline decoration-[#b4b8b4] underline-offset-4">
                  {card.cta}
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* WORLD 6: Quiet Closing Invitation Band */}
      <section className="border-t border-[#dee2de] bg-[#fefffc] px-6 py-24 text-center sm:py-28">
        <div className="mx-auto max-w-[640px]">
          <h2 className="font-pixel-serif text-[40px] text-[#2c2c2c] sm:text-[52px]">
            Ready to publish your next graphic?
          </h2>
          <p className="mx-auto mt-4 max-w-[46ch] font-ui text-[15px] font-medium leading-[1.48] text-[#444141]">
            Start from a curated template, import your own CSV, or draft directly with the AI desk. Everything exports crisp and local.
          </p>
          <div className="mt-7 flex items-center justify-center gap-5">
            <PastoralButton onClick={() => onNavigate('studio')}>
              Open Studio
            </PastoralButton>
            <PastoralTextAction onClick={() => onNavigate('marketplace')}>
              Browse Templates
            </PastoralTextAction>
          </div>
        </div>
      </section>
    </div>
  );
};
