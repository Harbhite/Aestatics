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
import { HorizonStripes, PastoralButton, RisingSunMark } from './components/DraftingChrome';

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
  const [scrolled, setScrolled] = useState(false);

  // Compact footer newsletter state
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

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
    const onScroll = () => setScrolled(window.scrollY > 120);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  const navigate = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const allTemplates = [...customTemplates, ...MARKETPLACE_TEMPLATES];

  const handleOpenDoc = (next: AestaticDoc) => {
    setDoc(JSON.parse(JSON.stringify(next)) as AestaticDoc);
    navigate('studio');
  };

  const handleRemix = (tpl: TemplateListing) => {
    setDoc(JSON.parse(JSON.stringify(tpl.doc)) as AestaticDoc);
    setCustomTemplates((prev) =>
      prev.map((t) => (t.id === tpl.id ? { ...t, remixes: t.remixes + 1 } : t))
    );
    navigate('studio');
    notify(`Remixed "${tpl.name}" into Studio.`, 'ok');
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

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      notify('Enter a valid email address.', 'error');
      return;
    }
    setSubscribed(true);
    setEmail('');
    notify('Subscribed to Aestatics seasonal releases.', 'ok');
  };

  const navItems: { id: AppView; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'studio', label: 'Studio' },
    { id: 'marketplace', label: 'Marketplace' },
    { id: 'whitepaper', label: 'White Paper' },
  ];

  // Switch floating glass island tint over hero sky vs daylight pages
  const overHero = view === 'overview' && !scrolled;

  return (
    <MotionConfig reducedMotion="user">
      {!preloaderDone && <Preloader onComplete={() => setPreloaderDone(true)} />}

      <div className="flex min-h-screen flex-col bg-[#fefffc] text-[#2c2c2c]">
        {/* Floating Navigation Island */}
        <header className="pointer-events-none fixed left-0 right-0 top-4 z-30 flex justify-center px-3 sm:px-6">
          <div
            className={`pointer-events-auto flex h-[54px] w-full max-w-[900px] items-center justify-between gap-4 rounded-[12px] px-3.5 transition-all duration-300 sm:px-4 ${
              overHero
                ? 'floating-island-light text-white'
                : 'floating-island-ivory text-[#2c2c2c]'
            }`}
          >
            {/* Brand Identity */}
            <button
              type="button"
              onClick={() => navigate('overview')}
              className="flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0"
            >
              <RisingSunMark className="h-[18px] w-[18px]" color={overHero ? '#ffffff' : '#2c2c2c'} />
              <span className="font-pixel-identity text-[20px] leading-none">
                Aestatics
              </span>
            </button>

            {/* Primary single-line navigation links */}
            <nav className="hidden items-center gap-5 md:flex">
              {navItems.map((item) => {
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`relative cursor-pointer py-1 font-ui text-[14px] font-medium transition-opacity whitespace-nowrap shrink-0 ${
                      active
                        ? overHero
                          ? 'text-white'
                          : 'text-[#171717]'
                        : overHero
                        ? 'text-white/75 hover:text-white'
                        : 'text-[#646464] hover:text-[#2c2c2c]'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <motion.span
                        layoutId="island-nav-underline"
                        className={`absolute bottom-0 left-0 right-0 h-[1.5px] ${
                          overHero ? 'bg-white' : 'bg-[#2c2c2c]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right CTA */}
            <div className="flex items-center gap-2 shrink-0">
              <PastoralButton
                variant={overHero ? 'sky-glass' : 'graphite'}
                onClick={() => navigate('studio')}
              >
                Open Studio
              </PastoralButton>
            </div>
          </div>
        </header>

        {/* Compact Mobile Sub-Nav Pill below floating island */}
        <nav
          className={`fixed left-1/2 top-[76px] z-20 flex -translate-x-1/2 items-center gap-1 rounded-[10px] border px-1.5 py-1 md:hidden ${
            overHero
              ? 'border-white/25 bg-black/25 text-white backdrop-blur-md'
              : 'border-[#dee2de] bg-[#fefffc]/92 text-[#444141] backdrop-blur-md'
          }`}
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`cursor-pointer rounded-[6px] px-2.5 py-1 font-ui text-[12px] font-medium whitespace-nowrap shrink-0 ${
                view === item.id
                  ? overHero
                    ? 'bg-white/20 text-white'
                    : 'bg-[#1f1f29] text-white'
                  : 'opacity-80'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Main animated route switch */}
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: EASINGS.editorial }}
            >
              {view === 'overview' && (
                <LandingView onNavigate={navigate} onOpenDoc={handleOpenDoc} />
              )}
              {view === 'studio' && (
                <StudioView
                  doc={doc}
                  onChangeDoc={setDoc}
                  snapshots={snapshots}
                  onSaveSnapshot={handleSaveSnapshot}
                  onRestoreSnapshot={handleRestoreSnapshot}
                  onDeleteSnapshot={handleDeleteSnapshot}
                  onGoToMarketplace={() => navigate('marketplace')}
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
              {view === 'whitepaper' && <WhitePaperView onNavigate={navigate} />}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Closing Pastoral Footer (kept compact on Studio so workspace breathes) */}
        {view !== 'studio' && (
          <footer className="bg-[#fefffc]">
            {/* Compact Utility Row + Inline Newsletter */}
            <div className="border-t border-[#dee2de]">
              <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-6 px-6 py-10 sm:flex-row sm:items-center sm:px-10">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
                  <button
                    type="button"
                    onClick={() => navigate('overview')}
                    className="flex cursor-pointer items-center gap-2 text-[#2c2c2c]"
                  >
                    <RisingSunMark className="h-[18px] w-[18px]" color="#2c2c2c" />
                    <span className="font-pixel-identity text-[22px] leading-none">
                      Aestatics
                    </span>
                  </button>
                  <div className="flex flex-wrap items-center gap-4 font-ui text-[13.5px] font-medium text-[#646464]">
                    {navItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigate(item.id)}
                        className="cursor-pointer transition-colors hover:text-[#2c2c2c] whitespace-nowrap shrink-0"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Inline Newsletter Field (222px, 38px, #f9faf7) */}
                {subscribed ? (
                  <div className="font-ui text-[13.5px] font-medium text-[#0081c0]">
                    You&apos;re on the seasonal release notes list.
                  </div>
                ) : (
                  <form onSubmit={handleSubscribe} className="flex items-center gap-2">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email for release notes"
                      aria-label="Email for release notes"
                      className="h-[38px] w-[222px] rounded-[8px] border border-[#e5e5e5] bg-[#f9faf7] px-3 font-ui text-[13.5px] text-[#2c2c2c] outline-none placeholder:text-[#646464] focus:border-[#2c2c2c]"
                    />
                    <PastoralButton type="submit" showChevron={false}>
                      Notify Me
                    </PastoralButton>
                  </form>
                )}
              </div>
            </div>

            {/* Stepped Mint Horizon Stripes */}
            <HorizonStripes variant="mint" />

            {/* Deep 500px Closing Pastoral Landscape Reveal */}
            <div className="relative flex h-[420px] flex-col justify-end overflow-hidden sm:h-[500px]">
              <img
                src="/src/assets/images/horizon_pastoral_landscape_1798158004271.jpg"
                alt="Pastoral horizon closing the Aestatics studio page"
                className="absolute inset-0 h-full w-full object-cover object-bottom"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(254,255,252,0.12)_0%,rgba(20,28,28,0.18)_62%,rgba(20,28,28,0.58)_100%)]"
              />
              <div className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-col items-start justify-between gap-3 px-6 pb-8 text-white sm:flex-row sm:items-end sm:px-10">
                <div className="font-pixel-serif text-[32px] leading-tight text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.3)] sm:text-[42px]">
                  Aestatics Editorial Studio
                </div>
                <div className="font-mono text-[11px] text-white/85">
                  16 formats · PNG / JPG / PDF · Local-first canvas
                </div>
              </div>
            </div>
          </footer>
        )}

        {/* Toast notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2 }}
              className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-[10px] border px-4 py-2.5 font-mono text-[11.5px] shadow-lg ${
                toast.tone === 'error'
                  ? 'border-[#912618] bg-[#fff5f3] text-[#912618]'
                  : toast.tone === 'ok'
                  ? 'border-[#282834] bg-[#1f1f29] text-[#e7f5f3]'
                  : 'border-[#dee2de] bg-[#fefffc] text-[#2c2c2c]'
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
