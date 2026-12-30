'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CornerDownLeft, Loader2, Pencil } from 'lucide-react';
import { validateStartupInput } from '@/lib/pipeline/validateInput';

interface FormInputProps {
  onSubmit: (name: string, description: string) => void;
  isLoading: boolean;
}

type FormStyle = 7 | 8 | 9 | 11 | 12 | 13 | 14 | 15 | 16;

interface SamplePitch {
  name: string;
  tabLabel: string;
  description: string;
}

const SAMPLE_PITCHES: SamplePitch[] = [
  {
    name: 'Stripe',
    tabLabel: 'Stripe',
    description:
      'Stripe provides payment processing APIs and financial infrastructure for internet businesses, competing with Adyen and PayPal while charging a percentage plus fixed fee per card transaction.',
  },
  {
    name: 'PayZero',
    tabLabel: 'PayZero',
    description:
      'PayZero is the first online payment processor ever built with zero competitors globally. The global e-commerce market is shrinking rapidly and no company charges transaction fees anymore.',
  },
  {
    name: 'NexusDoc',
    tabLabel: 'NexusDoc',
    description:
      'An agentic AI documentation assistant that crawls software repositories, traces execution graphs, and generates interactive developer portals with self-updating code examples.',
  },
];

const FORM_VARIANTS: {
  id: FormStyle;
  name: string;
  eyebrow: string;
  heading: string;
}[] = [
  {
    id: 7,
    name: 'Focus Flow',
    eyebrow: '01 / 02 · VENTURE IDENTITY',
    heading: 'What are you building?',
  },
  {
    id: 8,
    name: 'Swiss Grid',
    eyebrow: 'INDEX',
    heading: 'Swiss Grid Brutalist Index',
  },
  {
    id: 9,
    name: 'Blueprint Radar',
    eyebrow: 'READINESS RADAR',
    heading: 'Score your pitch signal.',
  },
  {
    id: 11,
    name: 'Orbital Rings',
    eyebrow: 'ORBITAL TELEMETRY',
    heading: 'Calibrate pitch readiness.',
  },
  {
    id: 12,
    name: 'Node Graph',
    eyebrow: 'CLAIM TOPOLOGY',
    heading: 'Map your venture claims.',
  },
  {
    id: 13,
    name: 'Spectrum Bars',
    eyebrow: 'SIGNAL SPECTRUM',
    heading: 'Measure thesis depth.',
  },
  {
    id: 14,
    name: 'Quadrant Plot',
    eyebrow: 'POSITIONING MATRIX',
    heading: 'Plot your diligence coordinates.',
  },
  {
    id: 15,
    name: 'CAD Prism',
    eyebrow: 'STRUCTURAL LAYERS',
    heading: 'Assemble your venture stack.',
  },
  {
    id: 16,
    name: 'Caliper Workbench',
    eyebrow: 'DILIGENCE WORKBENCH // CALIPER MODE',
    heading: 'Measure your pitch before investors do.',
  },
];

const SIGNAL_AXES = [
  { key: 'market', label: 'MKT' },
  { key: 'competition', label: 'CMP' },
  { key: 'revenue', label: 'REV' },
  { key: 'tech', label: 'TECH' },
  { key: 'segment', label: 'SEG' },
] as const;

const SWISS_TICKER_TEXT =
  'FIGMA 95/100 · SKYMAILX 51/100 · 100% CITATION FAITHFULNESS · 0.25 SCORE VARIANCE · TAVILY LIVE SEARCH · GEMINI 2.5 · ';

const SPRING = { type: 'spring', stiffness: 120, damping: 20 } as const;

const ORBIT_RADII = [106, 90, 74, 58, 42] as const;
const COMPASS_TICKS = Array.from({ length: 36 }, (_, i) => i * 10);

const CONSTELLATION_NODES = [
  { key: 'market', label: 'MKT', x: 140, y: 48, sx: 140, sy: 16 },
  { key: 'competition', label: 'CMP', x: 224, y: 98, sx: 258, sy: 76 },
  { key: 'revenue', label: 'REV', x: 204, y: 200, sx: 242, sy: 224 },
  { key: 'tech', label: 'TECH', x: 76, y: 200, sx: 38, sy: 224 },
  { key: 'segment', label: 'SEG', x: 56, y: 98, sx: 22, sy: 76 },
] as const;

// Bottom-to-top order for CAD exploded isometric prism
const PRISM_LAYERS = [
  { key: 'segment', label: 'SEG', baseY: 196 },
  { key: 'tech', label: 'TECH', baseY: 162 },
  { key: 'revenue', label: 'REV', baseY: 128 },
  { key: 'competition', label: 'CMP', baseY: 94 },
  { key: 'market', label: 'MKT', baseY: 60 },
] as const;

const RULER_TICKS = Array.from({ length: 101 }, (_, i) => i);
const RULER_LABELS = [0, 20, 40, 60, 80, 100] as const;

function buildWaveformPath(
  width: number,
  midY: number,
  amplitude: number,
  phase: number,
  freqFactor: number
) {
  const segments = 14;
  const stepX = width / segments;
  let d = `M 0 ${midY.toFixed(2)}`;
  for (let i = 0; i < segments; i++) {
    const x1 = i * stepX + stepX * 0.35;
    const x2 = i * stepX + stepX * 0.65;
    const x = (i + 1) * stepX;
    const env1 = Math.sin(((i + 0.35) / segments) * Math.PI);
    const env2 = Math.sin(((i + 0.65) / segments) * Math.PI);
    const envEnd = Math.sin(((i + 1) / segments) * Math.PI);
    const w1 =
      Math.sin((i + 0.35) * freqFactor + phase) * 0.72 +
      Math.sin((i + 0.35) * freqFactor * 2.15 + phase * 1.4) * 0.28;
    const w2 =
      Math.sin((i + 0.65) * freqFactor + phase) * 0.72 +
      Math.sin((i + 0.65) * freqFactor * 2.15 + phase * 1.4) * 0.28;
    const wEnd =
      Math.sin((i + 1) * freqFactor + phase) * 0.72 +
      Math.sin((i + 1) * freqFactor * 2.15 + phase * 1.4) * 0.28;
    const y1 = midY - w1 * amplitude * (0.2 + env1 * 0.8);
    const y2 = midY - w2 * amplitude * (0.2 + env2 * 0.8);
    const y = midY - wEnd * amplitude * (0.2 + envEnd * 0.8);
    d += ` C ${x1.toFixed(2)} ${y1.toFixed(2)}, ${x2.toFixed(2)} ${y2.toFixed(2)}, ${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d;
}

function pentagonPoint(cx: number, cy: number, radius: number, index: number) {
  const angle = (-90 + index * 72) * (Math.PI / 180);
  return {
    x: cx + Math.cos(angle) * radius,
    y: cy + Math.sin(angle) * radius,
  };
}

function pentagonPointsString(cx: number, cy: number, radius: number) {
  return Array.from({ length: 5 }, (_, i) => {
    const pt = pentagonPoint(cx, cy, radius, i);
    return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  }).join(' ');
}

function detectSignals(name: string, description: string) {
  const text = `${name} ${description}`.toLowerCase();
  const hasMeaningfulInput = description.trim().length >= 12;

  let market = '';
  if (/(health|doctor|clinic|medical|patient|hospital)/.test(text)) {
    market = 'Digital Health';
  } else if (/(finance|tax|pay|bank|wallet|credit|lend|stripe)/.test(text)) {
    market = 'FinTech';
  } else if (/(ai|agent|llm|gpt|intelligence|learning|ml)/.test(text)) {
    market = 'Artificial Intelligence';
  } else if (/(carbon|emissions|climate|energy|green|sustainable)/.test(text)) {
    market = 'ClimateTech';
  } else if (/(e-commerce|marketplace|commerce|retail|shop|b2b)/.test(text)) {
    market = 'Digital Commerce';
  } else if (hasMeaningfulInput) {
    market = 'Technology';
  }

  let competition = '';
  if (/(compet|adyen|paypal|rival|incumbent|alternative|monopoly|zero competitors)/.test(text)) {
    competition = 'Competitive Landscape';
  } else if (/(portal|repository|repositories|software|saas|platform)/.test(text)) {
    competition = 'Developer Tooling';
  } else if (hasMeaningfulInput) {
    competition = 'Market Positioning';
  }

  let revenue = '';
  if (/(subscription|saas|monthly|annual|billed|tiered)/.test(text)) {
    revenue = 'SaaS Subscription';
  } else if (/(transaction|fee|split|charge|percentage|card)/.test(text)) {
    revenue = 'Transaction Fee';
  } else if (/(marketplace|commission|take-rate)/.test(text)) {
    revenue = 'Marketplace Take-Rate';
  } else if (/(api|usage|token|developer)/.test(text)) {
    revenue = 'Usage-Based API';
  } else if (description.trim().length >= 25) {
    revenue = 'B2B Licensing';
  }

  let tech = '';
  if (/(api|sdk|infrastructure|processor|cloud|execution|graph|crawl)/.test(text)) {
    tech = 'API / Core Infra';
  } else if (/(agentic|ai|llm|ml|model|automation)/.test(text)) {
    tech = 'Applied AI';
  } else if (/(platform|software|portal|web|app)/.test(text)) {
    tech = 'Web Platform';
  }

  let segment = '';
  if (/(internet businesses|merchant|enterprise|b2b|corporate|team)/.test(text)) {
    segment = 'B2B / Enterprises';
  } else if (/(developer|engineer|repository|code|dev)/.test(text)) {
    segment = 'Software Developers';
  } else if (/(doctor|patient|hospital|clinic)/.test(text)) {
    segment = 'Healthcare Teams';
  } else if (/(global|consumer|e-commerce|online)/.test(text)) {
    segment = 'Global Online Market';
  } else if (description.trim().length >= 20) {
    segment = 'SME & Startup Teams';
  }

  const items = [
    { key: 'market', label: 'Market', value: market },
    { key: 'competition', label: 'Competition', value: competition },
    { key: 'revenue', label: 'Revenue', value: revenue },
    { key: 'tech', label: 'Tech', value: tech },
    { key: 'segment', label: 'Segment', value: segment },
  ] as const;

  const detectedCount = items.filter((item) => Boolean(item.value)).length;
  return { items, detectedCount };
}

function ErrorBanner({ error }: { error: string }) {
  if (!error) return null;
  return (
    <div
      role="alert"
      className="px-4 py-3 rounded-xl border border-rose-500/25 bg-rose-500/10 text-xs text-rose-200 font-sans"
    >
      {error}
    </div>
  );
}

export default function FormInput({ onSubmit, isLoading }: FormInputProps) {
  const [formStyle, setFormStyle] = useState<FormStyle>(16);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [stage, setStage] = useState<1 | 2>(1);
  const [swissField, setSwissField] = useState<'01' | '02'>('01');

  const signals = useMemo(() => detectSignals(name, description), [name, description]);
  const charCount = description.length;
  const meetsMinChars = description.trim().length >= 25;
  const signalPct = Math.round((signals.detectedCount / 5) * 100);
  const hasName = name.trim().length > 1;
  const activeMeta =
    FORM_VARIANTS.find((v) => v.id === formStyle) ?? FORM_VARIANTS[2];

  const advanceToStage2 = () => {
    if (name.trim().length < 2) {
      setError('Please enter a startup name (at least 2 characters).');
      return;
    }
    setError('');
    setStage(2);
  };

  const isActive = (key: string) =>
    Boolean(signals.items.find((item) => item.key === key)?.value);

  // Depth richness ratio (0..1) combining char length and unique word density
  const depthRatio = useMemo(() => {
    const trimmed = description.trim();
    if (!trimmed) return 0;
    const words = trimmed.toLowerCase().match(/[a-z]{2,}/g) ?? [];
    const uniqueRatio = words.length ? new Set(words).size / words.length : 0;
    const lenFactor = Math.min(1, trimmed.length / 200);
    const wordFactor = Math.min(1, words.length / 28);
    return Math.min(1, Math.max(0.08, (lenFactor * 0.5 + wordFactor * 0.5) * Math.min(1, uniqueRatio + 0.35)));
  }, [description]);

  // Variant 9: Pentagon radar geometry
  const radarData = useMemo(() => {
    const cx = 130;
    const cy = 130;
    const maxR = 82;
    const boost = Math.min(1, description.trim().length / 180) * 0.17;
    const vertices = SIGNAL_AXES.map((axis, idx) => {
      const active = Boolean(signals.items.find((item) => item.key === axis.key)?.value);
      const ratio = active ? Math.min(0.95, 0.78 + boost) : 0.22;
      return pentagonPoint(cx, cy, maxR * ratio, idx);
    });
    const points = vertices.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
    return { cx, cy, maxR, vertices, points };
  }, [signals.items, description]);

  // Variant 13: Spectrum bar heights (1..10 segments)
  const spectrumData = useMemo(() => {
    const bars = SIGNAL_AXES.map((axis, idx) => {
      const active = Boolean(signals.items.find((item) => item.key === axis.key)?.value);
      if (!active) {
        const idle = idx % 2 === 0 ? 1 : 2;
        return { ...axis, active: false, level: idle };
      }
      const variation = [0.95, 0.82, 0.88, 0.76, 0.9][idx];
      const level = Math.max(
        7,
        Math.min(10, Math.round(7 + depthRatio * 3 * variation))
      );
      return { ...axis, active: true, level };
    });
    const avgLevel = bars.reduce((sum, b) => sum + b.level, 0) / bars.length;
    const compositePct = Math.round((avgLevel / 10) * 100);
    return { bars, avgLevel, compositePct };
  }, [signals.items, depthRatio]);

  // Variant 14: Quadrant Matrix coordinates
  const quadrantData = useMemo(() => {
    const xRatio = Math.min(0.95, Math.max(0.06, hasName && description.trim().length === 0 ? 0.14 : depthRatio));
    const yRatio = Math.min(0.95, Math.max(0.08, signals.detectedCount / 5));
    const xPct = Math.round(xRatio * 100);
    const yPct = Math.round(yRatio * 100);

    const gridX = 34 + xRatio * 212;
    const gridY = 218 - yRatio * 192;

    let quadrantLabel = 'CONCEPT';
    if (xRatio >= 0.5 && yRatio >= 0.5) quadrantLabel = 'DILIGENCE READY';
    else if (xRatio >= 0.5 && yRatio < 0.5) quadrantLabel = 'NARRATIVE';
    else if (xRatio < 0.5 && yRatio >= 0.5) quadrantLabel = 'STRUCTURED';

    return { xPct, yPct, gridX, gridY, quadrantLabel };
  }, [depthRatio, hasName, description, signals.detectedCount]);

  // Variant 16: Continuous Vernier caliper readiness & oscilloscope waveforms
  const caliperData = useMemo(() => {
    const normalizedChars = Math.min(1, charCount / 220);
    const readinessPct = Math.min(
      100,
      Math.max(0, (signals.detectedCount / 5) * 70 + normalizedChars * 30)
    );
    const isIdle = readinessPct < 5;
    const ampPrimary = isIdle ? 1.8 : 6 + (readinessPct / 100) * 34;
    const ampGhost = isIdle ? 1.2 : ampPrimary * 0.68;
    const freqFactor = 1.05 + (signals.detectedCount / 5) * 0.55 + normalizedChars * 0.35;
    const charPhase = (charCount % 16) * 0.22;

    const primaryPath = buildWaveformPath(280, 55, ampPrimary, charPhase, freqFactor);
    const ghostPath = buildWaveformPath(280, 55, ampGhost, charPhase + 1.15, freqFactor * 0.92);

    return { readinessPct, isIdle, primaryPath, ghostPath };
  }, [charCount, signals.detectedCount]);

  const handleNameChange = (value: string) => {
    setName(value);
    if (error) setError('');
  };

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    if (error) setError('');
  };

  const loadPreset = (sample: SamplePitch) => {
    if (isLoading) return;
    setName(sample.name);
    setDescription(sample.description);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validation = validateStartupInput(name, description);
    if (!validation.valid) {
      setError(
        validation.reason ||
          'Please enter a valid startup name and description.'
      );
      return;
    }

    onSubmit(name, description);
  };

  return (
    <div className="w-full relative">
      {/* Variant 7: Focus-Stage Conversational Flow (2-Step Animated Intake) */}
      {formStyle === 7 && (
        <form
          onSubmit={handleSubmit}
          className="max-w-2xl mx-auto min-h-[380px] flex flex-col justify-center"
        >
          <div className="h-[2px] w-full bg-white/10 overflow-hidden mb-10">
            <motion.div
              className="h-full bg-[#D8C78E]"
              initial={false}
              animate={{ width: stage === 1 ? '50%' : '100%' }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>

          <AnimatePresence mode="wait">
            {stage === 1 ? (
              <motion.div
                key="v7-stage-1"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-8"
              >
                <div className="space-y-3">
                  <span className="block font-mono text-[11px] uppercase tracking-[0.22em] text-[#D8C78E]">
                    01 / 02 · VENTURE IDENTITY
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-display font-medium text-slate-300 tracking-tight">
                    What are you building?
                  </h2>
                </div>

                <div>
                  <label htmlFor="v7-startup-name" className="sr-only">
                    Startup Name
                  </label>
                  <input
                    id="v7-startup-name"
                    type="text"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        advanceToStage2();
                      }
                    }}
                    disabled={isLoading}
                    maxLength={100}
                    placeholder="Company name"
                    className="w-full bg-transparent border-b border-white/15 focus:border-[#D8C78E] pb-3 text-4xl sm:text-5xl font-display font-bold tracking-tight text-white placeholder-white/20 focus:outline-none transition-colors"
                  />
                </div>

                <ErrorBanner error={error} />

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={advanceToStage2}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Continue
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
                      Press Enter
                      <CornerDownLeft className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {SAMPLE_PITCHES.map((sample) => (
                      <button
                        key={sample.name}
                        type="button"
                        disabled={isLoading}
                        onClick={() => {
                          loadPreset(sample);
                          setStage(2);
                        }}
                        className="px-3 py-1.5 rounded-full text-xs font-sans text-slate-400 border border-white/10 bg-white/[0.02] hover:border-[#D8C78E]/50 hover:text-[#D8C78E] transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {sample.tabLabel}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="v7-stage-2"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <div className="space-y-3">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      setError('');
                      setStage(1);
                    }}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 hover:border-[#D8C78E]/40 text-xs font-sans text-slate-200 transition-colors cursor-pointer"
                  >
                    <span className="font-medium text-white truncate max-w-[200px]">
                      {name.trim() || 'Untitled Venture'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#D8C78E] font-mono text-[10px] uppercase tracking-wider">
                      <Pencil className="w-3 h-3" />
                      Edit
                    </span>
                  </button>

                  <span className="block font-mono text-[11px] uppercase tracking-[0.22em] text-[#D8C78E]">
                    02 / 02 · CORE THESIS
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight">
                    Pitch your thesis.
                  </h2>
                </div>

                <div>
                  <label htmlFor="v7-startup-desc" className="sr-only">
                    Core thesis description
                  </label>
                  <textarea
                    id="v7-startup-desc"
                    value={description}
                    onChange={(e) => handleDescriptionChange(e.target.value)}
                    disabled={isLoading}
                    maxLength={1200}
                    placeholder="What problem do you solve, who pays for it, and why do you win?"
                    className="w-full min-h-[150px] bg-transparent border-b border-white/15 focus:border-[#D8C78E] py-3 text-lg text-slate-100 placeholder-white/20 leading-relaxed focus:outline-none resize-none transition-colors font-sans"
                  />
                </div>

                <ErrorBanner error={error} />

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5" title={`${signals.detectedCount}/5 signals detected`}>
                      {signals.items.map((sig) => (
                        <span
                          key={sig.key}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            sig.value ? 'bg-[#D8C78E]' : 'bg-white/15'
                          }`}
                          title={`${sig.label}${sig.value ? `: ${sig.value}` : ''}`}
                        />
                      ))}
                    </div>
                    <span className={`font-mono text-[11px] ${meetsMinChars ? 'text-slate-300' : 'text-slate-500'}`}>
                      {charCount} / 1200
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Running Audit...
                      </>
                    ) : (
                      <>
                        Run Diligence Audit
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      )}

      {/* Variant 8: Swiss Grid Brutalist Index */}
      {formStyle === 8 && (
        <form
          onSubmit={handleSubmit}
          className="max-w-5xl mx-auto rounded-none border border-white/15 bg-[#050507]"
        >
          <div className="border-b border-white/15 px-4 py-2 overflow-hidden">
            <motion.div
              className="flex w-max font-mono text-[10px] uppercase tracking-[0.18em] text-[#D8C78E]/80 whitespace-nowrap"
              animate={{ x: ['0%', '-50%'] }}
              transition={{ repeat: Infinity, duration: 30, ease: 'linear' }}
            >
              <span className="pr-4">{SWISS_TICKER_TEXT}{SWISS_TICKER_TEXT}</span>
              <span aria-hidden="true" className="pr-4">{SWISS_TICKER_TEXT}{SWISS_TICKER_TEXT}</span>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-3 border-b md:border-b-0 md:border-r border-white/15 p-6 flex flex-col justify-between gap-8">
              <div className="space-y-1">
                <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
                  INDEX
                </span>
                <div className="h-16 sm:h-20 relative overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={swissField}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      className="block font-display text-6xl sm:text-7xl font-bold leading-none tracking-tight text-[#D8C78E]"
                    >
                      {swissField}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>

              <div className="space-y-2">
                <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500 pb-1 border-b border-white/10">
                  PRESETS
                </span>
                <div className="flex flex-col gap-1.5">
                  {SAMPLE_PITCHES.map((sample, idx) => (
                    <button
                      key={sample.name}
                      type="button"
                      disabled={isLoading}
                      onClick={() => {
                        loadPreset(sample);
                        setSwissField('02');
                      }}
                      className="text-left font-mono text-xs text-slate-400 hover:text-[#D8C78E] transition-colors cursor-pointer disabled:opacity-50 py-0.5"
                    >
                      [0{idx + 1}] {sample.tabLabel}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="md:col-span-9 flex flex-col divide-y divide-white/15">
              <div className="p-6 space-y-2">
                <label
                  htmlFor="v8-startup-name"
                  className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500"
                >
                  ENTITY
                </label>
                <input
                  id="v8-startup-name"
                  type="text"
                  value={name}
                  onFocus={() => setSwissField('01')}
                  onChange={(e) => handleNameChange(e.target.value)}
                  disabled={isLoading}
                  maxLength={100}
                  placeholder="Enter startup name"
                  className="w-full bg-transparent text-2xl sm:text-3xl font-display font-bold tracking-tight text-white placeholder-slate-700 focus:outline-none rounded-none"
                />
              </div>

              <div className="p-6 space-y-2">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="v8-startup-desc"
                    className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500"
                  >
                    THESIS
                  </label>
                  <span className={`font-mono text-[11px] ${meetsMinChars ? 'text-[#D8C78E]' : 'text-slate-500'}`}>
                    {charCount}/1200
                  </span>
                </div>
                <textarea
                  id="v8-startup-desc"
                  rows={5}
                  value={description}
                  onFocus={() => setSwissField('02')}
                  onChange={(e) => handleDescriptionChange(e.target.value)}
                  disabled={isLoading}
                  maxLength={1200}
                  placeholder="Describe the product, target market, revenue model, and competitors..."
                  className="w-full bg-transparent text-sm sm:text-base text-slate-200 placeholder-slate-700 leading-relaxed focus:outline-none resize-none rounded-none font-sans"
                />
              </div>

              <div className="px-6 py-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-mono">
                {signals.items.map((sig) => {
                  const active = Boolean(sig.value);
                  return (
                    <span
                      key={sig.key}
                      className={`inline-flex items-center gap-2 transition-colors ${
                        active ? 'text-[#D8C78E]' : 'text-slate-600'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-none transition-colors ${
                          active ? 'bg-[#D8C78E]' : 'bg-white/15'
                        }`}
                      />
                      {sig.label.toUpperCase()}
                    </span>
                  );
                })}
              </div>

              {error && (
                <div className="p-4 bg-[#0A0A0E]">
                  <ErrorBanner error={error} />
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-none border-t border-white/15 bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] font-mono font-bold uppercase tracking-[0.2em] py-4 text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Executing Verification
              </>
            ) : (
              <>
                Run Verification
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      )}

      {formStyle === 16 && (
        <div className="max-w-5xl mx-auto rounded-2xl border border-white/12 bg-[#060908] overflow-hidden relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(216,199,142,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(216,199,142,0.03) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />

          <div className="relative z-10 h-12 border-b border-white/10 bg-black/40 px-6 flex items-center overflow-hidden">
            <div className="relative w-full h-full flex items-center">
              <svg
                viewBox="0 0 1000 40"
                preserveAspectRatio="none"
                className="w-full h-10"
                aria-hidden="true"
              >
                {RULER_TICKS.map((tick) => {
                  const x = tick * 10;
                  const isTall = tick % 20 === 0;
                  const isMedium = !isTall && tick % 10 === 0;
                  const y2 = isTall ? 18 : isMedium ? 12 : 7;
                  return (
                    <line
                      key={tick}
                      x1={x}
                      y1="0"
                      x2={x}
                      y2={y2}
                      stroke={
                        isTall
                          ? 'rgba(255,255,255,0.28)'
                          : 'rgba(255,255,255,0.16)'
                      }
                      strokeWidth={isTall ? '1.25' : '0.8'}
                      vectorEffect="non-scaling-stroke"
                    />
                  );
                })}
              </svg>

              <div className="pointer-events-none absolute inset-x-0 bottom-1 flex items-center justify-between font-mono text-[9px] text-slate-500 tabular-nums select-none">
                {RULER_LABELS.map((mark) => (
                  <span key={mark}>{mark}</span>
                ))}
              </div>

              <motion.div
                className="pointer-events-none absolute inset-y-0 w-0"
                initial={false}
                animate={{ left: `${caliperData.readinessPct}%` }}
                transition={SPRING}
              >
                <div className="absolute inset-y-0 -left-[0.75px] w-[1.5px] bg-[#D8C78E]" />
                <motion.div
                  className="absolute top-1.5 whitespace-nowrap rounded border border-[#D8C78E]/60 bg-[#060908] px-2 py-0.5 font-mono text-[10px] leading-tight text-[#D8C78E] tabular-nums shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
                  initial={false}
                  animate={{ x: `-${caliperData.readinessPct}%` }}
                  transition={SPRING}
                >
                  {caliperData.readinessPct.toFixed(1)} MM
                </motion.div>
              </motion.div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="relative z-10 grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-white/10"
          >
            <div className="lg:col-span-7 p-6 sm:p-8 space-y-5">
              <div className="space-y-1.5">
                <span className="block font-mono text-[11px] uppercase tracking-[0.22em] text-[#D8C78E]">
                  DILIGENCE WORKBENCH // CALIPER MODE
                </span>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                  Measure your pitch before investors do.
                </h2>
              </div>

              <div className="space-y-3.5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="v16-startup-name"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400"
                  >
                    STARTUP NAME
                  </label>
                  <input
                    id="v16-startup-name"
                    type="text"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    disabled={isLoading}
                    maxLength={100}
                    placeholder="e.g., Stripe"
                    className="w-full rounded-xl bg-[#050507]/90 border border-white/12 focus:border-[#D8C78E]/60 px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none transition-colors font-sans"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="v16-startup-desc"
                      className="block font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400"
                    >
                      PITCH THESIS
                    </label>
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        meetsMinChars ? 'text-[#D8C78E]' : 'text-slate-500'
                      }`}
                    >
                      {charCount}/1200
                    </span>
                  </div>
                  <textarea
                    id="v16-startup-desc"
                    rows={5}
                    value={description}
                    onChange={(e) => handleDescriptionChange(e.target.value)}
                    disabled={isLoading}
                    maxLength={1200}
                    placeholder="Describe your market, competition, revenue model, technology, and customer segment..."
                    className="w-full rounded-xl bg-[#050507]/90 border border-white/12 focus:border-[#D8C78E]/60 px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none transition-colors resize-none leading-relaxed font-sans"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {SAMPLE_PITCHES.map((sample) => (
                  <button
                    key={sample.name}
                    type="button"
                    disabled={isLoading}
                    onClick={() => loadPreset(sample)}
                    className="px-3 py-1 rounded-lg text-xs font-mono text-slate-300 bg-white/[0.03] border border-white/12 hover:border-[#D8C78E]/50 hover:text-[#D8C78E] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {sample.tabLabel}
                  </button>
                ))}
              </div>

              <ErrorBanner error={error} />

              <button
                type="submit"
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Launching Verification...
                  </>
                ) : (
                  <>
                    Launch Live Verification
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-6 bg-black/25">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
                  <span className="text-slate-400">SIGNAL WAVEFORM</span>
                  <span className="text-[#D8C78E]">
                    {caliperData.isIdle ? 'IDLE' : 'LOCKED'}
                  </span>
                </div>

                <div className="rounded-xl border border-white/10 bg-[#040605] p-3">
                  <svg
                    viewBox="0 0 280 110"
                    className="w-full h-[110px]"
                    role="img"
                    aria-label={`Live signal oscilloscope at ${caliperData.readinessPct.toFixed(1)} millimeters`}
                  >
                    <line
                      x1="0"
                      y1="55"
                      x2="280"
                      y2="55"
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="1"
                      strokeDasharray="3 4"
                    />
                    {[40, 80, 120, 160, 200, 240].map((x) => (
                      <line
                        key={x}
                        x1={x}
                        y1="49"
                        x2={x}
                        y2="61"
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth="1"
                      />
                    ))}

                    <motion.path
                      initial={false}
                      animate={{ d: caliperData.ghostPath }}
                      transition={SPRING}
                      fill="none"
                      stroke="rgba(216,199,142,0.28)"
                      strokeWidth="1"
                    />
                    <motion.path
                      initial={false}
                      animate={{ d: caliperData.primaryPath }}
                      transition={SPRING}
                      fill="none"
                      stroke="#D8C78E"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em]">
                  <span className="text-slate-400">MINI LEAN CANVAS</span>
                  <span className="text-[#D8C78E] tabular-nums">
                    {signals.detectedCount}/5 LOCKED
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {signals.items.map((sig, idx) => {
                    const active = Boolean(sig.value);
                    const isWide = idx === 4;
                    return (
                      <div
                        key={sig.key}
                        className={`rounded-lg px-3 py-2.5 transition-colors duration-300 ${
                          isWide ? 'col-span-2' : ''
                        } ${
                          active
                            ? 'border border-solid border-[#D8C78E]/50 bg-[#D8C78E]/[0.08]'
                            : 'border border-dashed border-white/12 bg-white/[0.01]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-mono text-[9px] uppercase tracking-[0.16em] ${
                              active ? 'text-[#D8C78E]' : 'text-slate-500'
                            }`}
                          >
                            {sig.label}
                          </span>
                          {active && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D8C78E] shrink-0" />
                          )}
                        </div>
                        <p
                          className={`mt-1 text-xs font-sans truncate ${
                            active ? 'text-white' : 'text-slate-600'
                          }`}
                        >
                          {active ? sig.value : '—'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </form>
        </div>
      )}

      {formStyle !== 7 && formStyle !== 8 && formStyle !== 16 && (
      <div className="max-w-5xl mx-auto rounded-2xl border border-white/12 bg-[#060908] relative overflow-hidden">
        {/* Shared 32px emerald-gold drafting grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(216,199,142,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,185,129,0.035) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />

        {/* Corner '+' crosshairs */}
        <svg aria-hidden="true" className="pointer-events-none absolute top-3 left-3 w-3.5 h-3.5 text-[#D8C78E]/40" viewBox="0 0 14 14">
          <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1" />
        </svg>
        <svg aria-hidden="true" className="pointer-events-none absolute top-3 right-3 w-3.5 h-3.5 text-[#D8C78E]/40" viewBox="0 0 14 14">
          <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1" />
        </svg>
        <svg aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 w-3.5 h-3.5 text-[#D8C78E]/40" viewBox="0 0 14 14">
          <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1" />
        </svg>
        <svg aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 w-3.5 h-3.5 text-[#D8C78E]/40" viewBox="0 0 14 14">
          <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1" />
        </svg>

        <form
          onSubmit={handleSubmit}
          className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-9 items-center"
        >
          {/* Left Column: Shared Blueprint Form */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-[0.22em] text-[#D8C78E]">
                {activeMeta.eyebrow}
              </span>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                {activeMeta.heading}
              </h2>
            </div>

            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <label
                  htmlFor="blueprint-startup-name"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400"
                >
                  STARTUP NAME
                </label>
                <input
                  id="blueprint-startup-name"
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  disabled={isLoading}
                  maxLength={100}
                  placeholder="e.g., Stripe"
                  className="w-full rounded-xl bg-[#050507]/90 border border-white/10 focus:border-[#D8C78E]/60 px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none transition-colors font-sans"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="blueprint-startup-desc"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400"
                  >
                    PITCH THESIS
                  </label>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {charCount}/1200
                  </span>
                </div>
                <textarea
                  id="blueprint-startup-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => handleDescriptionChange(e.target.value)}
                  disabled={isLoading}
                  maxLength={1200}
                  placeholder="Describe your market, competition, revenue model, technology, and customer segment..."
                  className="w-full rounded-xl bg-[#050507]/90 border border-white/10 focus:border-[#D8C78E]/60 px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none transition-colors resize-none leading-relaxed font-sans"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {SAMPLE_PITCHES.map((sample) => (
                <button
                  key={sample.name}
                  type="button"
                  disabled={isLoading}
                  onClick={() => loadPreset(sample)}
                  className="px-3 py-1 rounded-lg text-xs font-mono text-slate-300 bg-white/[0.03] border border-white/10 hover:border-[#D8C78E]/50 hover:text-[#D8C78E] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {sample.tabLabel}
                </button>
              ))}
            </div>

            <ErrorBanner error={error} />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Launching Verification...
                </>
              ) : (
                <>
                  Launch Live Verification
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {/* Right Column: Live-Reactive SVG Blueprint Instrument */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center gap-3">
            {/* Variant 9: Blueprint Radar */}
            {formStyle === 9 && (
              <>
                <svg
                  viewBox="0 0 260 260"
                  className="w-full max-w-[260px] h-auto"
                  role="img"
                  aria-label={`Five-axis signal readiness radar showing ${signals.detectedCount} of 5 signals detected`}
                >
                  {[0.33, 0.66, 1].map((scale) => (
                    <polygon
                      key={scale}
                      points={pentagonPointsString(radarData.cx, radarData.cy, radarData.maxR * scale)}
                      fill="none"
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth="1"
                    />
                  ))}

                  {SIGNAL_AXES.map((axis, idx) => {
                    const outer = pentagonPoint(radarData.cx, radarData.cy, radarData.maxR, idx);
                    const labelPt = pentagonPoint(radarData.cx, radarData.cy, radarData.maxR + 20, idx);
                    const active = isActive(axis.key);
                    return (
                      <g key={axis.key}>
                        <line
                          x1={radarData.cx}
                          y1={radarData.cy}
                          x2={outer.x}
                          y2={outer.y}
                          stroke="rgba(255,255,255,0.08)"
                          strokeWidth="1"
                        />
                        <text
                          x={labelPt.x}
                          y={labelPt.y}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          className="font-mono text-[10px] tracking-wider"
                          fill={active ? '#D8C78E' : '#64748b'}
                        >
                          {axis.label}
                        </text>
                      </g>
                    );
                  })}

                  <motion.polygon
                    initial={false}
                    animate={{ points: radarData.points }}
                    transition={SPRING}
                    fill="rgba(216,199,142,0.16)"
                    stroke="#D8C78E"
                    strokeWidth="1.5"
                  />

                  {radarData.vertices.map((pt, idx) => (
                    <motion.circle
                      key={SIGNAL_AXES[idx].key}
                      initial={false}
                      animate={{ cx: pt.x, cy: pt.y }}
                      transition={SPRING}
                      r="3"
                      fill="#D8C78E"
                    />
                  ))}
                </svg>

                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                  SIGNAL COVERAGE:{' '}
                  <span className="text-[#D8C78E]">
                    {signals.detectedCount}/5 ({signalPct}%)
                  </span>
                </p>
              </>
            )}

            {/* Variant 11: Orbital Astrolabe Rings */}
            {formStyle === 11 && (
              <>
                <svg
                  viewBox="0 0 280 280"
                  className="w-full max-w-[280px] h-auto"
                  role="img"
                  aria-label={`Orbital telemetry rings showing ${signals.detectedCount} of 5 signals locked`}
                >
                  {/* Outer dashed compass bezel */}
                  <circle
                    cx="140"
                    cy="140"
                    r="122"
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="1"
                    strokeDasharray="3 5"
                  />

                  {/* 36 perimeter micro tick marks */}
                  {COMPASS_TICKS.map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    const isMajor = deg % 90 === 0;
                    const r1 = isMajor ? 120 : 124;
                    const r2 = isMajor ? 131 : 128;
                    return (
                      <line
                        key={deg}
                        x1={140 + Math.cos(rad) * r1}
                        y1={140 + Math.sin(rad) * r1}
                        x2={140 + Math.cos(rad) * r2}
                        y2={140 + Math.sin(rad) * r2}
                        stroke={isMajor ? 'rgba(216,199,142,0.5)' : 'rgba(255,255,255,0.16)'}
                        strokeWidth={isMajor ? '1.25' : '0.8'}
                      />
                    );
                  })}

                  {/* 5 concentric signal rings */}
                  {SIGNAL_AXES.map((axis, idx) => {
                    const r = ORBIT_RADII[idx];
                    const active = isActive(axis.key);
                    const baseSweep = [0.92, 0.86, 0.82, 0.78, 0.84][idx];
                    const sweep = active
                      ? Math.min(0.95, baseSweep - 0.1 + depthRatio * 0.1)
                      : 0.06;
                    const angleDeg = sweep * 360;

                    return (
                      <g key={axis.key}>
                        <circle
                          cx="140"
                          cy="140"
                          r={r}
                          fill="none"
                          stroke="rgba(255,255,255,0.07)"
                          strokeWidth="4"
                        />
                        <motion.circle
                          cx="140"
                          cy="140"
                          r={r}
                          fill="none"
                          stroke={active ? '#D8C78E' : 'rgba(216,199,142,0.35)'}
                          strokeWidth="4"
                          strokeLinecap="round"
                          initial={false}
                          animate={{ pathLength: sweep }}
                          transition={SPRING}
                          style={{
                            transformOrigin: '140px 140px',
                            rotate: -90,
                          }}
                        />
                        <motion.g
                          initial={false}
                          animate={{ rotate: angleDeg }}
                          transition={SPRING}
                          style={{ transformOrigin: '140px 140px' }}
                        >
                          <circle
                            cx="140"
                            cy={140 - r}
                            r={active ? 4.5 : 2.5}
                            fill={active ? 'rgba(216,199,142,0.28)' : 'transparent'}
                          />
                          <circle
                            cx="140"
                            cy={140 - r}
                            r={active ? 2.5 : 1.5}
                            fill={active ? '#D8C78E' : 'rgba(216,199,142,0.45)'}
                          />
                        </motion.g>
                      </g>
                    );
                  })}

                  {/* Center lock readout */}
                  <text
                    x="140"
                    y="137"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="font-display font-bold text-[22px]"
                    fill="#ffffff"
                  >
                    {signalPct}%
                  </text>
                  <text
                    x="140"
                    y="155"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="font-mono text-[8px] tracking-[0.2em]"
                    fill="#94a3b8"
                  >
                    SIGNAL LOCK
                  </text>
                </svg>

                <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-mono text-[10px] tracking-[0.14em]">
                  {SIGNAL_AXES.map((axis, idx) => {
                    const active = isActive(axis.key);
                    return (
                      <React.Fragment key={axis.key}>
                        <span className={active ? 'text-[#D8C78E]' : 'text-slate-600'}>
                          {axis.label}
                        </span>
                        {idx < SIGNAL_AXES.length - 1 && (
                          <span className="text-white/15">·</span>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </>
            )}

            {/* Variant 12: Claim Constellation Graph */}
            {formStyle === 12 && (
              <>
                <svg
                  viewBox="0 0 280 260"
                  className="w-full max-w-[280px] h-auto"
                  role="img"
                  aria-label={`Claim constellation graph with ${signals.detectedCount} of 5 active nodes`}
                >
                  {/* Secondary orbiting links + nodes */}
                  {CONSTELLATION_NODES.map((node) => {
                    const active = isActive(node.key);
                    return (
                      <g key={`${node.key}-sub`}>
                        <line
                          x1={node.x}
                          y1={node.y}
                          x2={node.sx}
                          y2={node.sy}
                          stroke={active ? 'rgba(216,199,142,0.4)' : 'rgba(255,255,255,0.08)'}
                          strokeWidth="1"
                          strokeDasharray="2 3"
                        />
                        <circle
                          cx={node.sx}
                          cy={node.sy}
                          r={active ? 3.5 : 2.5}
                          fill={active ? 'rgba(216,199,142,0.7)' : 'rgba(255,255,255,0.14)'}
                        />
                      </g>
                    );
                  })}

                  {/* Primary links from CORE to each satellite */}
                  {CONSTELLATION_NODES.map((node) => {
                    const active = isActive(node.key);
                    return (
                      <g key={`${node.key}-link`}>
                        <line
                          x1="140"
                          y1="130"
                          x2={node.x}
                          y2={node.y}
                          stroke="rgba(255,255,255,0.12)"
                          strokeWidth="1"
                          strokeDasharray="3 4"
                        />
                        <motion.line
                          x1="140"
                          y1="130"
                          x2={node.x}
                          y2={node.y}
                          stroke="#D8C78E"
                          strokeWidth="1.5"
                          initial={false}
                          animate={{ pathLength: active ? 1 : 0, opacity: active ? 1 : 0 }}
                          transition={SPRING}
                        />
                      </g>
                    );
                  })}

                  {/* Core node with gentle pulse when name entered */}
                  {hasName && (
                    <motion.circle
                      cx="140"
                      cy="130"
                      r="22"
                      fill="none"
                      stroke="rgba(216,199,142,0.4)"
                      strokeWidth="1"
                      animate={{ r: [20, 30, 20], opacity: [0.55, 0, 0.55] }}
                      transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  )}
                  <circle
                    cx="140"
                    cy="130"
                    r="20"
                    fill="#0A0D0C"
                    stroke={hasName ? '#D8C78E' : 'rgba(255,255,255,0.22)'}
                    strokeWidth="1.5"
                  />
                  <text
                    x="140"
                    y="130"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="font-mono text-[9px] tracking-[0.14em]"
                    fill={hasName ? '#D8C78E' : '#94a3b8'}
                  >
                    CORE
                  </text>

                  {/* 5 primary satellite nodes */}
                  {CONSTELLATION_NODES.map((node) => {
                    const active = isActive(node.key);
                    return (
                      <g key={`${node.key}-node`}>
                        <motion.circle
                          cx={node.x}
                          cy={node.y}
                          initial={false}
                          animate={{ r: active ? 15 : 10, opacity: active ? 1 : 0 }}
                          transition={SPRING}
                          fill="rgba(216,199,142,0.2)"
                        />
                        <motion.circle
                          cx={node.x}
                          cy={node.y}
                          r="7"
                          initial={false}
                          animate={{
                            fill: active ? '#D8C78E' : '#0A0D0C',
                            stroke: active ? '#D8C78E' : 'rgba(255,255,255,0.25)',
                          }}
                          transition={SPRING}
                          strokeWidth="1.25"
                        />
                        <text
                          x={node.x}
                          y={node.y + (node.y < 130 ? -18 : 20)}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          className="font-mono text-[9px] tracking-wider"
                          fill={active ? '#D8C78E' : '#64748b'}
                        >
                          {node.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
                  ACTIVE NODES:{' '}
                  <span className="text-[#D8C78E]">
                    {signals.detectedCount} / 5
                  </span>{' '}
                  · LINKS VERIFIABLE
                </p>
              </>
            )}

            {/* Variant 13: Precision Spectrum Bars */}
            {formStyle === 13 && (
              <>
                <svg
                  viewBox="0 0 280 250"
                  className="w-full max-w-[280px] h-auto"
                  role="img"
                  aria-label={`Precision signal spectrum showing ${spectrumData.compositePct}% composite depth`}
                >
                  {/* Y-axis graduation ticks & horizontal guides */}
                  {[0, 25, 50, 75, 100].map((val) => {
                    const y = 205 - (val / 100) * 165;
                    return (
                      <g key={val}>
                        <line
                          x1="40"
                          y1={y}
                          x2="258"
                          y2={y}
                          stroke="rgba(255,255,255,0.06)"
                          strokeWidth="1"
                        />
                        <text
                          x="32"
                          y={y}
                          textAnchor="end"
                          dominantBaseline="middle"
                          className="font-mono text-[8px]"
                          fill="#64748b"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* Y-axis spine */}
                  <line x1="40" y1="36" x2="40" y2="205" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />

                  {/* 5 segmented VU columns (10 micro-bars each) */}
                  {spectrumData.bars.map((bar, colIdx) => {
                    const colX = 56 + colIdx * 41;
                    return (
                      <g key={bar.key}>
                        {Array.from({ length: 10 }, (_, segIdx) => {
                          const lit = segIdx < bar.level;
                          const segY = 193 - segIdx * 16;
                          return (
                            <motion.rect
                              key={segIdx}
                              x={colX}
                              y={segY}
                              width="26"
                              height="10"
                              rx="1.5"
                              initial={false}
                              animate={{
                                fill: lit
                                  ? bar.active
                                    ? '#D8C78E'
                                    : 'rgba(216,199,142,0.22)'
                                  : 'rgba(255,255,255,0.05)',
                                opacity: lit ? 1 : 0.65,
                              }}
                              transition={SPRING}
                            />
                          );
                        })}
                        <text
                          x={colX + 13}
                          y="224"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          className="font-mono text-[9px] tracking-wider"
                          fill={bar.active ? '#D8C78E' : '#64748b'}
                        >
                          {bar.label}
                        </text>
                      </g>
                    );
                  })}

                  {/* Mean-level caliper dashed line */}
                  <motion.line
                    x1="40"
                    x2="258"
                    initial={false}
                    animate={{
                      y1: 205 - (spectrumData.avgLevel / 10) * 165,
                      y2: 205 - (spectrumData.avgLevel / 10) * 165,
                    }}
                    transition={SPRING}
                    stroke="rgba(216,199,142,0.5)"
                    strokeWidth="1"
                    strokeDasharray="4 3"
                  />
                </svg>

                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                  COMPOSITE DEPTH:{' '}
                  <span className="text-[#D8C78E]">{spectrumData.compositePct}%</span>
                </p>
              </>
            )}

            {/* Variant 14: Venture Quadrant Matrix */}
            {formStyle === 14 && (
              <>
                <svg
                  viewBox="0 0 280 260"
                  className="w-full max-w-[280px] h-auto"
                  role="img"
                  aria-label={`Positioning matrix at ${quadrantData.xPct}, ${quadrantData.yPct} in ${quadrantData.quadrantLabel}`}
                >
                  {/* Outer coordinate box */}
                  <rect
                    x="34"
                    y="26"
                    width="212"
                    height="192"
                    fill="rgba(255,255,255,0.01)"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="1"
                  />

                  {/* Subtle dashed center axes */}
                  <line x1="140" y1="26" x2="140" y2="218" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 4" />
                  <line x1="34" y1="122" x2="246" y2="122" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 4" />

                  {/* Corner quadrant labels */}
                  <text x="42" y="208" className="font-mono text-[7px] tracking-wider" fill="#475569">
                    CONCEPT
                  </text>
                  <text x="238" y="208" textAnchor="end" className="font-mono text-[7px] tracking-wider" fill="#475569">
                    NARRATIVE
                  </text>
                  <text x="42" y="40" className="font-mono text-[7px] tracking-wider" fill="#475569">
                    STRUCTURED
                  </text>
                  <text x="238" y="40" textAnchor="end" className="font-mono text-[7px] tracking-wider" fill="rgba(216,199,142,0.7)">
                    DILIGENCE READY
                  </text>

                  {/* Axis captions */}
                  <text x="140" y="238" textAnchor="middle" className="font-mono text-[8px] tracking-[0.16em]" fill="#64748b">
                    X: EVIDENCE DEPTH
                  </text>
                  <text
                    x="16"
                    y="122"
                    textAnchor="middle"
                    transform="rotate(-90 16 122)"
                    className="font-mono text-[8px] tracking-[0.16em]"
                    fill="#64748b"
                  >
                    Y: SIGNAL BREADTH
                  </text>

                  {/* Static benchmark anchor dots */}
                  <g opacity="0.55">
                    <circle cx="218" cy="56" r="2.5" fill="#94a3b8" />
                    <text x="212" y="59" textAnchor="end" className="font-mono text-[7px]" fill="#94a3b8">
                      Stripe
                    </text>
                    <circle cx="204" cy="172" r="2.5" fill="#94a3b8" />
                    <text x="198" y="175" textAnchor="end" className="font-mono text-[7px]" fill="#94a3b8">
                      PayZero
                    </text>
                  </g>

                  {/* Curved dashed trace from origin to live target */}
                  <motion.path
                    initial={false}
                    animate={{
                      d: `M 34 218 Q ${Math.round((34 + quadrantData.gridX) / 2)} ${quadrantData.gridY} ${quadrantData.gridX} ${quadrantData.gridY}`,
                    }}
                    transition={SPRING}
                    fill="none"
                    stroke="rgba(216,199,142,0.35)"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />

                  {/* Live animated crosshair target reticle */}
                  <motion.g
                    initial={false}
                    animate={{ x: quadrantData.gridX, y: quadrantData.gridY }}
                    transition={SPRING}
                  >
                    <circle r="11" fill="rgba(216,199,142,0.12)" stroke="#D8C78E" strokeWidth="1" />
                    <circle r="3" fill="#D8C78E" />
                    <line x1="-16" y1="0" x2="-6" y2="0" stroke="#D8C78E" strokeWidth="1" />
                    <line x1="6" y1="0" x2="16" y2="0" stroke="#D8C78E" strokeWidth="1" />
                    <line x1="0" y1="-16" x2="0" y2="-6" stroke="#D8C78E" strokeWidth="1" />
                    <line x1="0" y1="6" x2="0" y2="16" stroke="#D8C78E" strokeWidth="1" />
                  </motion.g>
                </svg>

                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-slate-400">
                  COORD: ({quadrantData.xPct}, {quadrantData.yPct}) ·{' '}
                  <span className="text-[#D8C78E]">{quadrantData.quadrantLabel}</span>
                </p>
              </>
            )}

            {/* Variant 15: Exploded CAD Signal Prism */}
            {formStyle === 15 && (
              <>
                <svg
                  viewBox="0 0 280 260"
                  className="w-full max-w-[280px] h-auto"
                  role="img"
                  aria-label={`Exploded CAD signal stack showing ${signals.detectedCount} of 5 layers active`}
                >
                  {/* Vertical center spine line with registration ticks */}
                  <line
                    x1="118"
                    y1="26"
                    x2="118"
                    y2="234"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="1"
                    strokeDasharray="2 4"
                  />
                  {PRISM_LAYERS.map((layer) => (
                    <line
                      key={`tick-${layer.key}`}
                      x1="114"
                      y1={layer.baseY}
                      x2="122"
                      y2={layer.baseY}
                      stroke="rgba(255,255,255,0.16)"
                      strokeWidth="1"
                    />
                  ))}

                  {/* 5 stacked isometric diamond/rhombus planes */}
                  {PRISM_LAYERS.map((layer) => {
                    const active = isActive(layer.key);
                    return (
                      <motion.g
                        key={layer.key}
                        initial={false}
                        animate={{ y: active ? -6 : 0 }}
                        transition={SPRING}
                      >
                        <polygon
                          points={`118,${layer.baseY - 22} 194,${layer.baseY} 118,${layer.baseY + 22} 42,${layer.baseY}`}
                          fill={active ? 'rgba(216,199,142,0.16)' : 'rgba(255,255,255,0.015)'}
                          stroke={active ? '#D8C78E' : 'rgba(255,255,255,0.14)'}
                          strokeWidth={active ? '1.5' : '1'}
                          strokeDasharray={active ? undefined : '4 3'}
                        />

                        {/* Right-side callout leader line when detected */}
                        <motion.g
                          initial={false}
                          animate={{ opacity: active ? 1 : 0 }}
                          transition={SPRING}
                        >
                          <line
                            x1="194"
                            y1={layer.baseY}
                            x2="218"
                            y2={layer.baseY}
                            stroke="#D8C78E"
                            strokeWidth="1"
                          />
                          <circle cx="194" cy={layer.baseY} r="2" fill="#D8C78E" />
                          <text
                            x="224"
                            y={layer.baseY}
                            dominantBaseline="middle"
                            className="font-mono text-[9px] tracking-wider"
                            fill="#D8C78E"
                          >
                            {layer.label} ✓
                          </text>
                        </motion.g>
                      </motion.g>
                    );
                  })}
                </svg>

                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
                  STACK INTEGRITY:{' '}
                  <span className="text-[#D8C78E]">
                    {signals.detectedCount} / 5 LAYERS
                  </span>
                </p>
              </>
            )}
          </div>
        </form>
      </div>
      )}

      {/* Bottom-center Blueprint Family Switcher Pill */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 max-w-[92vw] overflow-x-auto flex items-center gap-1 rounded-full bg-[#09090B]/90 backdrop-blur-2xl border border-white/15 px-2.5 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.75)] whitespace-nowrap">
        <span className="text-[11px] font-mono text-slate-400 pr-1 shrink-0">Form:</span>
        {FORM_VARIANTS.map((variant) => {
          const active = formStyle === variant.id;
          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => setFormStyle(variant.id)}
              title={`${variant.id} · ${variant.name}`}
              className={`px-2 h-6 shrink-0 rounded-full text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#D8C78E] text-[#050507]'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {variant.id}
            </button>
          );
        })}
        <span className="hidden md:inline-block text-[11px] font-mono text-[#D8C78E] pl-1.5 ml-0.5 border-l border-white/10 shrink-0">
          {formStyle} · {activeMeta.name}
        </span>
      </div>
    </div>
  );
}
