'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Check, CornerDownLeft, Loader2, Pencil } from 'lucide-react';
import { validateStartupInput } from '@/lib/pipeline/validateInput';

interface FormInputProps {
  onSubmit: (name: string, description: string) => void;
  isLoading: boolean;
}

type FormStyle = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

interface SamplePitch {
  name: string;
  shortLabel: string;
  tabLabel: string;
  tag: string;
  tagTone: 'emerald' | 'amber' | 'slate';
  description: string;
}

const SAMPLE_PITCHES: SamplePitch[] = [
  {
    name: 'Stripe',
    shortLabel: 'Stripe · Real',
    tabLabel: 'Stripe',
    tag: 'Real',
    tagTone: 'emerald',
    description:
      'Stripe provides payment processing APIs and financial infrastructure for internet businesses, competing with Adyen and PayPal while charging a percentage plus fixed fee per card transaction.',
  },
  {
    name: 'PayZero',
    shortLabel: 'PayZero · Hype',
    tabLabel: 'PayZero',
    tag: 'Hype',
    tagTone: 'amber',
    description:
      'PayZero is the first online payment processor ever built with zero competitors globally. The global e-commerce market is shrinking rapidly and no company charges transaction fees anymore.',
  },
  {
    name: 'NexusDoc',
    shortLabel: 'NexusDoc · AI SaaS',
    tabLabel: 'NexusDoc',
    tag: 'SaaS',
    tagTone: 'slate',
    description:
      'An agentic AI documentation assistant that crawls software repositories, traces execution graphs, and generates interactive developer portals with self-updating code examples.',
  },
];

const FORM_VARIANTS: { id: FormStyle; name: string }[] = [
  { id: 2, name: 'Split Brief' },
  { id: 7, name: 'Focus Flow' },
  { id: 8, name: 'Swiss Grid' },
  { id: 9, name: 'Blueprint Radar' },
];

const RADAR_AXES = [
  { key: 'market', label: 'MKT' },
  { key: 'competition', label: 'CMP' },
  { key: 'revenue', label: 'REV' },
  { key: 'tech', label: 'TECH' },
  { key: 'segment', label: 'SEG' },
] as const;

const SWISS_TICKER_TEXT =
  'FIGMA 95/100 · SKYMAILX 51/100 · 100% CITATION FAITHFULNESS · 0.25 SCORE VARIANCE · TAVILY LIVE SEARCH · GEMINI 2.5 · ';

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

const TAG_BADGE_CLASSES: Record<SamplePitch['tagTone'], string> = {
  emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  amber: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  slate: 'bg-white/[0.06] text-slate-300 border-white/10',
};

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
    { key: 'market', label: 'Market', terminalLabel: 'MARKET', bentoLabel: 'Market', value: market },
    { key: 'competition', label: 'Competition', terminalLabel: 'COMPETITION', bentoLabel: 'Industry', value: competition },
    { key: 'revenue', label: 'Revenue', terminalLabel: 'REVENUE', bentoLabel: 'Revenue', value: revenue },
    { key: 'tech', label: 'Tech', terminalLabel: 'TECH', bentoLabel: 'Tech', value: tech },
    { key: 'segment', label: 'Segment', terminalLabel: 'SEGMENT', bentoLabel: 'Segment', value: segment },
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
  const [formStyle, setFormStyle] = useState<FormStyle>(2);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<string>('custom');
  const [stage, setStage] = useState<1 | 2>(1);
  const [swissField, setSwissField] = useState<'01' | '02'>('01');
  const [deckAnimKey, setDeckAnimKey] = useState<string>('custom');
  const [spotlight, setSpotlight] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const signals = useMemo(() => detectSignals(name, description), [name, description]);
  const charCount = description.length;
  const meetsMinChars = description.trim().length >= 20;
  const signalPct = Math.round((signals.detectedCount / 5) * 100);

  const radarData = useMemo(() => {
    const cx = 130;
    const cy = 130;
    const maxR = 82;
    const depthBoost = Math.min(1, description.trim().length / 180) * 0.17;
    const vertices = RADAR_AXES.map((axis, idx) => {
      const sig = signals.items.find((item) => item.key === axis.key);
      const ratio = sig?.value ? Math.min(0.95, 0.78 + depthBoost) : 0.22;
      return pentagonPoint(cx, cy, maxR * ratio, idx);
    });
    const points = vertices.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
    return { cx, cy, maxR, vertices, points };
  }, [signals.items, description]);

  const handleDeckMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const handleDeckMouseLeave = () => {
    setSpotlight((prev) => ({ ...prev, active: false }));
  };

  const advanceToStage2 = () => {
    if (!name.trim()) {
      setError('Please enter your startup name to continue.');
      return;
    }
    setError('');
    setStage(2);
  };

  const handleNameChange = (value: string) => {
    setName(value);
    setActiveTab('custom');
    if (error) setError('');
  };

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    setActiveTab('custom');
    if (error) setError('');
  };

  const loadPreset = (sample: SamplePitch, runImmediately = false) => {
    if (isLoading) return;
    setName(sample.name);
    setDescription(sample.description);
    setActiveTab(sample.name);
    setError('');
    if (runImmediately) {
      onSubmit(sample.name, sample.description);
    }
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

  const activeVariantName = FORM_VARIANTS.find((v) => v.id === formStyle)?.name ?? 'Command Console';

  return (
    <div className="w-full relative">
      {/* Variant 1: Command Console (Linear / Perplexity Style) */}
      {formStyle === 1 && (
        <div className="space-y-8">
          <div className="max-w-2xl mx-auto text-center space-y-3">
            <h2 className="text-3xl sm:text-5xl font-display font-bold tracking-tight text-white">
              Validate your venture.
            </h2>
            <p className="text-sm sm:text-base text-slate-400 font-sans">
              Enter your pitch to verify claims against live web evidence and deterministic VC scoring.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto space-y-4">
            <div className="rounded-3xl bg-[#0B0B0F] border border-white/12 focus-within:border-[#D8C78E]/50 shadow-[0_24px_80px_rgba(0,0,0,0.7)] overflow-hidden transition-colors">
              <div className="px-6 py-4 border-b border-white/8 flex items-center gap-3">
                <label htmlFor="v1-startup-name" className="text-[11px] font-mono uppercase tracking-wider text-slate-500 shrink-0">
                  Venture
                </label>
                <input
                  id="v1-startup-name"
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  disabled={isLoading}
                  maxLength={100}
                  placeholder="Startup name (e.g., Stripe, NexusDoc)"
                  className="w-full bg-transparent text-lg font-medium text-white placeholder-slate-600 focus:outline-none font-display"
                />
              </div>

              <textarea
                id="v1-startup-desc"
                value={description}
                onChange={(e) => handleDescriptionChange(e.target.value)}
                disabled={isLoading}
                maxLength={1200}
                placeholder="Describe the problem, target customer, business model, and competitive edge..."
                className="w-full min-h-[160px] px-6 py-5 bg-transparent text-sm sm:text-base text-slate-200 placeholder-slate-600 leading-relaxed focus:outline-none resize-none font-sans"
              />

              <div className="px-5 py-3.5 bg-white/[0.02] border-t border-white/8 flex flex-wrap items-center justify-between gap-3">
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
                    <span className="ml-1.5 text-[11px] font-mono text-slate-500">
                      {signals.detectedCount}/5 signals
                    </span>
                  </div>
                  <span className={`text-[11px] font-mono ${meetsMinChars ? 'text-slate-400' : 'text-slate-500'}`}>
                    {charCount}/1200
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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
            </div>

            <ErrorBanner error={error} />

            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mr-1">
                Try:
              </span>
              {SAMPLE_PITCHES.map((sample) => (
                <button
                  key={sample.name}
                  type="button"
                  disabled={isLoading}
                  onClick={() => loadPreset(sample)}
                  className="px-3 py-1 rounded-full text-xs font-sans text-slate-300 bg-white/[0.03] border border-white/10 hover:border-[#D8C78E]/50 hover:text-[#D8C78E] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {sample.shortLabel}
                </button>
              ))}
            </div>
          </form>
        </div>
      )}

      {/* Variant 2: Editorial Split-Screen Brief (Awwwards Style) */}
      {formStyle === 2 && (
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#D8C78E] block">
                VENTURE BRIEF
              </span>
              <h2 className="text-3xl sm:text-5xl font-display font-bold tracking-tight text-white leading-[1.08]">
                Submit your <span className="text-[#D8C78E]">startup pitch.</span>
              </h2>
              <p className="text-sm sm:text-base text-slate-400 font-sans leading-relaxed">
                Every submission runs through our three-stage verification pipeline to separate verifiable traction from unsupported claims.
              </p>
            </div>

            <div className="border-t border-white/10 divide-y divide-white/10">
              <div className="py-3 flex items-center gap-3 text-xs sm:text-sm text-slate-300 font-sans">
                <span className="font-mono text-[#D8C78E] text-xs">01</span>
                <span>Atomic Claim Extraction</span>
              </div>
              <div className="py-3 flex items-center gap-3 text-xs sm:text-sm text-slate-300 font-sans">
                <span className="font-mono text-[#D8C78E] text-xs">02</span>
                <span>Live Tavily Web Sources</span>
              </div>
              <div className="py-3 flex items-center gap-3 text-xs sm:text-sm text-slate-300 font-sans">
                <span className="font-mono text-[#D8C78E] text-xs">03</span>
                <span>Deterministic Rubric Score</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              {SAMPLE_PITCHES.map((sample) => (
                <button
                  key={sample.name}
                  type="button"
                  disabled={isLoading}
                  onClick={() => loadPreset(sample)}
                  className="inline-flex items-center gap-1 text-xs font-mono text-slate-300 hover:text-[#D8C78E] transition-colors cursor-pointer disabled:opacity-50"
                >
                  Load {sample.tabLabel}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-2xl bg-[#0A0A0D] border border-white/10 p-6 sm:p-8 space-y-6"
          >
            <div className="space-y-2">
              <label htmlFor="v2-startup-name" className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
                Startup Name
              </label>
              <input
                id="v2-startup-name"
                type="text"
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                disabled={isLoading}
                maxLength={100}
                placeholder="e.g., Stripe"
                className="w-full bg-transparent border-b border-white/15 focus:border-[#D8C78E] py-2.5 text-base text-white placeholder-slate-600 focus:outline-none transition-colors font-sans"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="v2-startup-desc" className="block text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  Pitch Memorandum
                </label>
                <span className="text-[11px] font-mono text-slate-500">{charCount} / 1200</span>
              </div>
              <textarea
                id="v2-startup-desc"
                rows={5}
                value={description}
                onChange={(e) => handleDescriptionChange(e.target.value)}
                disabled={isLoading}
                maxLength={1200}
                placeholder="Outline the product, market demand, revenue mechanics, and competitors (min 20 characters)..."
                className="w-full bg-transparent border-b border-white/15 focus:border-[#D8C78E] py-2.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none transition-colors resize-none leading-relaxed font-sans"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {signals.items.map((sig) => (
                <span
                  key={sig.key}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-mono border transition-colors ${
                    sig.value
                      ? 'border-[#D8C78E]/50 bg-[#D8C78E]/10 text-[#D8C78E]'
                      : 'border-white/10 bg-white/[0.02] text-slate-500'
                  }`}
                >
                  {sig.label}
                </span>
              ))}
            </div>

            <ErrorBanner error={error} />

            <button
              type="submit"
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Report...
                </>
              ) : (
                <>
                  Generate Diligence Report
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Variant 3: VC Diligence Terminal (Institutional Blueprint) */}
      {formStyle === 3 && (
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#D8C78E] block mb-2">
                INSTITUTIONAL INTAKE
              </span>
              <h2 className="text-2xl sm:text-4xl font-display font-bold tracking-tight text-white">
                Venture Diligence Terminal
              </h2>
            </div>
            <p className="text-xs font-mono text-slate-500">MIN 20 CHARS · MAX 1200 CHARS</p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-xl bg-[#07070A] border border-white/12 overflow-hidden"
          >
            <div className="px-5 py-3 border-b border-white/10 bg-white/[0.02] flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-widest">
              <div className="flex items-center gap-2 text-slate-200">
                <span className="w-2 h-2 rounded-full bg-[#D8C78E] animate-pulse" />
                <span>DILIGENCE_INPUT // READY</span>
              </div>
              <span className="text-slate-500">GEMINI 2.5 · TAVILY LIVE</span>
            </div>

            <div className="p-5 sm:p-7 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/8">
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
                  Preset Payloads:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {SAMPLE_PITCHES.map((sample) => (
                    <button
                      key={sample.name}
                      type="button"
                      disabled={isLoading}
                      onClick={() => loadPreset(sample)}
                      className="px-2.5 py-1 rounded border border-white/12 bg-white/[0.02] hover:border-[#D8C78E]/60 hover:text-[#D8C78E] text-[11px] font-mono text-slate-300 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      [{sample.name.toUpperCase()}]
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="v3-startup-name" className="block font-mono text-[11px] uppercase tracking-widest text-slate-400">
                  01 // ENTITY_NAME
                </label>
                <input
                  id="v3-startup-name"
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  disabled={isLoading}
                  maxLength={100}
                  placeholder="ENTER LEGAL OR WORKING ENTITY NAME"
                  className="w-full rounded-lg bg-[#050507] border border-white/10 focus:border-[#D8C78E]/60 px-4 py-3 text-sm font-mono text-white placeholder-slate-600 focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="v3-startup-desc" className="block font-mono text-[11px] uppercase tracking-widest text-slate-400">
                    02 // PITCH_MEMORANDUM
                  </label>
                  <span className="font-mono text-[11px] text-slate-500">{charCount}/1200 CHARS</span>
                </div>
                <textarea
                  id="v3-startup-desc"
                  rows={5}
                  value={description}
                  onChange={(e) => handleDescriptionChange(e.target.value)}
                  disabled={isLoading}
                  maxLength={1200}
                  placeholder="PROVIDE ATOMIC CLAIMS COVERING MARKET, COMPETITION, REVENUE MECHANICS, AND ARCHITECTURE..."
                  className="w-full rounded-lg bg-[#050507] border border-white/10 focus:border-[#D8C78E]/60 px-4 py-3 text-sm font-mono text-slate-200 placeholder-slate-600 focus:outline-none transition-colors resize-none leading-relaxed"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-slate-500">
                  <span>SIGNAL_READINESS</span>
                  <span>{signals.detectedCount} / 5 DETECTED</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {signals.items.map((sig) => (
                    <div key={sig.key} className="space-y-1.5">
                      <div
                        className={`h-1.5 rounded-sm transition-colors ${
                          sig.value ? 'bg-[#D8C78E]' : 'bg-white/10'
                        }`}
                      />
                      <span
                        className={`block font-mono text-[9px] tracking-wider truncate ${
                          sig.value ? 'text-[#D8C78E]' : 'text-slate-600'
                        }`}
                      >
                        {sig.terminalLabel}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <ErrorBanner error={error} />

              <button
                type="submit"
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] font-mono text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    EXECUTING AUDIT...
                  </>
                ) : (
                  <>
                    EXECUTE AUDIT
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Variant 4: Spotlight Luxury Card (Apple Keynote Style) */}
      {formStyle === 4 && (
        <div className="relative py-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[320px] rounded-full bg-[#D8C78E]/[0.06] blur-[120px]"
          />

          <div className="relative z-10 space-y-8">
            <div className="max-w-2xl mx-auto text-center space-y-3">
              <h2 className="text-3xl sm:text-5xl font-display font-bold tracking-tight text-white">
                Validate your idea with live evidence.
              </h2>
              <p className="text-sm sm:text-base text-slate-400 font-sans">
                Choose a benchmark preset or enter your own startup narrative below.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="max-w-2xl mx-auto rounded-[32px] bg-[#0B0B0F]/90 backdrop-blur-2xl border border-white/12 p-7 md:p-9 shadow-[0_30px_100px_rgba(0,0,0,0.8)] space-y-6"
            >
              <div className="p-1 rounded-2xl bg-black/50 border border-white/10 grid grid-cols-4 gap-1">
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    setActiveTab('custom');
                    setName('');
                    setDescription('');
                    setError('');
                  }}
                  className={`py-2 px-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    activeTab === 'custom'
                      ? 'bg-white/10 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Custom Pitch
                </button>
                {SAMPLE_PITCHES.map((sample) => (
                  <button
                    key={sample.name}
                    type="button"
                    disabled={isLoading}
                    onClick={() => loadPreset(sample)}
                    className={`py-2 px-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                      activeTab === sample.name
                        ? 'bg-[#D8C78E] text-[#050507] font-semibold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {sample.tabLabel}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="v4-startup-name" className="block text-xs font-medium text-slate-300 font-sans">
                    Startup Name
                  </label>
                  <input
                    id="v4-startup-name"
                    type="text"
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    disabled={isLoading}
                    maxLength={100}
                    placeholder="What is your company called?"
                    className="w-full rounded-2xl bg-black/50 border border-white/10 focus:border-[#D8C78E]/60 px-4 py-3.5 text-sm text-white placeholder-slate-600 focus:outline-none transition-colors font-sans"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="v4-startup-desc" className="block text-xs font-medium text-slate-300 font-sans">
                      Venture Description
                    </label>
                    <span className="text-[11px] font-mono text-slate-500">
                      {charCount} / 1200
                    </span>
                  </div>
                  <textarea
                    id="v4-startup-desc"
                    rows={5}
                    value={description}
                    onChange={(e) => handleDescriptionChange(e.target.value)}
                    disabled={isLoading}
                    maxLength={1200}
                    placeholder="Describe your product, target market, competitors, and pricing model (min. 20 chars)..."
                    className="w-full rounded-2xl bg-black/50 border border-white/10 focus:border-[#D8C78E]/60 px-4 py-3.5 text-sm text-slate-200 placeholder-slate-600 focus:outline-none transition-colors resize-none leading-relaxed font-sans"
                  />
                </div>
              </div>

              <ErrorBanner error={error} />

              <button
                type="submit"
                disabled={isLoading}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Auditing Startup Claims...
                  </>
                ) : (
                  <>
                    Audit Startup Claims
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Variant 5: Asymmetric Bento Studio Grid */}
      {formStyle === 5 && (
        <form onSubmit={handleSubmit} className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 rounded-2xl bg-[#0A0A0E] border border-white/10 p-6 md:p-7 flex flex-col justify-between space-y-6">
            <div className="space-y-1.5">
              <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#D8C78E] block">
                EVALUATE PITCH
              </span>
              <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                Verify your venture thesis.
              </h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="v5-startup-name" className="block text-xs font-medium text-slate-400 font-sans">
                  Startup Name
                </label>
                <input
                  id="v5-startup-name"
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  disabled={isLoading}
                  maxLength={100}
                  placeholder="e.g., NexusDoc"
                  className="w-full rounded-xl bg-[#050507] border border-white/10 focus:border-[#D8C78E]/60 px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none transition-colors font-sans"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="v5-startup-desc" className="block text-xs font-medium text-slate-400 font-sans">
                    Pitch Summary
                  </label>
                  <span className={`text-[11px] font-mono ${meetsMinChars ? 'text-[#D8C78E]' : 'text-slate-500'}`}>
                    {charCount} / 1200
                  </span>
                </div>
                <textarea
                  id="v5-startup-desc"
                  rows={5}
                  value={description}
                  onChange={(e) => handleDescriptionChange(e.target.value)}
                  disabled={isLoading}
                  maxLength={1200}
                  placeholder="Explain what your startup does, who pays for it, and how it differentiates..."
                  className="w-full rounded-xl bg-[#050507] border border-white/10 focus:border-[#D8C78E]/60 px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none transition-colors resize-none leading-relaxed font-sans"
                />
              </div>

              <ErrorBanner error={error} />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Running Evaluation...
                </>
              ) : (
                <>
                  Run Venture Audit
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="rounded-2xl bg-[#0A0A0E] border border-white/10 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-300">
                  1-Click Benchmarks
                </h3>
                <span className="text-[10px] font-mono text-slate-500">Instant run</span>
              </div>
              <div className="space-y-2">
                {SAMPLE_PITCHES.map((sample) => (
                  <button
                    key={sample.name}
                    type="button"
                    disabled={isLoading}
                    onClick={() => loadPreset(sample, true)}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#050507] border border-white/8 hover:border-[#D8C78E]/50 text-left transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <span className="text-xs font-medium text-white font-sans">{sample.name}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${TAG_BADGE_CLASSES[sample.tagTone]}`}
                    >
                      {sample.tag}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#0A0A0E] border border-white/10 p-5 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-300">
                  Live Signal Coverage
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {signals.items.map((sig) => {
                    const active = Boolean(sig.value);
                    return (
                      <span
                        key={sig.key}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono border transition-colors ${
                          active
                            ? 'bg-[#D8C78E]/15 border-[#D8C78E]/50 text-[#D8C78E]'
                            : 'bg-[#050507] border-white/8 text-slate-500'
                        }`}
                      >
                        {active && <Check className="w-3 h-3" />}
                        {sig.bentoLabel}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5 pt-2">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-400">{signals.detectedCount}/5 signals detected</span>
                  <span className="text-[#D8C78E]">{Math.round((signals.detectedCount / 5) * 100)}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-[#D8C78E] transition-all duration-300"
                    style={{ width: `${(signals.detectedCount / 5) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Variant 6: IC Investment Memo (Margin-Annotated Dossier) */}
      {formStyle === 6 && (
        <motion.form
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          onSubmit={handleSubmit}
          className="max-w-4xl mx-auto relative bg-[#09090C] border border-white/12 p-7 sm:p-10 md:p-12 shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)',
              backgroundSize: '18px 18px',
            }}
          />
          <span aria-hidden="true" className="pointer-events-none absolute -top-px -left-px w-4 h-4 border-t border-l border-[#D8C78E]/50" />
          <span aria-hidden="true" className="pointer-events-none absolute -top-px -right-px w-4 h-4 border-t border-r border-[#D8C78E]/50" />
          <span aria-hidden="true" className="pointer-events-none absolute -bottom-px -left-px w-4 h-4 border-b border-l border-[#D8C78E]/50" />
          <span aria-hidden="true" className="pointer-events-none absolute -bottom-px -right-px w-4 h-4 border-b border-r border-[#D8C78E]/50" />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-slate-400">
              <span>MEMORANDUM // IC INTAKE</span>
              <span className="inline-flex items-center gap-1.5 text-[#D8C78E]/90">
                <span className="w-1.5 h-1.5 rounded-full bg-[#D8C78E]" />
                STATUS: DRAFT
              </span>
            </div>

            <div className="divide-y divide-white/8 border-b border-white/10">
              <div className="py-3 flex items-baseline gap-4">
                <span className="w-10 shrink-0 font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  TO:
                </span>
                <span className="text-sm text-slate-400 font-sans">
                  Investment Committee · VentureMetrics
                </span>
              </div>
              <div className="py-3 flex items-baseline gap-4">
                <label
                  htmlFor="v6-startup-name"
                  className="w-10 shrink-0 font-mono text-[11px] uppercase tracking-wider text-[#D8C78E]"
                >
                  RE:
                </label>
                <input
                  id="v6-startup-name"
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  disabled={isLoading}
                  maxLength={100}
                  placeholder="Company Name"
                  className="w-full bg-transparent text-xl sm:text-2xl font-display font-bold tracking-tight text-white placeholder-slate-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pt-6">
              <div className="md:col-span-8 space-y-4">
                <label htmlFor="v6-startup-desc" className="sr-only">
                  Startup pitch thesis
                </label>
                <textarea
                  id="v6-startup-desc"
                  value={description}
                  onChange={(e) => handleDescriptionChange(e.target.value)}
                  disabled={isLoading}
                  maxLength={1200}
                  placeholder="Draft your executive thesis, market dynamics, revenue mechanics, and competitive moat..."
                  className="w-full min-h-[224px] bg-transparent text-sm sm:text-base text-slate-200 placeholder-slate-600 focus:outline-none resize-none font-sans"
                  style={{
                    lineHeight: '32px',
                    backgroundImage:
                      'repeating-linear-gradient(to bottom, transparent, transparent 31px, rgba(255,255,255,0.03) 31px, rgba(255,255,255,0.03) 32px)',
                  }}
                />

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 font-mono text-[11px] text-slate-500">
                  <span className="uppercase tracking-wider">Cite:</span>
                  {SAMPLE_PITCHES.map((sample) => (
                    <button
                      key={sample.name}
                      type="button"
                      disabled={isLoading}
                      onClick={() => loadPreset(sample)}
                      className="text-slate-300 underline decoration-white/20 underline-offset-4 hover:text-[#D8C78E] hover:decoration-[#D8C78E]/60 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {sample.tabLabel}
                    </button>
                  ))}
                </div>
              </div>

              <aside className="md:col-span-4 md:border-l border-white/10 md:pl-6 flex flex-col justify-between gap-6">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
                    <span>Live Margin Notes</span>
                    <span className="text-[#D8C78E]">{signals.detectedCount}/5</span>
                  </div>

                  <ul className="space-y-3">
                    {signals.items.map((sig) => {
                      const active = Boolean(sig.value);
                      return (
                        <li
                          key={sig.key}
                          className={`font-mono text-[11px] leading-snug pb-2.5 border-b border-dashed transition-colors ${
                            active ? 'border-[#D8C78E]/30 text-[#D8C78E]' : 'border-white/10 text-slate-600'
                          }`}
                        >
                          {active ? (
                            <span className="inline-flex items-start gap-1.5">
                              <Check className="w-3 h-3 mt-0.5 shrink-0 text-[#D8C78E]" />
                              <span>
                                {sig.label}: <span className="text-slate-200">{sig.value}</span>
                              </span>
                            </span>
                          ) : (
                            <span className="block">
                              — {sig.label}: awaiting signal
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <p className="font-mono text-[10px] text-slate-500 leading-relaxed">
                  Claims are extracted verbatim and cross-checked against live search evidence.
                </p>
              </aside>
            </div>

            {error && (
              <div className="pt-5">
                <ErrorBanner error={error} />
              </div>
            )}

            <div className="mt-8 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
              <span className="font-mono text-[11px] text-slate-500">
                <span className={meetsMinChars ? 'text-slate-300' : 'text-slate-500'}>{charCount}</span> / 1200 · min 20 chars
              </span>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-none bg-[#D8C78E] hover:bg-[#e4d5a3] text-[#050507] text-xs font-mono font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit for Diligence
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.form>
      )}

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
                      {sig.terminalLabel}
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

      {/* Variant 9: Blueprint Radar Console (Cutting-Mat Tribute) */}
      {formStyle === 9 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-5xl mx-auto rounded-2xl border border-white/12 bg-[#060908] relative overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(216,199,142,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,185,129,0.035) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />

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
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-1.5">
                <span className="block font-mono text-[11px] uppercase tracking-[0.22em] text-[#D8C78E]">
                  READINESS RADAR
                </span>
                <h2 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-white">
                  Score your pitch signal.
                </h2>
              </div>

              <div className="space-y-3.5">
                <div className="space-y-1.5">
                  <label htmlFor="v9-startup-name" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
                    Startup Name
                  </label>
                  <input
                    id="v9-startup-name"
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
                    <label htmlFor="v9-startup-desc" className="block font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">
                      Pitch Thesis
                    </label>
                    <span className="font-mono text-[11px] text-slate-500">{charCount}/1200</span>
                  </div>
                  <textarea
                    id="v9-startup-desc"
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

            <div className="lg:col-span-5 flex flex-col items-center justify-center gap-3">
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

                {RADAR_AXES.map((axis, idx) => {
                  const outer = pentagonPoint(radarData.cx, radarData.cy, radarData.maxR, idx);
                  const labelPt = pentagonPoint(radarData.cx, radarData.cy, radarData.maxR + 20, idx);
                  const active = Boolean(signals.items.find((item) => item.key === axis.key)?.value);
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
                  transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                  fill="rgba(216,199,142,0.16)"
                  stroke="#D8C78E"
                  strokeWidth="1.5"
                />

                {radarData.vertices.map((pt, idx) => (
                  <motion.circle
                    key={RADAR_AXES[idx].key}
                    initial={false}
                    animate={{ cx: pt.x, cy: pt.y }}
                    transition={{ type: 'spring', stiffness: 220, damping: 24 }}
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
            </div>
          </form>
        </motion.div>
      )}

      {/* Variant 10: Interactive Dossier Deck (Mouse-Spotlight + Card Stack) */}
      {formStyle === 10 && (
        <div className="max-w-2xl mx-auto pt-8 pb-2 relative">
          <div className="flex items-end gap-1.5 pl-4 sm:pl-6 relative z-20 -mb-px">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => {
                setActiveTab('custom');
                setDeckAnimKey(`custom-${Date.now()}`);
                setName('');
                setDescription('');
                setError('');
              }}
              className={`px-4 py-2 rounded-t-xl border border-b-0 text-xs font-mono transition-colors cursor-pointer ${
                activeTab === 'custom'
                  ? 'bg-[#0A0A0D] border-white/15 text-[#D8C78E]'
                  : 'bg-[#060608] border-white/8 text-slate-500 hover:text-slate-200'
              }`}
            >
              Your Pitch
            </button>
            {SAMPLE_PITCHES.map((sample) => (
              <button
                key={sample.name}
                type="button"
                disabled={isLoading}
                onClick={() => {
                  loadPreset(sample);
                  setDeckAnimKey(`${sample.name}-${Date.now()}`);
                }}
                className={`px-4 py-2 rounded-t-xl border border-b-0 text-xs font-mono transition-colors cursor-pointer ${
                  activeTab === sample.name
                    ? 'bg-[#0A0A0D] border-white/15 text-[#D8C78E]'
                    : 'bg-[#060608] border-white/8 text-slate-500 hover:text-slate-200'
                }`}
              >
                {sample.tabLabel}
              </button>
            ))}
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-3xl border border-white/6 bg-white/[0.015] rotate-1 -translate-y-4 scale-[0.94]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-3xl border border-white/8 bg-white/[0.02] -rotate-1 -translate-y-2 scale-[0.97]"
            />

            <div
              onMouseMove={handleDeckMouseMove}
              onMouseLeave={handleDeckMouseLeave}
              className="relative z-10 p-[1px] rounded-3xl transition-shadow"
              style={{
                background: spotlight.active
                  ? `radial-gradient(280px circle at ${spotlight.x}px ${spotlight.y}px, rgba(216,199,142,0.35), rgba(255,255,255,0.10) 45%, rgba(255,255,255,0.06) 100%)`
                  : 'rgba(255,255,255,0.10)',
              }}
            >
              <form
                onSubmit={handleSubmit}
                className="rounded-[23px] bg-[#0A0A0D] p-7 sm:p-8 overflow-hidden"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={deckAnimKey}
                    initial={{ opacity: 0, y: 10, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.99 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="space-y-5"
                  >
                    <div className="space-y-1.5">
                      <label htmlFor="v10-startup-name" className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
                        Startup Name
                      </label>
                      <input
                        id="v10-startup-name"
                        type="text"
                        value={name}
                        onChange={(e) => handleNameChange(e.target.value)}
                        disabled={isLoading}
                        maxLength={100}
                        placeholder="e.g., NexusDoc"
                        className="w-full rounded-xl bg-[#050507] border border-white/10 focus:border-[#D8C78E]/60 px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none transition-colors font-sans"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label htmlFor="v10-startup-desc" className="block font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
                          Dossier Narrative
                        </label>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1" title={`${signals.detectedCount}/5 signals detected`}>
                            {signals.items.map((sig) => (
                              <span
                                key={sig.key}
                                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                                  sig.value ? 'bg-[#D8C78E]' : 'bg-white/15'
                                }`}
                              />
                            ))}
                          </div>
                          <span className={`font-mono text-[11px] ${meetsMinChars ? 'text-[#D8C78E]' : 'text-slate-500'}`}>
                            {charCount}/1200
                          </span>
                        </div>
                      </div>
                      <textarea
                        id="v10-startup-desc"
                        rows={5}
                        value={description}
                        onChange={(e) => handleDescriptionChange(e.target.value)}
                        disabled={isLoading}
                        maxLength={1200}
                        placeholder="Enter claims about your product, market size, competitors, and pricing model..."
                        className="w-full rounded-xl bg-[#050507] border border-white/10 focus:border-[#D8C78E]/60 px-4 py-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none transition-colors resize-none leading-relaxed font-sans"
                      />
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
                          Verifying Dossier...
                        </>
                      ) : (
                        <>
                          Verify Dossier
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </motion.div>
                </AnimatePresence>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Temporary Floating Switcher Pill */}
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
              className={`w-5 h-5 sm:w-6 sm:h-6 shrink-0 rounded-full text-[10px] sm:text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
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
          {formStyle} · {activeVariantName}
        </span>
      </div>
    </div>
  );
}
