'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
  useMotionValueEvent,
} from 'framer-motion';
import TechText from './TechText';

type VariantId = 2 | 5 | 6 | 7 | 9 | 11;

const VARIANTS: { id: VariantId; label: string }[] = [
  { id: 2, label: 'Inset Shrink' },
  { id: 5, label: 'Gold Wipe' },
  { id: 6, label: 'Camera Iris' },
  { id: 7, label: 'Louver Blinds' },
  { id: 9, label: 'Blur Dissolve' },
  { id: 11, label: 'Hand Push' },
];

const HAND_PUSH_TOTAL_FRAMES = 96;
const getHandPushFrameSrc = (index: number) =>
  `/hero-frames/frame_${String(index + 1).padStart(4, '0')}.jpg`;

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

/* Variant 11: Realistic Hand Push-Off (60fps Canvas Frame Scrub) */
function HandPushScrub({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>(
    Array(HAND_PUSH_TOTAL_FRAMES).fill(null)
  );
  const currentFrameRef = useRef(0);
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  const titleX = useTransform(smooth, [0.18, 0.72], reduced ? ['0%', '0%'] : ['0%', '-95%']);
  const titleOpacity = useTransform(smooth, [0, 0.42, 0.68], [1, 1, 0]);
  const endFadeOpacity = useTransform(smooth, [0.84, 0.98], [0, 1]);

  const drawFrame = useCallback((frameIndex: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let img = imagesRef.current[frameIndex];
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let i = frameIndex - 1; i >= 0; i--) {
        const candidate = imagesRef.current[i];
        if (candidate && candidate.complete && candidate.naturalWidth > 0) {
          img = candidate;
          break;
        }
      }
    }
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const displayW = canvas.clientWidth || window.innerWidth;
    const displayH = canvas.clientHeight || window.innerHeight;
    const targetW = Math.round(displayW * dpr);
    const targetH = Math.round(displayH * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = targetW / targetH;
    let drawW = targetW;
    let drawH = targetH;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      drawH = targetW / imgRatio;
      offsetY = (targetH - drawH) / 2;
    } else {
      drawW = targetH * imgRatio;
      offsetX = (targetW - drawW) / 2;
    }

    ctx.clearRect(0, 0, targetW, targetH);
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  }, []);

  useEffect(() => {
    let cancelled = false;

    for (let i = 0; i < HAND_PUSH_TOTAL_FRAMES; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.src = getHandPushFrameSrc(i);
      img.onload = () => {
        if (cancelled) return;
        imagesRef.current[i] = img;
        if (i === currentFrameRef.current) {
          drawFrame(i);
        }
      };
    }

    const handleResize = () => drawFrame(currentFrameRef.current);
    window.addEventListener('resize', handleResize);
    return () => {
      cancelled = true;
      window.removeEventListener('resize', handleResize);
    };
  }, [drawFrame]);

  useMotionValueEvent(smooth, 'change', (latest) => {
    setDone(latest > 0.9);
    const t = Math.max(0, Math.min(1, latest / 0.9));
    const nextFrame = reduced
      ? latest > 0.5
        ? HAND_PUSH_TOTAL_FRAMES - 1
        : 0
      : Math.min(HAND_PUSH_TOTAL_FRAMES - 1, Math.floor(t * HAND_PUSH_TOTAL_FRAMES));

    if (nextFrame !== currentFrameRef.current) {
      currentFrameRef.current = nextFrame;
      requestAnimationFrame(() => drawFrame(nextFrame));
    }
  });

  return (
    <div className="relative bg-[#050507]">
      <div ref={containerRef} className="relative h-[240vh] w-full">
        <div
          className={`sticky top-0 h-screen w-full overflow-hidden bg-[#050507] ${
            done ? 'pointer-events-none' : ''
          }`}
        >
          <img
            src="/Hero.webp"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full block"
          />
          <div className="pointer-events-none absolute inset-0 bg-black/25" />

          <motion.div
            style={{ x: titleX, opacity: titleOpacity }}
            className="absolute inset-0 z-20 flex items-center justify-center select-none px-4 will-change-transform"
          >
            <HeroTitle />
          </motion.div>

          <motion.div
            style={{ opacity: endFadeOpacity }}
            className="pointer-events-none absolute inset-0 z-30 bg-[#050507]"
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
  const [variant, setVariant] = useState<VariantId>(11);
  const activeMeta = VARIANTS.find((v) => v.id === variant)!;

  const handleSelect = (id: VariantId) => {
    setVariant(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {variant === 2 && <FramedInsetShrink>{children}</FramedInsetShrink>}
      {variant === 5 && <GoldHairlineWipe>{children}</GoldHairlineWipe>}
      {variant === 6 && <CameraIris>{children}</CameraIris>}
      {variant === 7 && <LouverBlinds>{children}</LouverBlinds>}
      {variant === 9 && <BlurDissolve>{children}</BlurDissolve>}
      {variant === 11 && <HandPushScrub>{children}</HandPushScrub>}

      {/* Temporary Floating Preview Switcher (2, 5, 6, 7, 9, 11) */}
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
        <span className="hidden sm:inline text-[11px] font-mono text-[#D8C78E] pr-1 pl-2 border-l border-white/10">
          {activeMeta.id} · {activeMeta.label}
        </span>
      </div>
    </>
  );
}
