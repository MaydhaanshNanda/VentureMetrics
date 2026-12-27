'use client';

import React, { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import TechText from './TechText';

export default function HeroSliceReveal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.35,
  });

  const scrollCueOpacity = useTransform(smoothProgress, [0, 0.08], [1, 0]);

  const slicePathLength = useTransform(smoothProgress, [0.05, 0.42], [0, 1]);
  const cutterLeft = useTransform(smoothProgress, [0.05, 0.42], ['64%', '36%']);
  const cutterTop = useTransform(smoothProgress, [0.05, 0.42], ['-8%', '108%']);
  const cutterOpacity = useTransform(
    smoothProgress,
    [0.01, 0.06, 0.4, 0.5],
    [0, 1, 1, 0]
  );
  const seamOpacity = useTransform(
    smoothProgress,
    [0.04, 0.07, 0.42, 0.56],
    [0, 1, 1, 0]
  );

  const titleOpacity = useTransform(smoothProgress, [0.25, 0.45], [1, 0]);
  const titleScale = useTransform(smoothProgress, [0.25, 0.45], [1, 0.94]);
  const titleY = useTransform(smoothProgress, [0.25, 0.45], [0, -24]);

  const leftX = useTransform(smoothProgress, [0.42, 0.88], ['0%', '-105%']);
  const rightX = useTransform(smoothProgress, [0.42, 0.88], ['0%', '105%']);
  const leftRotateY = useTransform(smoothProgress, [0.42, 0.88], [0, 14]);
  const rightRotateY = useTransform(smoothProgress, [0.42, 0.88], [0, -14]);

  const revealGlowOpacity = useTransform(smoothProgress, [0.5, 0.92], [0, 1]);
  const reducedOpacity = useTransform(smoothProgress, [0, 0.7], [1, 0]);

  const titleBlock = (
    <h1 className="flex flex-col items-center justify-center text-center">
      <span
        className="text-8xl sm:text-[8.5rem] md:text-[11.5rem] lg:text-[13.5rem] leading-[0.7] tracking-normal -mb-6 sm:-mb-8 md:-mb-12 lg:-mb-14 relative z-10"
        style={{
          fontFamily: 'var(--font-corinthia), cursive',
          color: '#D8C78E',
          textShadow: '0 4px 14px rgba(0, 0, 0, 0.3)',
        }}
      >
        Venture
      </span>
      <div className="w-[min(92vw,760px)] h-[160px] sm:h-[200px] md:h-[240px] relative">
        <TechText
          text="Metrics"
          fontWeight={800}
          fontSize={180}
          color="#F7F7F7"
          accentColor="#D8C78E"
          reveal="letter"
          dashLength={4}
          dashGap={2}
          specks={15}
          intro="none"
          introDuration={2}
          clickKick
          guides={false}
          className="font-sans"
        />
      </div>
    </h1>
  );

  if (prefersReducedMotion) {
    return (
      <div ref={containerRef} className="relative w-full h-screen overflow-hidden bg-[#050507]">
        <motion.div
          style={{ opacity: reducedOpacity }}
          className="absolute inset-0 w-full h-full"
        >
          <img
            src="/Hero.webp"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/25" />
          <div className="absolute inset-0 flex items-center justify-center select-none px-4">
            {titleBlock}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative w-full h-[240vh]">
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#050507]">
        {/* Dark workspace ambient glow revealed behind the parting doors */}
        <motion.div
          style={{ opacity: revealGlowOpacity }}
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.09)_0%,rgba(5,5,7,0)_65%)]"
        />

        {/* Slanted Left Half of Cutting Board */}
        <motion.div
          style={{
            x: leftX,
            rotateY: leftRotateY,
            transformPerspective: 1200,
            transformOrigin: 'left center',
            clipPath: 'polygon(0% 0%, 62.1% 0%, 38.1% 100%, 0% 100%)',
          }}
          className="pointer-events-none absolute inset-0 w-full h-full will-change-transform z-10 shadow-[20px_0_50px_rgba(0,0,0,0.85)]"
        >
          <img
            src="/Hero.webp"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/25" />
        </motion.div>

        {/* Slanted Right Half of Cutting Board */}
        <motion.div
          style={{
            x: rightX,
            rotateY: rightRotateY,
            transformPerspective: 1200,
            transformOrigin: 'right center',
            clipPath: 'polygon(62% 0%, 100% 0%, 100% 100%, 38% 100%)',
          }}
          className="pointer-events-none absolute inset-0 w-full h-full will-change-transform z-10 shadow-[-20px_0_50px_rgba(0,0,0,0.85)]"
        >
          <img
            src="/Hero.webp"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-black/25" />
        </motion.div>

        {/* Diagonal Cut Seam Line */}
        <motion.svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          style={{ opacity: seamOpacity }}
          className="pointer-events-none absolute inset-0 w-full h-full z-20"
        >
          <motion.line
            x1="62"
            y1="0"
            x2="38"
            y2="100"
            stroke="rgba(0,0,0,0.9)"
            strokeWidth="0.45"
            style={{ pathLength: slicePathLength }}
          />
          <motion.line
            x1="62"
            y1="0"
            x2="38"
            y2="100"
            stroke="#D8C78E"
            strokeWidth="0.16"
            strokeOpacity="0.85"
            style={{ pathLength: slicePathLength }}
          />
        </motion.svg>

        {/* Custom SVG Craft Knife / Utility Cutter following the cut line */}
        <motion.div
          style={{
            left: cutterLeft,
            top: cutterTop,
            opacity: cutterOpacity,
          }}
          className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full will-change-transform"
        >
          <svg
            width="64"
            height="140"
            viewBox="0 0 64 140"
            fill="none"
            className="drop-shadow-[0_12px_24px_rgba(0,0,0,0.75)]"
            style={{ transform: 'rotate(14deg)', transformOrigin: 'bottom center' }}
          >
            <path
              d="M32 138 L25 98 L39 98 Z"
              fill="url(#bladeGrad)"
              stroke="#E5E7EB"
              strokeWidth="0.6"
            />
            <path d="M32 138 L32 98 L35 98 Z" fill="rgba(255,255,255,0.45)" />
            <rect x="22" y="88" width="20" height="12" rx="2" fill="#D8C78E" />
            <rect x="22" y="92" width="20" height="2" fill="#9A834D" />
            <rect x="20" y="10" width="24" height="80" rx="6" fill="#18181B" stroke="#3F3F46" strokeWidth="1" />
            <line x1="25" y1="30" x2="39" y2="30" stroke="#3F3F46" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="25" y1="38" x2="39" y2="38" stroke="#3F3F46" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="25" y1="46" x2="39" y2="46" stroke="#3F3F46" strokeWidth="1.5" strokeLinecap="round" />
            <rect x="27" y="60" width="10" height="14" rx="2" fill="#D8C78E" />
            <defs>
              <linearGradient id="bladeGrad" x1="25" y1="98" x2="39" y2="138" gradientUnits="userSpaceOnUse">
                <stop stopColor="#F4F4F5" />
                <stop offset="0.5" stopColor="#A1A1AA" />
                <stop offset="1" stopColor="#D4D4D8" />
              </linearGradient>
            </defs>
          </svg>
        </motion.div>

        {/* Centered Hero Title (Venture + TechText Metrics) */}
        <motion.div
          style={{
            opacity: titleOpacity,
            scale: titleScale,
            y: titleY,
          }}
          className="absolute inset-0 z-20 flex items-center justify-center text-center select-none px-4 pointer-events-none"
        >
          <div className="pointer-events-auto">{titleBlock}</div>
        </motion.div>

        {/* Subtle Scroll Cue */}
        <motion.div
          style={{ opacity: scrollCueOpacity }}
          className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 text-[#D8C78E]/80"
        >
          <span className="text-[11px] font-mono uppercase tracking-[0.2em]">
            Scroll to slice &amp; evaluate
          </span>
          <ChevronDown className="w-4 h-4 animate-bounce" />
        </motion.div>
      </div>
    </div>
  );
}

