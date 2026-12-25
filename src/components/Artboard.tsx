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
  zoom?: number;
}

export const Artboard: React.FC<ArtboardProps> = ({
  doc,
  artboardRef,
  compact = false,
  zoom = 1,
}) => {
  const theme = THEMES[doc.theme] || THEMES.paper;
  const aspectSpec = ASPECTS[doc.aspect] || ASPECTS['4:5'];
  const isWide = doc.aspect === '16:9';

  const scaledW = Math.round(aspectSpec.previewWidth * zoom);
  const titleSize = compact
    ? 'text-[17px] leading-[1.15]'
    : isWide
    ? 'text-[24px] leading-[1.1]'
    : 'text-[27px] leading-[1.1]';

  return (
    <div
      ref={artboardRef}
      className="relative mx-auto flex flex-col justify-between overflow-hidden rounded-[12px] border select-none"
      style={{
        width: compact ? '100%' : `${scaledW}px`,
        maxWidth: '100%',
        aspectRatio: `${aspectSpec.exportWidth} / ${aspectSpec.exportHeight}`,
        backgroundColor: theme.canvas,
        color: theme.ink,
        borderColor: theme.rule,
        boxShadow: compact
          ? 'none'
          : '0 1px 2px rgba(0,0,0,0.06), 0 12px 32px rgba(44,44,44,0.08)',
        padding: compact ? '14px' : isWide ? '18px 24px 14px' : '24px 26px 18px',
        fontSize: `${doc.settings.fontScale * 100}%`,
      }}
    >
      {/* Live WebGL GLSL shader backdrop */}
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

      {/* Optional drafting grid */}
      {doc.settings.showGrid && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `linear-gradient(to right, ${theme.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${theme.gridColor} 1px, transparent 1px)`,
            backgroundSize: compact ? '32px 32px' : '48px 48px',
          }}
        />
      )}

      {/* Subtle SVG paper grain */}
      {doc.settings.showGrain && (
        <div
          className="paper-grain pointer-events-none absolute inset-0"
          style={{ opacity: doc.settings.grainOpacity }}
        />
      )}

      {/* Corner registration marks */}
      {doc.settings.showCornerMarks && (
        <CornerMarks
          color={theme.isDark ? 'rgba(245, 192, 192, 0.35)' : 'rgba(44, 44, 44, 0.3)'}
          size={compact ? 8 : 10}
          offset={compact ? 6 : 9}
        />
      )}

      {/* Export-excluded safe-zone guide */}
      {doc.settings.showSafeZones && (
        <div
          data-export-exclude="true"
          className="pointer-events-none absolute inset-5 z-40 rounded-[6px] border border-dashed border-[#0081c0]/70"
        >
          <span className="absolute -top-4 left-0 rounded-[4px] bg-[#0081c0] px-1.5 py-0.5 font-mono text-[8px] text-white">
            Safe margin · {aspectSpec.ratio}
          </span>
        </div>
      )}

      {/* Header block */}
      <header className={`relative z-10 shrink-0 ${isWide ? 'mb-1.5' : 'mb-2.5'}`}>
        <div className="mb-1 flex items-center justify-between gap-3 font-mono text-[9.5px] uppercase tracking-[0.08em]" style={{ color: theme.mutedInk }}>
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
          <p className={`mt-1 max-w-[58ch] font-ui font-normal leading-snug ${isWide ? 'line-clamp-1 text-[10.5px]' : 'line-clamp-2 text-[11.5px]'}`} style={{ color: theme.secondaryInk }}>
            {doc.meta.subtitle}
          </p>
        )}
      </header>

      {/* Main visualization body with strict min-h-0 containment */}
      <main className="relative z-10 flex min-h-0 flex-1 flex-col justify-center overflow-hidden py-1">
        <InfographicRenderer doc={doc} theme={theme} compact={compact} />
      </main>

      {/* Optional editorial note */}
      {!compact && doc.settings.showAnnotations && doc.annotationText && doc.format !== 'waves-area' && (
        <div
          className="relative z-10 mt-1.5 shrink-0 border-t border-dashed pt-1.5 font-ui text-[10px] font-normal"
          style={{ borderColor: theme.rule, color: theme.secondaryInk }}
        >
          <span className="italic truncate block">Note — {doc.annotationText}</span>
        </div>
      )}

      {/* Footer provenance */}
      <footer
        className="relative z-10 mt-1.5 flex shrink-0 items-end justify-between gap-4 border-t pt-2 font-mono text-[8.5px]"
        style={{ borderColor: theme.rule, color: theme.mutedInk }}
      >
        <span className="max-w-[75%] truncate">{doc.meta.source}</span>
        <span className="shrink-0 font-pixel-identity text-[14px] leading-none" style={{ color: theme.ink }}>
          Aestatics
        </span>
      </footer>
    </div>
  );
};
