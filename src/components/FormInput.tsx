'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Loader2 } from 'lucide-react';
import { validateStartupInput } from '@/lib/pipeline/validateInput';

interface FormInputProps {
  onSubmit: (name: string, description: string) => void;
  isLoading: boolean;
}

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

const SWISS_TICKER_TEXT =
  'FIGMA 95/100 · SKYMAILX 51/100 · 100% CITATION FAITHFULNESS · 0.25 SCORE VARIANCE · TAVILY LIVE SEARCH · GEMINI 2.5 · ';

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
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [swissField, setSwissField] = useState<'01' | '02'>('01');

  const signals = useMemo(() => detectSignals(name, description), [name, description]);
  const charCount = description.length;
  const meetsMinChars = description.trim().length >= 25;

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
    </div>
  );
}
