'use client';

import * as React from 'react';

interface AiLoaderProps {
  size?: number;
  text?: string;
  className?: string;
}

export const AiLoader: React.FC<AiLoaderProps> = ({
  size = 148,
  text = 'Evaluating',
  className = '',
}) => {
  const letters = text.split('');

  return (
    <div
      role="status"
      aria-label={text}
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Static subtle rim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-full"
        style={{
          boxShadow:
            '0 0 0 1px rgba(216, 199, 142, 0.16), inset 0 0 28px rgba(216, 199, 142, 0.08)',
        }}
      />

      {/* GPU-composited rotating crescent glow (transform-only, zero repaint jank) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-full animate-ai-loader-orbit"
        style={{
          background:
            'conic-gradient(from 0deg, transparent 0deg, transparent 175deg, rgba(216, 199, 142, 0.18) 235deg, rgba(216, 199, 142, 0.72) 305deg, rgba(227, 212, 162, 0.95) 338deg, transparent 360deg)',
          WebkitMaskImage:
            'radial-gradient(closest-side, transparent 62%, rgba(0,0,0,0.45) 84%, #000 97%, transparent 100%)',
          maskImage:
            'radial-gradient(closest-side, transparent 62%, rgba(0,0,0,0.45) 84%, #000 97%, transparent 100%)',
        }}
      />

      {/* Crisp inner rotating sheen */}
      <div
        aria-hidden="true"
        className="absolute inset-[1px] rounded-full animate-ai-loader-orbit"
        style={{
          background:
            'radial-gradient(circle at 82% 50%, rgba(216, 199, 142, 0.24) 0%, rgba(216, 199, 142, 0.06) 34%, transparent 62%)',
        }}
      />

      {/* Smooth letter pulse */}
      <div className="relative z-10 flex items-center justify-center font-sans text-sm font-medium tracking-[0.01em]">
        {letters.map((letter, index) => (
          <span
            key={index}
            className="inline-block text-[#F2F2EE] animate-ai-loader-letter"
            style={{ animationDelay: `${index * 0.09}s` }}
          >
            {letter}
          </span>
        ))}
      </div>
    </div>
  );
};

export const Component = AiLoader;
