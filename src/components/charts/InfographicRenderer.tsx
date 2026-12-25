import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { AestaticDoc } from '../../types/aestatic';
import { ThemePalette } from '../../lib/themes';
import { EASINGS } from '../../lib/motion';
import {
  GuillocheRankChart,
  HorizonBarChart,
  CurvedArcChart,
  Waffle100Chart,
  DualSplineKpiChart,
  ComparisonCurveChart,
  WavesAreaChart,
  PictogramGridChart,
} from './EditorialChartsA';
import {
  DivergingBarChart,
  PairedDonutsChart,
  ArchTreemapChart,
  TornHeroChart,
  DraftingTriptychChart,
  CaseDossierChart,
  PortraitIndexChart,
  RadialPolarChart,
} from './EditorialChartsB';

interface InfographicRendererProps {
  doc: AestaticDoc;
  theme: ThemePalette;
  compact?: boolean;
}

export const InfographicRenderer: React.FC<InfographicRendererProps> = ({
  doc,
  theme,
  compact = false,
}) => {
  const renderChart = () => {
    switch (doc.format) {
      case 'guilloche-rank':
        return <GuillocheRankChart doc={doc} theme={theme} compact={compact} />;
      case 'horizon-bar':
        return <HorizonBarChart doc={doc} theme={theme} compact={compact} />;
      case 'curved-arc':
        return <CurvedArcChart doc={doc} theme={theme} compact={compact} />;
      case 'waffle-100':
        return <Waffle100Chart doc={doc} theme={theme} compact={compact} />;
      case 'dual-spline-kpi':
        return <DualSplineKpiChart doc={doc} theme={theme} compact={compact} />;
      case 'comparison-curve':
        return <ComparisonCurveChart doc={doc} theme={theme} compact={compact} />;
      case 'waves-area':
        return <WavesAreaChart doc={doc} theme={theme} compact={compact} />;
      case 'pictogram-grid':
        return <PictogramGridChart doc={doc} theme={theme} compact={compact} />;
      case 'diverging-bar':
        return <DivergingBarChart doc={doc} theme={theme} compact={compact} />;
      case 'paired-donuts':
        return <PairedDonutsChart doc={doc} theme={theme} compact={compact} />;
      case 'arch-treemap':
        return <ArchTreemapChart doc={doc} theme={theme} compact={compact} />;
      case 'torn-hero':
        return <TornHeroChart doc={doc} theme={theme} compact={compact} />;
      case 'drafting-triptych':
        return <DraftingTriptychChart doc={doc} theme={theme} compact={compact} />;
      case 'case-dossier':
        return <CaseDossierChart doc={doc} theme={theme} compact={compact} />;
      case 'portrait-index':
        return <PortraitIndexChart doc={doc} theme={theme} compact={compact} />;
      case 'radial-polar':
        return <RadialPolarChart doc={doc} theme={theme} compact={compact} />;
      default:
        return <CurvedArcChart doc={doc} theme={theme} compact={compact} />;
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${doc.format}-${doc.theme}`}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.28, ease: EASINGS.editorial }}
        className="h-full w-full"
      >
        {renderChart()}
      </motion.div>
    </AnimatePresence>
  );
};
