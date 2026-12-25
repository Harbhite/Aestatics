import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, X, ArrowUpRight } from 'lucide-react';
import type { AestaticDoc, TemplateListing } from '../types/aestatic';
import { FORMAT_BY_ID, THEMES } from '../lib/themes';
import { SPRINGS } from '../lib/motion';
import { Artboard } from './Artboard';
import { PastoralButton } from './DraftingChrome';

interface MarketplaceViewProps {
  templates: TemplateListing[];
  currentDoc: AestaticDoc;
  onRemix: (tpl: TemplateListing) => void;
  onPublish: (listing: Omit<TemplateListing, 'id' | 'remixes' | 'isCustom'>) => void;
}

const CATEGORIES: ('All' | TemplateListing['category'])[] = [
  'All',
  'Editorial Lists',
  'Markets & Macro',
  'Climate & Impact',
  'Growth & Product',
  'Architecture',
  'Research Notes',
];

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  templates,
  currentDoc,
  onRemix,
  onPublish,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | TemplateListing['category']>('All');
  const [showPublish, setShowPublish] = useState(false);

  const [tplName, setTplName] = useState(`${currentDoc.meta.title} Template`);
  const [tplCreator, setTplCreator] = useState('Studio Member');
  const [tplCategory, setTplCategory] = useState<TemplateListing['category']>('Editorial Lists');
  const [tplDesc, setTplDesc] = useState(currentDoc.meta.subtitle);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter((tpl) => {
      const catMatch = category === 'All' || tpl.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.creator.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.tags.some((t) => t.toLowerCase().includes(q)) ||
        FORMAT_BY_ID[tpl.doc.format].name.toLowerCase().includes(q)
      );
    });
  }, [templates, query, category]);

  const handlePublishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim()) return;
    onPublish({
      name: tplName.trim(),
      category: tplCategory,
      creator: tplCreator.trim() || 'Independent Designer',
      description: tplDesc.trim() || 'Custom editorial Aestatic template.',
      tags: [FORMAT_BY_ID[currentDoc.format].shortName, THEMES[currentDoc.theme].name],
      doc: JSON.parse(JSON.stringify(currentDoc)) as AestaticDoc,
    });
    setShowPublish(false);
  };

  return (
    <div className="mx-auto min-h-screen max-w-[1360px] bg-[#fefffc] px-6 pb-20 pt-28 sm:px-10">
      {/* Header row */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#dee2de] pb-8 lg:flex-row lg:items-end">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#646464]">
            Template Marketplace · {templates.length} Systems
          </div>
          <h1 className="mt-2 font-pixel-serif text-[42px] text-[#2c2c2c] sm:text-[54px]">
            Curated designs, ready to remix.
          </h1>
          <p className="mt-2 max-w-[58ch] font-ui text-[15px] font-medium leading-[1.48] text-[#444141]">
            Clone complete visual systems — format geometry, shader atmosphere, paper stock, and typography — directly into the Studio or publish your own craft.
          </p>
        </div>

        <PastoralButton
          onClick={() => {
            setTplName(`${currentDoc.meta.title} Template`);
            setTplDesc(currentDoc.meta.subtitle);
            setShowPublish(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Publish Current Design
        </PastoralButton>
      </div>

      {/* Filter & search controls */}
      <div className="mt-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cursor-pointer rounded-[8px] border px-3 py-1.5 font-ui text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'border-[#282834] bg-[#1f1f29] text-white'
                  : 'border-[#dee2de] bg-[#f9faf7] text-[#444141] hover:border-[#b4b8b4]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#646464]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates or formats..."
            className="h-[38px] w-full rounded-[8px] border border-[#e5e5e5] bg-[#f9faf7] pl-9 pr-3 font-ui text-[14px] font-medium text-[#2c2c2c] outline-none placeholder:text-[#646464] focus:border-[#2c2c2c]"
          />
        </div>
      </div>

      {/* Grid of remixable editorial templates */}
      {filtered.length === 0 ? (
        <div className="mt-16 rounded-[24px] border border-dashed border-[#dee2de] bg-[#f9faf7] py-16 text-center">
          <p className="font-pixel-serif text-[30px] text-[#2c2c2c]">No templates match your search.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
            className="mt-4 cursor-pointer rounded-[8px] border border-[#dee2de] bg-[#fefffc] px-4 py-2 font-ui text-[13px] font-medium text-[#2c2c2c] hover:bg-[#eef1ed]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((tpl) => {
            const theme = THEMES[tpl.doc.theme];
            const format = FORMAT_BY_ID[tpl.doc.format];
            return (
              <motion.article
                key={tpl.id}
                layout
                whileHover={{ y: -3 }}
                transition={SPRINGS.detent}
                className="flex flex-col justify-between overflow-hidden rounded-[20px] border border-[#dee2de] bg-[#f9faf7] p-3"
              >
                {/* Live rendered mini preview inside inner frame */}
                <div className="pointer-events-none relative overflow-hidden rounded-[12px] border border-[#eef1ed] bg-[#fefffc] p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                  <div className="mx-auto max-h-[280px] overflow-hidden">
                    <Artboard doc={{ ...tpl.doc, aspect: '1:1' }} compact />
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between px-2 pb-2 pt-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] text-[#646464]">
                      <span className="truncate">
                        {format.shortName} · {tpl.category}
                      </span>
                      <span className="shrink-0 tabular-nums">{tpl.remixes} remixes</span>
                    </div>

                    <h2 className="mt-2 font-pixel-serif text-[26px] text-[#2c2c2c]">
                      {tpl.name}
                    </h2>
                    <p className="mt-1 font-ui text-[13.5px] font-normal leading-[1.45] text-[#444141]">
                      {tpl.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#dee2de] pt-4">
                    <div className="flex items-center gap-2">
                      <span className="flex -space-x-1">
                        {theme.series.slice(0, 3).map((hex) => (
                          <span
                            key={hex}
                            className="h-3.5 w-3.5 rounded-full border border-white"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </span>
                      <span className="font-mono text-[10.5px] text-[#646464]">
                        {tpl.creator}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemix(tpl)}
                      className="inline-flex h-[32px] cursor-pointer items-center gap-1 rounded-[8px] border border-[#282834] bg-[#1f1f29] px-3 font-ui text-[13px] font-medium text-white transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
                    >
                      Remix
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Publish Custom Template Modal */}
      <AnimatePresence>
        {showPublish && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/45 p-4 backdrop-blur-sm"
            onClick={() => setShowPublish(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={SPRINGS.sheet}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handlePublishSubmit}
              className="w-full max-w-lg rounded-[24px] border border-[#dee2de] bg-[#fefffc] p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#dee2de] pb-4">
                <div>
                  <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#646464]">
                    Creator Publishing
                  </div>
                  <h2 className="mt-1 font-pixel-serif text-[30px] text-[#2c2c2c]">
                    Publish Active Aestatic
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPublish(false)}
                  className="cursor-pointer rounded-[8px] p-1.5 text-[#646464] hover:bg-[#f9faf7] hover:text-[#2c2c2c]"
                  aria-label="Close publish modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="mb-1 block font-mono text-[10.5px] uppercase text-[#646464]">
                    Template Title
                  </label>
                  <input
                    required
                    value={tplName}
                    onChange={(e) => setTplName(e.target.value)}
                    className="h-[38px] w-full rounded-[8px] border border-[#e5e5e5] bg-[#f9faf7] px-3 font-ui text-[14px] text-[#2c2c2c] outline-none focus:border-[#2c2c2c]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-mono text-[10.5px] uppercase text-[#646464]">
                      Category
                    </label>
                    <select
                      value={tplCategory}
                      onChange={(e) => setTplCategory(e.target.value as TemplateListing['category'])}
                      className="h-[38px] w-full rounded-[8px] border border-[#e5e5e5] bg-[#f9faf7] px-2.5 font-ui text-[14px] text-[#2c2c2c] outline-none focus:border-[#2c2c2c]"
                    >
                      {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10.5px] uppercase text-[#646464]">
                      Creator Name
                    </label>
                    <input
                      value={tplCreator}
                      onChange={(e) => setTplCreator(e.target.value)}
                      className="h-[38px] w-full rounded-[8px] border border-[#e5e5e5] bg-[#f9faf7] px-3 font-ui text-[14px] text-[#2c2c2c] outline-none focus:border-[#2c2c2c]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10.5px] uppercase text-[#646464]">
                    Short Description
                  </label>
                  <textarea
                    rows={3}
                    value={tplDesc}
                    onChange={(e) => setTplDesc(e.target.value)}
                    className="w-full rounded-[8px] border border-[#e5e5e5] bg-[#f9faf7] p-3 font-ui text-[14px] text-[#2c2c2c] outline-none focus:border-[#2c2c2c]"
                  />
                </div>

                <div className="font-mono text-[10.5px] text-[#646464]">
                  Saves {FORMAT_BY_ID[currentDoc.format].name} · {THEMES[currentDoc.theme].name} · Shader: {currentDoc.shader}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#dee2de] pt-4">
                <PastoralButton type="button" variant="outline" showChevron={false} onClick={() => setShowPublish(false)}>
                  Cancel
                </PastoralButton>
                <PastoralButton type="submit">
                  Publish Template
                </PastoralButton>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
