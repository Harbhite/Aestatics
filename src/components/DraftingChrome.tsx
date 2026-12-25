import React from 'react';
import { ChevronRight } from 'lucide-react';

interface CornerMarksProps {
  color?: string;
  size?: number;
  offset?: number;
}

export const CornerMarks: React.FC<CornerMarksProps> = ({
  color = 'rgba(49, 38, 59, 0.35)',
  size = 10,
  offset = 0,
}) => {
  const pos = `${offset}px`;
  const styleBase: React.CSSProperties = {
    position: 'absolute',
    width: `${size}px`,
    height: `${size}px`,
    borderColor: color,
    pointerEvents: 'none',
  };

  return (
    <>
      <span style={{ ...styleBase, top: pos, left: pos, borderTopWidth: 1, borderLeftWidth: 1 }} />
      <span style={{ ...styleBase, top: pos, right: pos, borderTopWidth: 1, borderRightWidth: 1 }} />
      <span style={{ ...styleBase, bottom: pos, left: pos, borderBottomWidth: 1, borderLeftWidth: 1 }} />
      <span style={{ ...styleBase, bottom: pos, right: pos, borderBottomWidth: 1, borderRightWidth: 1 }} />
    </>
  );
};

/* Pastoral stepped transition stripes (6px color bands with 2px white gaps) */
export const HorizonStripes: React.FC<{ variant?: 'mint' | 'dusk' }> = ({ variant = 'mint' }) => {
  const colors =
    variant === 'mint'
      ? ['#e7f5f3', '#d0ebe8', '#a0d7d1']
      : ['#334444', '#576a6a', '#728383', '#a5afaf', '#cfd3cf'];

  return (
    <div className="flex w-full flex-col gap-[2px] bg-white" aria-hidden="true">
      {colors.map((hex) => (
        <div key={hex} className="h-[6px] w-full" style={{ backgroundColor: hex }} />
      ))}
    </div>
  );
};

/* Fading bundle of horizontal 1px rules transitioning chapters */
export const FadingRules: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
  const opacities = [0.12, 0.22, 0.35, 0.5, 0.35, 0.2];
  return (
    <div className="flex w-full flex-col gap-[3px] py-3" aria-hidden="true">
      {opacities.map((o, idx) => (
        <div
          key={idx}
          className="h-px w-full"
          style={{ backgroundColor: dark ? `rgba(245, 192, 192, ${o * 0.6})` : `rgba(49, 38, 59, ${o * 0.65})` }}
        />
      ))}
    </div>
  );
};

/* Hardware-style miniature upright chevron capsule from pastoral design guide */
export const ChevronCapsule: React.FC<{ tone?: 'dark' | 'light' }> = ({ tone = 'light' }) => (
  <span
    className={`inline-flex h-[16px] w-[13px] shrink-0 items-center justify-center rounded-[50px] border ${
      tone === 'light'
        ? 'border-white/25 bg-white/15 text-white'
        : 'border-[#31263b]/20 bg-[#31263b]/6 text-[#31263b]'
    }`}
    aria-hidden="true"
  >
    <ChevronRight className="h-2.5 w-2.5 stroke-[2.5]" />
  </span>
);

/* Signature primary engineered button with corner registration loops */
interface EngineeredButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'dark' | 'graphite';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const EngineeredButton: React.FC<EngineeredButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const heights = {
    sm: 'h-9 px-3.5 text-xs',
    md: 'h-[42px] px-5 text-sm',
    lg: 'h-[50px] px-6 text-sm',
  }[size];

  if (variant === 'graphite') {
    return (
      <button
        className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-[8px] border border-[#282834] bg-[#1f1f29] font-sans font-medium text-white shadow-sm transition-all duration-150 hover:bg-[#2c2c3a] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31263b] whitespace-nowrap shrink-0 ${heights} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }

  return (
    <button
      className={`group relative inline-flex cursor-pointer items-center justify-center gap-2 font-sans font-medium whitespace-nowrap shrink-0 active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#31263b]/50 ${
        variant === 'dark' ? 'engineered-btn-dark' : 'engineered-btn text-[#14141c]'
      } ${heights} ${className}`}
      {...props}
    >
      {/* Outlined corner registration loops */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-[3px] -top-[3px] h-[5px] w-[5px] rounded-full border border-[#cda0a5] bg-[#fffcfc] transition-transform duration-200 group-hover:scale-125"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-[3px] -top-[3px] h-[5px] w-[5px] rounded-full border border-[#31263b]/70 bg-[#fffcfc] transition-transform duration-200 group-hover:scale-125"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[3px] -left-[3px] h-[5px] w-[5px] rounded-full border border-[#31263b]/70 bg-[#fffcfc] transition-transform duration-200 group-hover:scale-125"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[3px] -right-[3px] h-[5px] w-[5px] rounded-full border border-[#cda0a5] bg-[#fffcfc] transition-transform duration-200 group-hover:scale-125"
      />
      {children}
    </button>
  );
};
