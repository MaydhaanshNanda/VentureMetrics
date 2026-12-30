'use client';

import React, { useMemo, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Loader2 } from 'lucide-react';

interface FormInputProps {
  onSubmit: (name: string, description: string) => void;
  isLoading: boolean;
}

type FormStyle = 1 | 2 | 3 | 4 | 5;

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
  { id: 1, name: 'Command Console' },
  { id: 2, name: 'Split Brief' },
  { id: 3, name: 'VC Terminal' },
  { id: 4, name: 'Spotlight Card' },
  { id: 5, name: 'Bento Studio' },
];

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
  const [formStyle, setFormStyle] = useState<FormStyle>(1);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<string>('custom');

  const signals = useMemo(() => detectSignals(name, description), [name, description]);
  const charCount = description.length;
  const meetsMinChars = description.trim().length >= 20;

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

    if (!name.trim()) {
      setError('Please provide a startup name to begin the evaluation.');
      return;
    }

    if (!meetsMinChars) {
      setError('Please provide a startup description of at least 20 characters.');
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

      {/* Temporary Floating Switcher Pill */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1.5 rounded-full bg-[#09090B]/90 backdrop-blur-2xl border border-white/15 px-3 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.75)] whitespace-nowrap">
        <span className="text-[11px] font-mono text-slate-400 pr-1">Form:</span>
        {FORM_VARIANTS.map((variant) => {
          const active = formStyle === variant.id;
          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => setFormStyle(variant.id)}
              className={`w-6 h-6 rounded-full text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#D8C78E] text-[#050507]'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {variant.id}
            </button>
          );
        })}
        <span className="hidden sm:inline-block text-[11px] font-mono text-[#D8C78E] pl-1.5 border-l border-white/10">
          {formStyle} · {activeVariantName}
        </span>
      </div>
    </div>
  );
}
