import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, X, ArrowUpRight } from 'lucide-react';
import type { AestaticDoc, TemplateListing } from '../types/aestatic';
import { FORMAT_BY_ID, THEMES } from '../lib/themes';
import { SPRINGS } from '../lib/motion';
import { Artboard } from './Artboard';
import { EngineeredButton } from './DraftingChrome';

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
    <div className="mx-auto min-h-[calc(100vh-64px)] max-w-[1440px] border-x border-[#dbd7da] bg-[#fffcfc] px-6 py-12 sm:px-10">
      {/* Header row */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#dbd7da] pb-8 lg:flex-row lg:items-end">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#a98529]">
            Template Marketplace · {templates.length} Systems
          </div>
          <h1 className="mt-2 font-display-expanded text-[clamp(2rem,3.6vw,3.1rem)] font-bold tracking-[-0.03em] text-[#14141c]">
            Curated designs,{' '}
            <span className="font-editorial-italic font-light text-[#31263b]">
              ready to remix
            </span>
          </h1>
          <p className="mt-2 max-w-[60ch] font-sans text-sm leading-relaxed text-[#43394c]">
            Clone complete visual systems — format geometry, shader atmosphere, paper stock, and editorial typography — directly into the Studio or publish your own craft.
          </p>
        </div>

        <EngineeredButton onClick={() => setShowPublish(true)}>
          <Plus className="h-4 w-4" />
          Publish Current Design
        </EngineeredButton>
      </div>

      {/* Filter & search controls */}
      <div className="mt-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cursor-pointer rounded-[2px] border px-3 py-1.5 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'border-[#31263b] bg-[#31263b] text-[#fffcfc]'
                  : 'border-[#dbd7da] bg-[#fcf8f8] text-[#43394c] hover:border-[#31263b]/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e6674]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates or formats..."
            className="h-10 w-full rounded-[2px] border border-[#dbd7da] bg-[#fffcfc] pl-9 pr-3 font-sans text-sm text-[#14141c] outline-none placeholder:text-[#89828d] focus:border-[#31263b]"
          />
        </div>
      </div>

      {/* Grid of remixable editorial templates */}
      {filtered.length === 0 ? (
        <div className="mt-16 border border-dashed border-[#dbd7da] py-16 text-center">
          <p className="font-editorial-italic text-2xl text-[#31263b]">No templates match your search.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
            className="mt-4 cursor-pointer border border-[#dbd7da] px-4 py-2 font-mono text-xs text-[#31263b] hover:bg-[#f2ecef]"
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
                className="flex flex-col justify-between overflow-hidden rounded-[6px] border border-[#dbd7da] bg-[#fcf8f8]"
              >
                {/* Live rendered mini preview */}
                <div className="relative overflow-hidden border-b border-[#e9e5e8] bg-[#f4f1ee] p-4">
                  <div className="pointer-events-none mx-auto max-h-[300px] overflow-hidden">
                    <Artboard doc={{ ...tpl.doc, aspect: '1:1' }} compact />
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#6e6674]">
                      <span className="truncate">
                        {format.shortName} · {tpl.category}
                      </span>
                      <span className="shrink-0 tabular-nums">{tpl.remixes} remixes</span>
                    </div>

                    <h2 className="mt-2 font-display-expanded text-lg font-bold tracking-[-0.02em] text-[#14141c]">
                      {tpl.name}
                    </h2>
                    <p className="mt-1.5 font-sans text-xs leading-relaxed text-[#43394c]">
                      {tpl.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#e9e5e8] pt-4">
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
                      <span className="font-mono text-[10px] text-[#6e6674]">
                        {tpl.creator}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemix(tpl)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[2px] border border-[#31263b] bg-[#31263b] px-3 py-1.5 font-mono text-[11px] font-medium text-[#fffcfc] transition-colors hover:bg-[#1e1724] whitespace-nowrap shrink-0"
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#14141c]/55 p-4 backdrop-blur-sm"
            onClick={() => setShowPublish(false)}
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={SPRINGS.sheet}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handlePublishSubmit}
              className="w-full max-w-lg border border-[#31263b] bg-[#fffcfc] p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-[#dbd7da] pb-4">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#a98529]">
                    Creator Publishing
                  </div>
                  <h2 className="mt-1 font-display-expanded text-xl font-bold text-[#14141c]">
                    Publish Active Aestatic
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPublish(false)}
                  className="cursor-pointer p-1 text-[#6e6674] hover:text-[#14141c]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-[#43394c]">
                    Template Title
                  </label>
                  <input
                    required
                    value={tplName}
                    onChange={(e) => setTplName(e.target.value)}
                    className="h-10 w-full border border-[#dbd7da] bg-[#fcf8f8] px-3 font-sans text-sm outline-none focus:border-[#31263b]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block font-mono text-[10px] uppercase text-[#43394c]">
                      Category
                    </label>
                    <select
                      value={tplCategory}
                      onChange={(e) => setTplCategory(e.target.value as TemplateListing['category'])}
                      className="h-10 w-full border border-[#dbd7da] bg-[#fcf8f8] px-2.5 font-sans text-sm outline-none focus:border-[#31263b]"
                    >
                      {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10px] uppercase text-[#43394c]">
                      Creator Name
                    </label>
                    <input
                      value={tplCreator}
                      onChange={(e) => setTplCreator(e.target.value)}
                      className="h-10 w-full border border-[#dbd7da] bg-[#fcf8f8] px-3 font-sans text-sm outline-none focus:border-[#31263b]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase text-[#43394c]">
                    Short Description
                  </label>
                  <textarea
                    rows={3}
                    value={tplDesc}
                    onChange={(e) => setTplDesc(e.target.value)}
                    className="w-full border border-[#dbd7da] bg-[#fcf8f8] p-3 font-sans text-sm outline-none focus:border-[#31263b]"
                  />
                </div>

                <div className="font-mono text-[10px] text-[#6e6674]">
                  Saves {FORMAT_BY_ID[currentDoc.format].name} · {THEMES[currentDoc.theme].name} · Shader: {currentDoc.shader}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#dbd7da] pt-4">
                <button
                  type="button"
                  onClick={() => setShowPublish(false)}
                  className="cursor-pointer border border-[#dbd7da] px-4 py-2 font-mono text-xs text-[#43394c] hover:bg-[#f2ecef]"
                >
                  Cancel
                </button>
                <EngineeredButton type="submit" size="sm">
                  Publish to Marketplace
                </EngineeredButton>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
