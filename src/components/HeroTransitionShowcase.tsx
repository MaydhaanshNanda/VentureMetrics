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

type VariantId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

const VARIANTS: { id: VariantId; label: string }[] = [
  { id: 1, label: 'Rising Sheet' },
  { id: 2, label: 'Inset Shrink' },
  { id: 3, label: 'Dissolve Parallax' },
  { id: 4, label: '3D Desk Tilt' },
  { id: 5, label: 'Gold Wipe' },
  { id: 6, label: 'Camera Iris' },
  { id: 7, label: 'Louver Blinds' },
  { id: 8, label: 'Desk Swipe' },
  { id: 9, label: 'Blur Dissolve' },
  { id: 10, label: 'Page Turn' },
  { id: 11, label: 'Hand Push-Off' },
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

/* Variant 6: Circular Aperture Reveal (Camera Iris) */
function CameraIris({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  const radius = useTransform(smooth, [0.05, 0.85], [0, 125]);
  const irisClip = useTransform(smooth, (v) => {
    const t = Math.max(0, Math.min(1, (v - 0.05) / 0.8));
    const r = reduced ? (t > 0.5 ? 125 : 0) : t * 125;
    return `radial-gradient(circle at 50% 50%, transparent ${r}%, black ${r + 0.5}%)`;
  });
  const titleOpacity = useTransform(smooth, [0.1, 0.35], [1, 0]);
  const baseScale = useTransform(smooth, [0.05, 0.85], reduced ? [1, 1] : [0.95, 1]);
  const baseOpacity = useTransform(smooth, [0.05, 0.85], [0.3, 1]);
  const ringOpacity = useTransform(smooth, [0.05, 0.12, 0.8, 0.9], [0, 1, 1, 0]);
  const ringScale = useTransform(radius, (r) => r / 100);

  useMotionValueEvent(smooth, 'change', (v) => setDone(v > 0.82));

  return (
    <div className="relative bg-[#050507]">
      <div ref={ref} className="relative h-[160vh] w-full">
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#050507]">
          <motion.div
            style={{ scale: baseScale, opacity: baseOpacity }}
            className="absolute inset-0 z-10 flex items-center justify-center"
          >
            <div className="text-center space-y-3 px-6">
              <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D8C78E]/70">
                Venture Intelligence
              </span>
              <h2 className="text-3xl md:text-5xl font-bold font-display text-white tracking-tight">
                Tell us about your startup.
              </h2>
            </div>
          </motion.div>

          <motion.div
            style={{ WebkitMaskImage: irisClip, maskImage: irisClip }}
            className={`absolute inset-0 z-20 will-change-[mask-image] ${done ? 'pointer-events-none' : ''}`}
          >
            <CuttingBoardBg />
            <motion.div
              style={{ opacity: titleOpacity }}
              className="absolute inset-0 flex items-center justify-center select-none px-4"
            >
              <HeroTitle />
            </motion.div>
          </motion.div>

          <motion.div
            style={{ opacity: ringOpacity, scale: ringScale }}
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[100vmax] h-[100vmax] rounded-full border border-[#D8C78E]/30 z-30"
          />
        </div>
      </div>
      <div className="relative z-20 bg-[#050507]">{children}</div>
    </div>
  );
}

/* Variant 7: Architectural Louver Blinds (Staggered Vertical Strips) */
const STRIP_COUNT = 7;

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

function LouverBlinds({ children }: { children: React.ReactNode }) {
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

/* Variant 8: Horizontal Desk Swipe (Slide-Off) */
function DeskSwipe({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  const heroX = useTransform(smooth, [0.05, 0.85], reduced ? ['0%', '0%'] : ['0%', '-108%']);
  const heroRotate = useTransform(smooth, [0.05, 0.85], reduced ? [0, 0] : [0, -2]);
  const heroOpacity = useTransform(smooth, [0.05, 0.85], reduced ? [1, 0] : [1, 1]);
  const bgX = useTransform(smooth, [0.05, 0.85], reduced ? ['0%', '0%'] : ['8%', '0%']);
  const bgOpacity = useTransform(smooth, [0.05, 0.85], [0.4, 1]);

  useMotionValueEvent(smooth, 'change', (v) => setDone(v > 0.85));

  return (
    <div className="relative bg-[#050507]">
      <div ref={ref} className="relative h-[165vh] w-full">
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#050507]">
          <motion.div
            style={{ x: bgX, opacity: bgOpacity }}
            className="absolute inset-0 z-10 flex items-center justify-center will-change-transform"
          >
            <h2 className="text-3xl md:text-5xl font-bold font-display text-white tracking-tight px-6 text-center">
              Tell us about your startup.
            </h2>
          </motion.div>

          <motion.div
            style={{ x: heroX, rotate: heroRotate, opacity: heroOpacity }}
            className={`absolute inset-0 z-20 will-change-transform shadow-[30px_0_80px_rgba(0,0,0,0.85)] ${
              done ? 'pointer-events-none' : ''
            }`}
          >
            <CuttingBoardBg />
            <div className="absolute inset-0 flex items-center justify-center select-none px-4">
              <HeroTitle />
            </div>
          </motion.div>
        </div>
      </div>
      <div className="relative z-20 bg-[#050507]">{children}</div>
    </div>
  );
}

/* Variant 9: Frosted Glass Blur Dissolve (Cinematic Focus Pull) */
function BlurDissolve({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  const imgFilter = useTransform(smooth, (v) => {
    const t = Math.max(0, Math.min(1, (v - 0.05) / 0.8));
    return reduced ? 'none' : `blur(${(t * 28).toFixed(1)}px)`;
  });
  const imgScale = useTransform(smooth, [0.05, 0.85], reduced ? [1, 1] : [1, 1.12]);
  const imgOpacity = useTransform(smooth, [0.05, 0.85], [1, 0]);
  const titleY = useTransform(smooth, [0.35, 0.85], reduced ? [0, 0] : [0, -50]);
  const titleOpacity = useTransform(smooth, [0.35, 0.85], [1, 0]);

  useMotionValueEvent(smooth, 'change', (v) => setDone(v > 0.85));

  return (
    <div className="relative bg-[#050507]">
      <div ref={ref} className="relative h-[150vh] w-full">
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#050507]">
          <motion.div
            style={{ filter: imgFilter, scale: imgScale, opacity: imgOpacity }}
            className={`absolute inset-0 z-10 will-change-[transform,filter,opacity] ${
              done ? 'pointer-events-none' : ''
            }`}
          >
            <CuttingBoardBg />
          </motion.div>

          <motion.div
            style={{ y: titleY, opacity: titleOpacity }}
            className={`absolute inset-0 z-20 flex items-center justify-center select-none px-4 will-change-transform ${
              done ? 'pointer-events-none' : ''
            }`}
          >
            <HeroTitle />
          </motion.div>
        </div>
      </div>
      <div className="relative z-20 bg-[#050507]">{children}</div>
    </div>
  );
}

/* Variant 10: Portfolio Cover Page-Turn (3D Spine Swing) */
function PageTurn({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  const rotateY = useTransform(smooth, [0.05, 0.88], reduced ? [0, 0] : [0, -92]);
  const coverOpacity = useTransform(smooth, [0.78, 0.9], [1, 0]);
  const shadowOpacity = useTransform(smooth, [0.05, 0.88], [0.7, 0]);

  useMotionValueEvent(smooth, 'change', (v) => setDone(v > 0.88));

  return (
    <div className="relative bg-[#050507]">
      <div ref={ref} className="relative h-[175vh] w-full">
        <div
          className="sticky top-0 h-screen w-full overflow-hidden bg-[#050507]"
          style={{ perspective: 1800 }}
        >
          <div className="absolute inset-0 z-10 flex items-center justify-center">
            <h2 className="text-3xl md:text-5xl font-bold font-display text-white tracking-tight px-6 text-center">
              Tell us about your startup.
            </h2>
            <motion.div
              style={{ opacity: shadowOpacity }}
              className="pointer-events-none absolute inset-0 bg-black"
            />
          </div>

          <motion.div
            style={{
              rotateY,
              opacity: coverOpacity,
              transformOrigin: 'left center',
              transformStyle: 'preserve-3d',
            }}
            className={`absolute inset-0 z-20 will-change-transform ${
              done ? 'pointer-events-none' : ''
            }`}
          >
            <CuttingBoardBg />
            <div className="absolute inset-0 flex items-center justify-center select-none px-4">
              <HeroTitle />
            </div>
          </motion.div>
        </div>
      </div>
      <div className="relative z-20 bg-[#050507]">{children}</div>
    </div>
  );
}

/* Variant 11: Realistic Hand Push-Off (Overhead Desk Sweep) */
function HandPushOff({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  // Phase A (0.05 -> 0.28): hand enters & touches right edge; board stays still
  // Phase B (0.28 -> 0.86): hand & board move in lockstep to the left
  const boardX = useTransform(smooth, [0.0, 0.28, 0.86], reduced ? ['0%', '0%', '0%'] : ['0%', '0%', '-115%']);
  const boardRotate = useTransform(smooth, [0.28, 0.86], reduced ? [0, 0] : [0, -3.5]);
  const boardOpacity = useTransform(smooth, [0.05, 0.86], reduced ? [1, 0] : [1, 1]);

  const handX = useTransform(smooth, [0.05, 0.28, 0.86, 0.96], ['115%', '66%', '-49%', '-65%']);
  const handRotate = useTransform(smooth, [0.05, 0.28, 0.86], [4, 0, -3.5]);
  const handOpacity = useTransform(smooth, [0.03, 0.08, 0.84, 0.96], [0, 1, 1, 0]);

  const baseScale = useTransform(smooth, [0.28, 0.86], reduced ? [1, 1] : [0.96, 1]);
  const baseOpacity = useTransform(smooth, [0.28, 0.86], [0.35, 1]);

  useMotionValueEvent(smooth, 'change', (v) => setDone(v > 0.88));

  return (
    <div className="relative bg-[#050507]">
      <div ref={ref} className="relative h-[210vh] w-full">
        <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#050507]">
          {/* Bottom layer: dark workspace */}
          <motion.div
            style={{ scale: baseScale, opacity: baseOpacity }}
            className="absolute inset-0 z-10 flex items-center justify-center"
          >
            <h2 className="text-3xl md:text-5xl font-bold font-display text-white tracking-tight px-6 text-center">
              Tell us about your startup.
            </h2>
          </motion.div>

          {/* Middle layer: movable green cutting board */}
          <motion.div
            style={{ x: boardX, rotate: boardRotate, opacity: boardOpacity }}
            className={`absolute inset-0 z-20 will-change-transform shadow-[24px_12px_60px_rgba(0,0,0,0.85)] ${
              done ? 'pointer-events-none' : ''
            }`}
          >
            <CuttingBoardBg />
            <div className="absolute inset-0 flex items-center justify-center select-none px-4">
              <HeroTitle />
            </div>
          </motion.div>

          {/* Top layer: photorealistic overhead hand */}
          {!reduced && (
            <motion.img
              src="/hand-push.png"
              alt=""
              aria-hidden="true"
              style={{
                x: handX,
                rotate: handRotate,
                opacity: handOpacity,
                filter: 'drop-shadow(-18px 24px 28px rgba(0,0,0,0.65))',
              }}
              className="pointer-events-none absolute top-1/2 right-0 -translate-y-1/2 z-30 w-[34vw] max-w-[460px] min-w-[220px] h-auto select-none will-change-transform"
            />
          )}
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
      {variant === 6 && <CameraIris>{children}</CameraIris>}
      {variant === 7 && <LouverBlinds>{children}</LouverBlinds>}
      {variant === 8 && <DeskSwipe>{children}</DeskSwipe>}
      {variant === 9 && <BlurDissolve>{children}</BlurDissolve>}
      {variant === 10 && <PageTurn>{children}</PageTurn>}
      {variant === 11 && <HandPushOff>{children}</HandPushOff>}

      {/* Temporary Floating Preview Switcher (1–11) */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-wrap items-center gap-2 max-w-[calc(100vw-2.5rem)] px-3 py-2 rounded-2xl bg-black/80 backdrop-blur-xl border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.75)]">
        <span className="text-[11px] font-mono text-slate-400 pl-1">
          Hero FX:
        </span>
        <div className="flex flex-wrap items-center gap-1">
          {VARIANTS.map((v) => {
            const active = v.id === variant;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => handleSelect(v.id)}
                className={`min-w-6 h-6 px-1.5 rounded-full text-[11px] font-mono font-semibold transition-all cursor-pointer border ${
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
        <span className="hidden sm:inline text-[11px] font-mono text-[#D8C78E] pr-1 pl-2 border-l border-white/10">
          {activeMeta.id} · {activeMeta.label}
        </span>
      </div>
    </>
  );
}
