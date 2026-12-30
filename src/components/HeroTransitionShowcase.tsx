'use client';

import React, { useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
  useMotionValueEvent,
} from 'framer-motion';
import TechText from './TechText';

const SPRING_CFG = { stiffness: 120, damping: 24, mass: 0.25 };
const STRIP_COUNT = 7;

function HeroTitle() {
  return (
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
}

function LouverStrip({
  index,
  smooth,
  reduced,
}: {
  index: number;
  smooth: ReturnType<typeof useSpring>;
  reduced: boolean | null;
}) {
  const start = 0.08 + (index / STRIP_COUNT) * 0.45;
  const end = start + 0.32;
  const scaleX = useTransform(smooth, [start, end], reduced ? [1, 0] : [1, 0]);
  const leftPct = (index / STRIP_COUNT) * 100;
  const widthPct = 100 / STRIP_COUNT + 0.05;

  return (
    <motion.div
      style={{
        left: `${leftPct}%`,
        width: `${widthPct}%`,
        scaleX,
        transformOrigin: 'left center',
        backgroundImage: 'url(/Hero.webp)',
        backgroundSize: `${STRIP_COUNT * 100}% 100%`,
        backgroundPosition: `${(index / (STRIP_COUNT - 1)) * 100}% center`,
      }}
      className="absolute top-0 h-full will-change-transform bg-no-repeat"
    >
      <div className="absolute inset-0 bg-black/25" />
    </motion.div>
  );
}

export default function HeroTransitionShowcase({
  children,
}: {
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);
  const titleOpacity = useTransform(smooth, [0.05, 0.25], [1, 0]);

  useMotionValueEvent(smooth, 'change', (v) => setDone(v > 0.85));

  return (
    <div className="relative bg-[#050507]">
      <div ref={ref} className="relative h-[170vh] w-full">
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#050507]">
          <div className="absolute inset-0 z-10 flex items-center justify-center">
            <h2 className="text-3xl md:text-5xl font-bold font-display text-white tracking-tight px-6 text-center">
              Tell us about your startup.
            </h2>
          </div>

          <div className={`absolute inset-0 z-20 ${done ? 'pointer-events-none' : ''}`}>
            {Array.from({ length: STRIP_COUNT }).map((_, i) => (
              <LouverStrip key={i} index={i} smooth={smooth} reduced={reduced} />
            ))}
            <motion.div
              style={{ opacity: titleOpacity }}
              className="absolute inset-0 flex items-center justify-center select-none px-4"
            >
              <HeroTitle />
            </motion.div>
          </div>
        </div>
      </div>
      <div className="relative z-20 bg-[#050507]">{children}</div>
    </div>
  );
}
