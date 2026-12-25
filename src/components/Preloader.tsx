import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EASINGS, prefersReducedMotion } from '../lib/motion';
import { HorizonStripes, PixelSpecimen } from './DraftingChrome';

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
    const duration = 980;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(step);
      } else {
        window.setTimeout(() => {
          setVisible(false);
          onComplete();
        }, 180);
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
          exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.42, ease: EASINGS.editorial }}
          onClick={() => {
            setVisible(false);
            onComplete();
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#fefffc] text-[#2c2c2c]"
        >
          <div className="relative flex flex-col items-center gap-5 px-6 text-center">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: EASINGS.editorial }}
            >
              <PixelSpecimen className="w-[74px]" />
            </motion.div>

            <div>
              <div className="font-pixel-identity text-[36px] text-[#2c2c2c]">
                Aestatics
              </div>
              <p className="mt-1 font-ui text-[13px] text-[#646464]">
                Preparing sixteen infographic formats
              </p>
            </div>

            <div className="flex w-48 flex-col items-center gap-2">
              <div className="h-[4px] w-full overflow-hidden rounded-full bg-[#eef1ed]">
                <div
                  className="h-full rounded-full bg-[#1f1f29] transition-all duration-100 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="font-mono text-[11px] tabular-nums text-[#b4b8b4]">
                {String(progress).padStart(3, '0')}%
              </span>
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0">
            <HorizonStripes variant="mint" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
