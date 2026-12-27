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

type VariantId = 1 | 2 | 3 | 4 | 5;

const VARIANTS: { id: VariantId; label: string }[] = [
  { id: 1, label: 'Rising Sheet' },
  { id: 2, label: 'Inset Shrink' },
  { id: 3, label: 'Dissolve Parallax' },
  { id: 4, label: '3D Desk Tilt' },
  { id: 5, label: 'Gold Wipe' },
];

const SPRING_CFG = { stiffness: 120, damping: 24, mass: 0.25 };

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

function CuttingBoardBg() {
  return (
    <>
      <img
        src="/Hero.webp"
        alt=""
        aria-hidden="true"
        className="w-full h-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-black/25" />
    </>
  );
}

/* Variant 1: Rising Dark Sheet (Apple / Editorial Curtain) */
function RisingSheet({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  const heroScale = useTransform(smooth, [0, 1], reduced ? [1, 1] : [1, 0.94]);
  const scrimOpacity = useTransform(smooth, [0, 1], [0, 0.55]);
  const titleY = useTransform(smooth, [0, 1], reduced ? [0, 0] : [0, -40]);
  const titleOpacity = useTransform(smooth, [0, 1], [1, 0.35]);

  return (
    <div className="relative bg-[#050507]">
      <div ref={ref} className="relative h-screen w-full">
        <motion.div
          style={{ scale: heroScale }}
          className="sticky top-0 h-screen w-full overflow-hidden z-10 will-change-transform origin-center"
        >
          <CuttingBoardBg />
          <motion.div
            style={{ opacity: scrimOpacity }}
            className="pointer-events-none absolute inset-0 bg-black"
          />
          <motion.div
            style={{ y: titleY, opacity: titleOpacity }}
            className="absolute inset-0 flex items-center justify-center select-none px-4 will-change-transform"
          >
            <HeroTitle />
          </motion.div>
        </motion.div>
      </div>

      <div className="relative z-20 -mt-8 bg-[#050507] rounded-t-[32px] md:rounded-t-[44px] border-t border-white/10 shadow-[0_-24px_80px_rgba(0,0,0,0.85)] pt-12 md:pt-16">
        <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-40 bg-blue-500/5 blur-3xl rounded-full" />
        {children}
      </div>
    </div>
  );
}

/* Variant 2: Framed Inset Shrink (Studio Desk Pull-Back) */
function FramedInsetShrink({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  const frameScale = useTransform(smooth, [0, 0.85], reduced ? [1, 1] : [1, 0.9]);
  const frameRadius = useTransform(smooth, [0, 0.85], [0, 32]);
  const borderOpacity = useTransform(smooth, [0, 0.85], [0, 1]);
  const imgScale = useTransform(smooth, [0, 0.85], reduced ? [1, 1] : [1, 1.06]);

  return (
    <div className="relative bg-[#050507]">
      <div ref={ref} className="relative h-[130vh] w-full">
        <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden">
          <motion.div
            style={{
              scale: frameScale,
              borderRadius: frameRadius,
            }}
            className="relative w-full h-full overflow-hidden will-change-transform shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
          >
            <motion.div
              style={{ scale: imgScale }}
              className="absolute inset-0 w-full h-full will-change-transform"
            >
              <CuttingBoardBg />
            </motion.div>
            <div className="absolute inset-0 flex items-center justify-center select-none px-4">
              <HeroTitle />
            </div>
            <motion.div
              style={{ opacity: borderOpacity, borderRadius: frameRadius }}
              className="pointer-events-none absolute inset-0 border border-white/10"
            />
          </motion.div>
        </div>
      </div>

      <motion.div
        initial={reduced ? undefined : { opacity: 0.5, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 bg-[#050507]"
      >
        {children}
      </motion.div>
    </div>
  );
}

/* Variant 3: Atmospheric Vignette Dissolve + Dual-Speed Parallax */
function AtmosphericDissolve({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  const imgScale = useTransform(smooth, [0, 1], reduced ? [1, 1] : [1, 1.08]);
  const imgY = useTransform(smooth, [0, 1], reduced ? [0, 0] : [0, 50]);
  const imgOpacity = useTransform(smooth, [0, 1], [1, 0.35]);
  const titleY = useTransform(smooth, [0, 1], reduced ? [0, 0] : [0, -95]);
  const titleOpacity = useTransform(smooth, [0, 1], [1, 0]);

  return (
    <div className="relative bg-[#050507]">
      <div ref={ref} className="relative h-screen w-full overflow-hidden">
        <motion.div
          style={{ scale: imgScale, y: imgY, opacity: imgOpacity }}
          className="absolute inset-0 w-full h-full will-change-transform"
        >
          <CuttingBoardBg />
        </motion.div>

        {/* Smooth multi-stop bottom dissolve into #050507 */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-b from-transparent via-[#050507]/75 to-[#050507]" />

        <motion.div
          style={{ y: titleY, opacity: titleOpacity }}
          className="absolute inset-0 flex items-center justify-center select-none px-4 will-change-transform"
        >
          <HeroTitle />
        </motion.div>
      </div>

      <motion.div
        initial={reduced ? undefined : { opacity: 0.3, y: 36 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-20 bg-[#050507]"
      >
        {children}
      </motion.div>
    </div>
  );
}

/* Variant 4: Subtle 3D Desk Tilt-Away (Tactile Perspective Fold) */
function DeskTiltAway({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  const rotateX = useTransform(smooth, [0, 0.9], reduced ? [0, 0] : [0, 10]);
  const cardScale = useTransform(smooth, [0, 0.9], reduced ? [1, 1] : [1, 0.91]);
  const cardY = useTransform(smooth, [0, 0.9], reduced ? [0, 0] : [0, -32]);
  const cardRadius = useTransform(smooth, [0, 0.9], [0, 28]);
  const cardOpacity = useTransform(smooth, [0, 0.9], [1, 0.2]);
  const titleScale = useTransform(smooth, [0, 0.9], reduced ? [1, 1] : [1, 0.92]);
  const titleOpacity = useTransform(smooth, [0, 0.9], [1, 0.15]);

  return (
    <div className="relative bg-[#050507]">
      <div
        ref={ref}
        className="relative h-screen w-full"
        style={{ perspective: 1400 }}
      >
        <motion.div
          style={{
            rotateX,
            scale: cardScale,
            y: cardY,
            borderRadius: cardRadius,
            opacity: cardOpacity,
            transformOrigin: 'center top',
          }}
          className="sticky top-0 h-screen w-full overflow-hidden z-10 will-change-transform"
        >
          <CuttingBoardBg />
          <motion.div
            style={{ scale: titleScale, opacity: titleOpacity }}
            className="absolute inset-0 flex items-center justify-center select-none px-4 will-change-transform"
          >
            <HeroTitle />
          </motion.div>
        </motion.div>
      </div>

      <div className="relative z-20 bg-[#050507] shadow-[0_-20px_70px_rgba(0,0,0,0.9)]">
        {children}
      </div>
    </div>
  );
}

/* Variant 5: Gold Hairline Wipe Reveal (Architectural Blueprint) */
function GoldHairlineWipe({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [wipeDone, setWipeDone] = useState(false);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  const clipPath = useTransform(smooth, (v) => {
    const normalized = Math.max(0, Math.min(1, (v - 0.05) / (0.85 - 0.05)));
    const pct = reduced ? (normalized > 0.5 ? 100 : 0) : normalized * 100;
    return `inset(0% 0% ${pct}% 0%)`;
  });
  const lineBottom = useTransform(smooth, [0.05, 0.85], ['0%', '100%']);
  const lineOpacity = useTransform(smooth, [0.04, 0.1, 0.82, 0.92], [0, 1, 1, 0]);
  const baseOpacity = useTransform(smooth, [0.2, 0.85], [0.4, 1]);
  const baseY = useTransform(smooth, [0.2, 0.85], reduced ? [0, 0] : [24, 0]);

  useMotionValueEvent(smooth, 'change', (latest) => {
    setWipeDone(latest > 0.81);
  });

  return (
    <div className="relative bg-[#050507]">
      <div ref={ref} className="relative h-[165vh] w-full">
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#050507]">
          {/* Bottom layer: architectural dot grid + subtle dark canvas */}
          <motion.div
            style={{ opacity: baseOpacity, y: baseY }}
            className="absolute inset-0 z-10 flex items-center justify-center"
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)',
                backgroundSize: '28px 28px',
              }}
            />
            <div className="text-center space-y-3 px-6">
              <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D8C78E]/70">
                Ready for Diligence
              </span>
              <h2 className="text-3xl md:text-5xl font-bold font-display text-white tracking-tight">
                Tell us about your startup.
              </h2>
            </div>
          </motion.div>

          {/* Top layer: green cutting board hero clipped from bottom up */}
          <motion.div
            style={{ clipPath }}
            className={`absolute inset-0 z-20 will-change-[clip-path] ${
              wipeDone ? 'pointer-events-none' : ''
            }`}
          >
            <CuttingBoardBg />
            <div className="absolute inset-0 flex items-center justify-center select-none px-4">
              <HeroTitle />
            </div>
          </motion.div>

          {/* Rising gold hairline edge */}
          <motion.div
            style={{ bottom: lineBottom, opacity: lineOpacity }}
            className="pointer-events-none absolute inset-x-0 z-30 h-[1px] bg-[#D8C78E]/60 shadow-[0_0_20px_rgba(216,199,142,0.4)]"
          />
        </div>
      </div>

      <div className="relative z-20 bg-[#050507]">{children}</div>
    </div>
  );
}

export default function HeroTransitionShowcase({
  children,
}: {
  children: React.ReactNode;
}) {
  const [variant, setVariant] = useState<VariantId>(1);
  const activeMeta = VARIANTS.find((v) => v.id === variant)!;

  const handleSelect = (id: VariantId) => {
    setVariant(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {variant === 1 && <RisingSheet>{children}</RisingSheet>}
      {variant === 2 && <FramedInsetShrink>{children}</FramedInsetShrink>}
      {variant === 3 && <AtmosphericDissolve>{children}</AtmosphericDissolve>}
      {variant === 4 && <DeskTiltAway>{children}</DeskTiltAway>}
      {variant === 5 && <GoldHairlineWipe>{children}</GoldHairlineWipe>}

      {/* Temporary Floating Preview Switcher */}
      <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-3 py-2 rounded-full bg-black/80 backdrop-blur-xl border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.75)]">
        <span className="text-[11px] font-mono text-slate-400 pl-1">
          Hero FX:
        </span>
        <div className="flex items-center gap-1">
          {VARIANTS.map((v) => {
            const active = v.id === variant;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => handleSelect(v.id)}
                className={`w-6 h-6 rounded-full text-[11px] font-mono font-semibold transition-all cursor-pointer border ${
                  active
                    ? 'bg-[#D8C78E]/20 border-[#D8C78E] text-[#D8C78E]'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:border-white/25'
                }`}
              >
                {v.id}
              </button>
            );
          })}
        </div>
        <span className="hidden sm:inline text-[11px] font-mono text-[#D8C78E] pr-1 pl-1 border-l border-white/10">
          {activeMeta.id} · {activeMeta.label}
        </span>
      </div>
    </>
  );
}
