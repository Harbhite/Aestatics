import React, { useEffect, useState } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import type { AestaticDoc, AppView, SnapshotItem, TemplateListing } from './types/aestatic';
import { DEFAULT_DOC, MARKETPLACE_TEMPLATES } from './lib/presets';
import { EASINGS } from './lib/motion';
import { Preloader } from './components/Preloader';
import { LandingView } from './components/LandingView';
import { StudioView } from './components/StudioView';
import { MarketplaceView } from './components/MarketplaceView';
import { WhitePaperView } from './components/WhitePaperView';
import { EngineeredButton } from './components/DraftingChrome';

const STORAGE_CUSTOM_TEMPLATES = 'aestatics_custom_templates_v1';
const STORAGE_SNAPSHOTS = 'aestatics_snapshots_v1';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'error' | 'ok';
}

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [view, setView] = useState<AppView>('overview');
  const [doc, setDoc] = useState<AestaticDoc>(DEFAULT_DOC);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [customTemplates, setCustomTemplates] = useState<TemplateListing[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CUSTOM_TEMPLATES);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [snapshots, setSnapshots] = useState<SnapshotItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SNAPSHOTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CUSTOM_TEMPLATES, JSON.stringify(customTemplates));
    } catch {
      // Ignore storage quota errors
    }
  }, [customTemplates]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SNAPSHOTS, JSON.stringify(snapshots));
    } catch {
      // Ignore storage quota errors
    }
  }, [snapshots]);

  const notify = (text: string, tone: 'info' | 'error' | 'ok' = 'info') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  };

  const allTemplates = [...customTemplates, ...MARKETPLACE_TEMPLATES];

  const handleOpenDoc = (next: AestaticDoc) => {
    setDoc(JSON.parse(JSON.stringify(next)) as AestaticDoc);
    setView('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRemix = (tpl: TemplateListing) => {
    setDoc(JSON.parse(JSON.stringify(tpl.doc)) as AestaticDoc);
    setCustomTemplates((prev) =>
      prev.map((t) => (t.id === tpl.id ? { ...t, remixes: t.remixes + 1 } : t))
    );
    setView('studio');
    notify(`Remixed "${tpl.name}" into Studio.`, 'ok');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePublish = (listing: Omit<TemplateListing, 'id' | 'remixes' | 'isCustom'>) => {
    const next: TemplateListing = {
      ...listing,
      id: `custom-${Date.now()}`,
      remixes: 1,
      isCustom: true,
    };
    setCustomTemplates((prev) => [next, ...prev]);
    notify(`Published "${next.name}" to the Marketplace.`, 'ok');
  };

  const handleSaveSnapshot = (name: string) => {
    const snap: SnapshotItem = {
      id: `snap-${Date.now()}`,
      name,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      format: doc.format,
      doc: JSON.parse(JSON.stringify(doc)) as AestaticDoc,
    };
    setSnapshots((prev) => [snap, ...prev].slice(0, 20));
  };

  const handleRestoreSnapshot = (snap: SnapshotItem) => {
    setDoc(JSON.parse(JSON.stringify(snap.doc)) as AestaticDoc);
    notify(`Restored snapshot "${snap.name}".`, 'ok');
  };

  const handleDeleteSnapshot = (id: string) => {
    setSnapshots((prev) => prev.filter((s) => s.id !== id));
  };

  const navItems: { id: AppView; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'studio', label: 'Studio' },
    { id: 'marketplace', label: 'Marketplace' },
    { id: 'whitepaper', label: 'White Paper' },
  ];

  return (
    <MotionConfig reducedMotion="user">
      {!preloaderDone && <Preloader onComplete={() => setPreloaderDone(true)} />}

      <div className="flex min-h-screen flex-col bg-[#fffcfc] text-[#31263b]">
        {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
        <header className="sticky top-0 z-30 border-b border-[#dbd7da] bg-[#fffcfc]/92 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 sm:px-10">
            {/* Zone 1: Single text element wordmark */}
            <button
              type="button"
              onClick={() => {
                setView('overview');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="cursor-pointer font-display-expanded text-xl font-bold tracking-[-0.04em] text-[#14141c] whitespace-nowrap shrink-0"
            >
              Aestatics
            </button>

            {/* Zone 2: 4 clean single-line navigation links */}
            <nav className="hidden items-center gap-7 md:flex">
              {navItems.map((item) => {
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setView(item.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`relative cursor-pointer py-1 font-sans text-sm transition-colors whitespace-nowrap shrink-0 ${
                      active ? 'font-semibold text-[#14141c]' : 'font-normal text-[#43394c] hover:text-[#14141c]'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <motion.span
                        layoutId="header-nav-underline"
                        className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#31263b]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: 1 primary action */}
            <div className="flex items-center gap-3 shrink-0">
              <EngineeredButton
                size="sm"
                onClick={() => {
                  setView('studio');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Open Studio
              </EngineeredButton>
            </div>
          </div>

          {/* Mobile compact nav strip */}
          <div className="flex items-center justify-around border-t border-[#e9e5e8] px-3 py-1.5 md:hidden">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setView(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`cursor-pointer px-2 py-1 font-mono text-[11px] whitespace-nowrap shrink-0 ${
                  view === item.id ? 'font-semibold text-[#14141c] underline underline-offset-4' : 'text-[#6e6674]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        {/* Main animated route switch */}
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EASINGS.editorial }}
            >
              {view === 'overview' && (
                <LandingView onNavigate={setView} onOpenDoc={handleOpenDoc} />
              )}
              {view === 'studio' && (
                <StudioView
                  doc={doc}
                  onChangeDoc={setDoc}
                  snapshots={snapshots}
                  onSaveSnapshot={handleSaveSnapshot}
                  onRestoreSnapshot={handleRestoreSnapshot}
                  onDeleteSnapshot={handleDeleteSnapshot}
                  onGoToMarketplace={() => setView('marketplace')}
                  onNotify={notify}
                />
              )}
              {view === 'marketplace' && (
                <MarketplaceView
                  templates={allTemplates}
                  currentDoc={doc}
                  onRemix={handleRemix}
                  onPublish={handlePublish}
                />
              )}
              {view === 'whitepaper' && (
                <WhitePaperView onNavigate={setView} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Ruled Human Footer */}
        <footer className="border-t border-[#dbd7da] bg-[#fffcfc]">
          <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 border-x border-[#dbd7da] px-6 py-8 sm:flex-row sm:items-center sm:px-10">
            <div className="flex items-baseline gap-3">
              <span className="font-display-expanded text-base font-bold tracking-[-0.03em] text-[#14141c]">
                Aestatics
              </span>
              <span className="font-editorial-italic text-sm text-[#6e6674]">
                Crafted for clear data stories.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-5 font-mono text-[11px] text-[#43394c]">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setView(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="cursor-pointer hover:text-[#14141c] hover:underline whitespace-nowrap shrink-0"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </footer>

        {/* Subtle toast notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              className={`fixed bottom-5 right-5 z-50 max-w-sm border px-4 py-2.5 font-mono text-xs shadow-lg ${
                toast.tone === 'error'
                  ? 'border-[#912618] bg-[#fff5f3] text-[#912618]'
                  : toast.tone === 'ok'
                  ? 'border-[#0e4c56] bg-[#14141c] text-[#e7f5f3]'
                  : 'border-[#31263b] bg-[#fffcfc] text-[#14141c]'
              }`}
            >
              {toast.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
