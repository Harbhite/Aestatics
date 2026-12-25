import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EASINGS, prefersReducedMotion } from '../lib/motion';

interface PreloaderProps {
  onComplete: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setVisible(false);
      onComplete();
      return;
    }

    let raf = 0;
    const duration = 1150;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Smooth drafting detent ease
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        window.setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 220);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="aestatics-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.45, ease: EASINGS.editorial }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#fffcfc] text-[#14141c]"
          onClick={() => {
            setVisible(false);
            onComplete();
          }}
        >
          {/* Drafting grid backdrop */}
          <div className="drafting-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_15%,transparent_72%)]" />
          <div className="paper-grain pointer-events-none absolute inset-0 opacity-[0.05]" />

          {/* Corner registration marks */}
          <div className="pointer-events-none absolute inset-6 sm:inset-10">
            <span className="absolute left-0 top-0 h-4 w-4 border-l border-t border-[#31263b]/50" />
            <span className="absolute right-0 top-0 h-4 w-4 border-r border-t border-[#31263b]/50" />
            <span className="absolute bottom-0 left-0 h-4 w-4 border-b border-l border-[#31263b]/50" />
            <span className="absolute bottom-0 right-0 h-4 w-4 border-b border-r border-[#31263b]/50" />
          </div>

          <div className="relative z-10 flex flex-col items-center gap-6 px-6 text-center">
            {/* Animated compass drafting emblem */}
            <svg width="88" height="88" viewBox="0 0 88 88" className="overflow-visible">
              <motion.circle
                cx="44"
                cy="44"
                r="38"
                fill="none"
                stroke="#dbd7da"
                strokeWidth="1"
              />
              <motion.circle
                cx="44"
                cy="44"
                r="38"
                fill="none"
                stroke="#31263b"
                strokeWidth="1.25"
                strokeLinecap="round"
                pathLength={1}
                initial={{ pathLength: 0, rotate: -90 }}
                animate={{ pathLength: progress / 100, rotate: -90 }}
                style={{ transformOrigin: '44px 44px' }}
                transition={{ duration: 0.1 }}
              />
              <motion.circle
                cx="44"
                cy="44"
                r="24"
                fill="none"
                stroke="#cda0a5"
                strokeWidth="1"
                strokeDasharray="3 4"
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '44px 44px' }}
              />
              {/* 4 bar prisms drawing upward */}
              <motion.rect x="29" y="46" width="5" height="14" fill="#31263b" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ transformOrigin: '31.5px 60px' }} transition={{ duration: 0.45, delay: 0.12 }} />
              <motion.rect x="37" y="38" width="5" height="22" fill="#0e4c56" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ transformOrigin: '39.5px 60px' }} transition={{ duration: 0.45, delay: 0.22 }} />
              <motion.rect x="45" y="42" width="5" height="18" fill="#cda0a5" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ transformOrigin: '47.5px 60px' }} transition={{ duration: 0.45, delay: 0.32 }} />
              <motion.rect x="53" y="29" width="5" height="31" fill="#a98529" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} style={{ transformOrigin: '55.5px 60px' }} transition={{ duration: 0.5, delay: 0.42 }} />
              <line x1="22" y1="60" x2="66" y2="60" stroke="#31263b" strokeWidth="1" />
            </svg>

            <div className="space-y-1.5">
              <div className="font-display-expanded text-2xl font-bold tracking-[-0.03em] text-[#14141c]">
                Aestatics
              </div>
              <p className="font-editorial-italic text-lg text-[#43394c]">
                Calibrating drafting plates &amp; shader surfaces
              </p>
            </div>

            {/* Minimal hairline meter */}
            <div className="flex w-56 flex-col items-center gap-2">
              <div className="h-[2px] w-full overflow-hidden bg-[#e9e5e8]">
                <div
                  className="h-full bg-[#31263b] transition-all duration-100 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex w-full items-center justify-between font-mono text-[11px] tabular-nums text-[#6e6674]">
                <span>16 formats ready</span>
                <span>{String(progress).padStart(3, '0')}%</span>
              </div>
            </div>
          </div>

          {/* Pastoral stepped mint horizon accent at bottom */}
          <div className="absolute bottom-0 left-0 right-0 flex flex-col gap-[2px]">
            <div className="h-[4px] bg-[#e7f5f3]" />
            <div className="h-[4px] bg-[#d0ebe8]" />
            <div className="h-[4px] bg-[#a0d7d1]" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
