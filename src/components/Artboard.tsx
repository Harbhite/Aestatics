import React from 'react';
import type { AestaticDoc } from '../types/aestatic';
import { ASPECTS, THEMES } from '../lib/themes';
import { ShaderCanvas } from './ShaderCanvas';
import { CornerMarks } from './DraftingChrome';
import { InfographicRenderer } from './charts/InfographicRenderer';

interface ArtboardProps {
  doc: AestaticDoc;
  artboardRef?: React.RefObject<HTMLDivElement | null>;
  compact?: boolean;
  scaleClass?: string;
}

export const Artboard: React.FC<ArtboardProps> = ({
  doc,
  artboardRef,
  compact = false,
}) => {
  const theme = THEMES[doc.theme] || THEMES.paper;
  const aspectSpec = ASPECTS[doc.aspect] || ASPECTS['4:5'];

  const isWide = doc.aspect === '16:9';
  const titleSize = compact
    ? 'text-lg leading-[1.12]'
    : isWide
    ? 'text-[26px] leading-[1.08]'
    : 'text-[30px] leading-[1.08]';

  return (
    <div
      ref={artboardRef}
      className="relative flex flex-col justify-between overflow-hidden border select-none"
      style={{
        width: '100%',
        maxWidth: compact ? '100%' : `${aspectSpec.previewWidth}px`,
        aspectRatio: `${aspectSpec.exportWidth} / ${aspectSpec.exportHeight}`,
        backgroundColor: theme.canvas,
        color: theme.ink,
        borderColor: theme.rule,
        boxShadow: compact
          ? 'none'
          : '0 22px 60px rgba(49, 38, 59, 0.08), 0 4px 16px rgba(49, 38, 59, 0.05)',
        padding: compact ? '18px' : isWide ? '26px 32px' : '30px 30px 24px',
        fontSize: `${doc.settings.fontScale * 100}%`,
      }}
    >
      {/* 1. Optional live WebGL GLSL shader backdrop */}
      {doc.shader !== 'none' && !compact && (
        <ShaderCanvas
          shader={doc.shader}
          colorA={theme.shaderTintA}
          colorB={theme.shaderTintB}
          intensity={doc.settings.shaderIntensity}
          isDark={theme.isDark}
          interactive={false}
        />
      )}

      {/* 2. Optional drafting grid */}
      {doc.settings.showGrid && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(to right, ${theme.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${theme.gridColor} 1px, transparent 1px)`,
            backgroundSize: compact ? '32px 32px' : '48px 48px',
            maskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,0.45) 35%, rgba(0,0,0,0.95) 100%)',
          }}
        />
      )}

      {/* 3. Subtle SVG paper grain */}
      {doc.settings.showGrain && (
        <div
          className="paper-grain pointer-events-none absolute inset-0"
          style={{ opacity: doc.settings.grainOpacity }}
        />
      )}

      {/* 4. Corner registration marks */}
      {doc.settings.showCornerMarks && (
        <CornerMarks
          color={theme.isDark ? 'rgba(245, 192, 192, 0.35)' : 'rgba(49, 38, 59, 0.35)'}
          size={compact ? 8 : 12}
          offset={compact ? 6 : 10}
        />
      )}

      {/* 5. Safe-zone margin overlay (excluded automatically from export!) */}
      {doc.settings.showSafeZones && (
        <div
          data-export-exclude="true"
          className="pointer-events-none absolute inset-6 z-40 border border-dashed border-[#d95022]/60"
        >
          <span className="absolute -top-4 left-0 bg-[#d95022] px-1.5 py-0.5 font-mono text-[8px] text-white">
            Safe margin · {aspectSpec.ratio}
          </span>
        </div>
      )}

      {/* Header block */}
      <header className="relative z-10 mb-3 shrink-0">
        <div className="mb-1.5 flex items-center justify-between gap-3 font-mono text-[10px] tracking-[0.08em] uppercase" style={{ color: theme.mutedInk }}>
          <span className="truncate">{doc.meta.kicker}</span>
          <span className="shrink-0">{doc.meta.figureNumber || doc.meta.dateLabel}</span>
        </div>

        <h2 className={`font-display-expanded font-bold tracking-[-0.03em] text-balance ${titleSize}`} style={{ color: theme.ink }}>
          {doc.meta.title}{' '}
          {doc.meta.italicAside && (
            <span className="font-editorial-italic font-normal tracking-[-0.015em]" style={{ color: theme.secondaryInk }}>
              {doc.meta.italicAside}
            </span>
          )}
        </h2>

        {!compact && doc.meta.subtitle && (
          <p className="mt-2 max-w-[54ch] font-sans text-[12px] leading-relaxed" style={{ color: theme.secondaryInk }}>
            {doc.meta.subtitle}
          </p>
        )}
      </header>

      {/* Main polymorphic visualization body */}
      <main className="relative z-10 flex min-h-0 flex-1 flex-col justify-center py-2">
        <InfographicRenderer doc={doc} theme={theme} compact={compact} />
      </main>

      {/* Optional editorial annotation note */}
      {!compact && doc.settings.showAnnotations && doc.annotationText && doc.format !== 'waves-area' && (
        <div
          className="relative z-10 mt-2 flex items-center justify-between gap-3 border-t border-dashed pt-2 font-sans text-[10.5px]"
          style={{ borderColor: theme.rule, color: theme.secondaryInk }}
        >
          <span className="italic">Note — {doc.annotationText}</span>
        </div>
      )}

      {/* Footer attribution & provenance */}
      <footer
        className="relative z-10 mt-2 flex items-end justify-between gap-4 border-t pt-2.5 font-mono text-[9px]"
        style={{ borderColor: theme.rule, color: theme.mutedInk }}
      >
        <span className="max-w-[75%] truncate leading-tight">{doc.meta.source}</span>
        <span className="shrink-0 font-display-expanded text-[11px] font-bold tracking-[-0.02em]" style={{ color: theme.ink }}>
          Aestatics
        </span>
      </footer>
    </div>
  );
};
