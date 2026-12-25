import React from 'react';
import { ChevronRight } from 'lucide-react';

/* Tiny rising-sun emblem for floating nav & footer */
export const RisingSunMark: React.FC<{ className?: string; color?: string }> = ({
  className = 'h-4 w-4',
  color = 'currentColor',
}) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path d="M3 16h18" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <path d="M7 16a5 5 0 0 1 10 0" fill={color} />
    <path d="M12 4v3M5.6 7.6l2.1 2.1M18.4 7.6l-2.1 2.1M3 12h2M19 12h2" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/* Signature 12×16px upright chevron capsule */
export const ChevronCapsule: React.FC<{ variant?: 'on-dark' | 'on-light' | 'on-sky' }> = ({
  variant = 'on-dark',
}) => {
  const styles =
    variant === 'on-sky'
      ? 'border-white/35 bg-white/20 text-white'
      : variant === 'on-light'
      ? 'border-[#2c2c2c]/25 bg-[#2c2c2c]/5 text-[#2c2c2c]'
      : 'border-white/25 bg-gradient-to-t from-white/15 to-white/5 text-white';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-[16px] w-[12px] shrink-0 items-center justify-center rounded-[50.5px] border shadow-[0_1px_1px_rgba(0,0,0,0.04)] ${styles}`}
    >
      <ChevronRight className="h-[10px] w-[10px] stroke-[2.5]" />
    </span>
  );
};

/* Primary 36px hardware-feel graphite button or sky-glass button */
interface PastoralButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'graphite' | 'sky-glass' | 'outline';
  showChevron?: boolean;
  children: React.ReactNode;
}

export const PastoralButton: React.FC<PastoralButtonProps> = ({
  variant = 'graphite',
  showChevron = true,
  className = '',
  children,
  ...props
}) => {
  const cls =
    variant === 'sky-glass'
      ? 'border border-[#41a1cf] bg-white/15 text-white backdrop-blur-md hover:bg-white/25 px-4'
      : variant === 'outline'
      ? 'border border-[#dee2de] bg-[#fefffc] text-[#2c2c2c] hover:bg-[#f9faf7] px-4'
      : 'border border-[#282834] bg-[#1f1f29] bg-[linear-gradient(90deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0.12)_100%)] text-white hover:opacity-90 pl-4 pr-3';

  return (
    <button
      className={`inline-flex h-[36px] cursor-pointer items-center justify-center gap-2 rounded-[8px] font-ui text-[14px] font-medium tracking-[-0.01em] transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2c2c2c] whitespace-nowrap shrink-0 ${cls} ${className}`}
      {...props}
    >
      {children}
      {showChevron && (
        <ChevronCapsule
          variant={variant === 'sky-glass' ? 'on-sky' : variant === 'outline' ? 'on-light' : 'on-dark'}
        />
      )}
    </button>
  );
};

/* Underlined editorial text action with chevron capsule outside underline */
interface PastoralTextActionProps {
  onClick?: () => void;
  tone?: 'light' | 'dark';
  children: React.ReactNode;
}

export const PastoralTextAction: React.FC<PastoralTextActionProps> = ({
  onClick,
  tone = 'dark',
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`group inline-flex h-[36px] cursor-pointer items-center gap-2 font-ui text-[15px] font-medium tracking-[-0.01em] transition-opacity hover:opacity-80 whitespace-nowrap shrink-0 ${
      tone === 'light' ? 'text-white' : 'text-[#2c2c2c]'
    }`}
  >
    <span className={`border-b pb-0.5 ${tone === 'light' ? 'border-white/70' : 'border-[#b4b8b4] group-hover:border-[#2c2c2c]'}`}>
      {children}
    </span>
    <ChevronCapsule variant={tone === 'light' ? 'on-sky' : 'on-light'} />
  </button>
);

/* Stepped 6px transition stripes separated by 2px white gaps */
export const HorizonStripes: React.FC<{ variant?: 'mint' | 'dusk' }> = ({ variant = 'mint' }) => {
  const bands =
    variant === 'mint'
      ? ['#e7f5f3', '#d0ebe8', '#a0d7d1']
      : ['#334444', '#576a6a', '#728383', '#a5afaf', '#cfd3cf'];

  return (
    <div className="flex w-full flex-col gap-[2px] bg-white" aria-hidden="true">
      {bands.map((hex) => (
        <div key={hex} className="h-[6px] w-full" style={{ backgroundColor: hex }} />
      ))}
    </div>
  );
};

/* Subtle L-shaped corner registration marks strictly for exportable artboards */
export const CornerMarks: React.FC<{ color?: string; size?: number; offset?: number }> = ({
  color = 'rgba(44,44,44,0.32)',
  size = 10,
  offset = 8,
}) => {
  const s: React.CSSProperties = {
    position: 'absolute',
    width: `${size}px`,
    height: `${size}px`,
    borderColor: color,
    pointerEvents: 'none',
  };
  return (
    <>
      <span style={{ ...s, top: offset, left: offset, borderTopWidth: 1, borderLeftWidth: 1 }} />
      <span style={{ ...s, top: offset, right: offset, borderTopWidth: 1, borderRightWidth: 1 }} />
      <span style={{ ...s, bottom: offset, left: offset, borderBottomWidth: 1, borderLeftWidth: 1 }} />
      <span style={{ ...s, bottom: offset, right: offset, borderBottomWidth: 1, borderRightWidth: 1 }} />
    </>
  );
};

/* Original Stepped Pixel-Art Botanical Sunflower Specimen (60×88 crisp cell SVG) */
export const PixelSpecimen: React.FC<{ className?: string }> = ({ className = 'w-[240px] sm:w-[290px]' }) => (
  <svg
    viewBox="0 0 36 52"
    shapeRendering="crispEdges"
    className={`h-auto select-none ${className}`}
    role="img"
    aria-label="Stepped pixel illustration of a golden sunflower growing upward"
  >
    {/* Outer petals */}
    <rect x="14" y="3" width="8" height="3" fill="#f7cf46" />
    <rect x="10" y="6" width="16" height="3" fill="#f7cf46" />
    <rect x="7" y="9" width="22" height="3" fill="#f4b92e" />
    <rect x="6" y="12" width="24" height="6" fill="#f7cf46" />
    <rect x="7" y="18" width="22" height="3" fill="#e59e1c" />
    <rect x="10" y="21" width="16" height="3" fill="#d98e16" />
    <rect x="14" y="24" width="8" height="2" fill="#c97d10" />
    {/* Cream petal highlights */}
    <rect x="15" y="4" width="3" height="2" fill="#fff3b8" />
    <rect x="8" y="11" width="3" height="3" fill="#fff3b8" />
    <rect x="24" y="10" width="3" height="3" fill="#ffe68c" />
    {/* Warm seed center */}
    <rect x="13" y="10" width="10" height="9" fill="#5e3a1f" />
    <rect x="11" y="12" width="14" height="5" fill="#5e3a1f" />
    <rect x="13" y="11" width="2" height="2" fill="#82522d" />
    <rect x="17" y="11" width="2" height="2" fill="#82522d" />
    <rect x="15" y="14" width="2" height="2" fill="#9c6637" />
    <rect x="19" y="13" width="2" height="2" fill="#704321" />
    <rect x="14" y="16" width="2" height="2" fill="#422612" />
    <rect x="20" y="16" width="2" height="2" fill="#422612" />
    {/* Stem */}
    <rect x="17" y="26" width="3" height="24" fill="#3a7d44" />
    <rect x="18" y="26" width="1" height="24" fill="#58a35c" />
    {/* Left leaf */}
    <rect x="9" y="34" width="6" height="2" fill="#48924f" />
    <rect x="7" y="36" width="9" height="3" fill="#3a7d44" />
    <rect x="11" y="39" width="6" height="2" fill="#2d6235" />
    <rect x="9" y="36" width="3" height="1" fill="#7bc47f" />
    {/* Right leaf */}
    <rect x="20" y="30" width="7" height="2" fill="#48924f" />
    <rect x="21" y="32" width="8" height="3" fill="#3a7d44" />
    <rect x="20" y="35" width="6" height="2" fill="#2d6235" />
    <rect x="23" y="32" width="3" height="1" fill="#7bc47f" />
    {/* Ground pixel grass */}
    <rect x="13" y="49" width="11" height="2" fill="#a0d7d1" />
    <rect x="15" y="48" width="7" height="1" fill="#58a35c" />
  </svg>
);

/* Blue-Sky Pixel Clouds & Sunflowers for the #0081c0 product scene */
export const BlueSkyArt: React.FC = () => (
  <svg
    viewBox="0 0 960 400"
    shapeRendering="crispEdges"
    preserveAspectRatio="xMaxYMax slice"
    className="pointer-events-none absolute inset-0 h-full w-full"
    aria-hidden="true"
  >
    {/* Blocky pixel clouds */}
    <g fill="#ffffff" fillOpacity="0.9">
      <rect x="640" y="42" width="96" height="18" />
      <rect x="664" y="24" width="52" height="18" />
      <rect x="618" y="60" width="142" height="18" />
      <rect x="820" y="96" width="84" height="16" />
      <rect x="838" y="80" width="44" height="16" />
      <rect x="460" y="68" width="58" height="12" fillOpacity="0.55" />
      <rect x="474" y="56" width="28" height="12" fillOpacity="0.55" />
    </g>

    {/* Distant rolling pastoral hills */}
    <g>
      <rect x="0" y="350" width="960" height="50" fill="#2e8555" />
      <rect x="420" y="330" width="540" height="30" fill="#3a9c64" />
      <rect x="580" y="308" width="380" height="30" fill="#4cb375" />
    </g>

    {/* Giant Right Pixel Sunflower */}
    <g transform="translate(720, 120)">
      <rect x="66" y="128" width="18" height="160" fill="#2a6e3e" />
      <rect x="72" y="128" width="6" height="160" fill="#429653" />
      <rect x="20" y="190" width="48" height="22" fill="#368049" />
      <rect x="82" y="168" width="54" height="24" fill="#368049" />
      <rect x="38" y="10" width="76" height="18" fill="#f7cf46" />
      <rect x="18" y="28" width="116" height="24" fill="#f7cf46" />
      <rect x="8" y="52" width="136" height="38" fill="#f4b92e" />
      <rect x="18" y="90" width="116" height="22" fill="#e59e1c" />
      <rect x="38" y="112" width="76" height="16" fill="#d48914" />
      <rect x="42" y="42" width="68" height="52" fill="#5e3a1f" />
      <rect x="54" y="52" width="12" height="12" fill="#8c5832" />
      <rect x="78" y="64" width="12" height="12" fill="#8c5832" />
      <rect x="64" y="76" width="12" height="12" fill="#402410" />
    </g>

    {/* Mid Pixel Sunflower */}
    <g transform="translate(590, 232) scale(0.68)">
      <rect x="66" y="128" width="18" height="150" fill="#2a6e3e" />
      <rect x="38" y="10" width="76" height="18" fill="#ffe169" />
      <rect x="18" y="28" width="116" height="24" fill="#f7cf46" />
      <rect x="8" y="52" width="136" height="38" fill="#f4b92e" />
      <rect x="18" y="90" width="116" height="22" fill="#e59e1c" />
      <rect x="42" y="42" width="68" height="52" fill="#5e3a1f" />
    </g>

    {/* Smaller Left Accent Flower */}
    <g transform="translate(470, 286) scale(0.46)">
      <rect x="66" y="128" width="18" height="140" fill="#245c34" />
      <rect x="38" y="10" width="76" height="18" fill="#fff099" />
      <rect x="18" y="28" width="116" height="24" fill="#f7cf46" />
      <rect x="8" y="52" width="136" height="38" fill="#f4b92e" />
      <rect x="42" y="42" width="68" height="52" fill="#5e3a1f" />
    </g>
  </svg>
);
