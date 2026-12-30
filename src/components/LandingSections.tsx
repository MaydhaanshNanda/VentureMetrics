'use client';

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ChevronDown, XCircle } from 'lucide-react';

const REVEAL_VIEWPORT = { once: true, amount: 0.15 } as const;

const PIPELINE_STEPS = [
  {
    num: '01',
    title: 'Extract Atomic Claims',
    description:
      'Splits any pitch into 5–8 testable assertions across market, competition, business model, and tech.',
  },
  {
    num: '02',
    title: 'Live Web Retrieval',
    description:
      'Queries Tavily live search (with Gemini Search Grounding fallback) to pull 15–18 external sources and verbatim snippets.',
  },
  {
    num: '03',
    title: 'Verify & Score Deterministically',
    description:
      'Labels every claim Supported, Partially Supported, Unsupported, or Contradicted, strips any unverified URLs, and computes scores via a transparent TypeScript rubric.',
  },
];

const BENCHMARK_STATS = [
  {
    value: '100%',
    label: 'Citation Faithfulness',
    note: 'every non-unsupported claim backed by a verified URL',
  },
  {
    value: '0.25',
    label: 'Score Determinism Variance',
    note: 'across 3 repeated runs',
  },
  {
    value: '15–18',
    label: 'Live Sources / Pitch',
    note: 'retrieved via Tavily web search',
  },
  {
    value: '$0.0014',
    label: 'Avg Cost / Audit',
    note: '~6.7s unthrottled latency',
  },
];

const FAQ_ITEMS = [
  {
    question: 'How is the score calculated?',
    answer:
      'VentureMetrics computes every score deterministically in TypeScript using fixed rubric weights: 35% Market Potential, 30% Scalability, 25% Weighted Claim Support Ratio, and 10% Risk Profile. Gemini classifies individual claims against evidence and never guesses numeric scores.',
  },
  {
    question: 'How do you prevent hallucinated citations?',
    answer:
      'Stage 3 runs programmatic URL verification against the retrieved evidence map. Any URL that does not appear verbatim in the live sources fetched during Stage 2 is stripped before the report renders.',
  },
  {
    question: 'Why are repeat evaluations instant?',
    answer:
      'Each startup name and pitch is normalized and hashed with SHA-256 (pitchHash) to hit the Convex cache in under 50ms, while uncached runs are protected by pre-flight 10/hr per-user rate limiting.',
  },
];

export function EngineFlowSection() {
  const reduced = useReducedMotion();

  return (
    <motion.section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      initial={reduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="scroll-mt-24 space-y-12"
    >
      <div className="space-y-3 max-w-2xl">
        <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#D8C78E] block">
          THE PIPELINE
        </span>
        <h2
          id="how-it-works-heading"
          className="text-3xl md:text-4xl font-bold font-display text-white tracking-tight"
        >
          How VentureMetrics verifies a pitch.
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
        {PIPELINE_STEPS.map((step, idx) => (
          <div key={step.num} className="relative flex items-stretch">
            <div className="w-full rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-7 flex flex-col justify-between space-y-5 hover:border-[#D8C78E]/35 transition-colors">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs tracking-widest text-[#D8C78E]">
                  {step.num}
                </span>
                <span className="h-px flex-1 ml-4 bg-[#D8C78E]/20" />
              </div>
              <div className="space-y-2.5">
                <h3 className="text-base font-semibold font-display text-white">
                  {step.title}
                </h3>
                <p className="text-xs md:text-sm text-slate-400 leading-relaxed font-sans">
                  {step.description}
                </p>
              </div>
            </div>

            {idx < PIPELINE_STEPS.length - 1 && (
              <div
                aria-hidden="true"
                className="hidden md:flex items-center justify-center absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-2 text-[#D8C78E]/40"
              >
                <ArrowRight className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}
      </div>
    </motion.section>
  );
}

export function RealVsHypeSection() {
  const reduced = useReducedMotion();

  return (
    <motion.section
      aria-labelledby="real-vs-hype-heading"
      initial={reduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-10"
    >
      <div className="space-y-2.5 max-w-2xl">
        <h2
          id="real-vs-hype-heading"
          className="text-3xl md:text-4xl font-bold font-display text-white tracking-tight"
        >
          Separates real traction from pitch hype.
        </h2>
        <p className="text-sm text-slate-400 font-sans">
          Actual outputs from our 10-case benchmark suite (
          <code className="font-mono text-xs text-slate-300">evals/results.json</code>
          ).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Card — Real Pitch (Figma) */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-7 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-emerald-400/90 block">
                Real Pitch
              </span>
              <h3 className="text-xl font-bold font-display text-white">Figma</h3>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
              95 / 100
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-slate-300 border-y border-white/10 py-3">
            <span className="text-emerald-300">5 / 5 Claims Supported</span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400">15 live sources verified</span>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-white/5 bg-black/30 p-3.5 flex items-start justify-between gap-3">
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                Collaborative browser-based UI design platform competing with Adobe XD and Sketch.
              </p>
              <span className="inline-flex items-center gap-1 shrink-0 px-2 py-0.5 rounded-md text-[10px] font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                <CheckCircle2 className="w-3 h-3" />
                Supported
              </span>
            </div>
            <div className="rounded-xl border border-white/5 bg-black/30 p-3.5 flex items-start justify-between gap-3">
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                Generates revenue through tiered per-editor SaaS subscriptions.
              </p>
              <span className="inline-flex items-center gap-1 shrink-0 px-2 py-0.5 rounded-md text-[10px] font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                <CheckCircle2 className="w-3 h-3" />
                Supported
              </span>
            </div>
          </div>
        </div>

        {/* Right Card — Exaggerated Pitch (SkyMailX) */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-7 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-rose-400/90 block">
                Exaggerated Pitch
              </span>
              <h3 className="text-xl font-bold font-display text-white">SkyMailX</h3>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-rose-500/10 text-rose-300 border border-rose-500/30">
              51 / 100
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono text-slate-300 border-y border-white/10 py-3">
            <span className="text-rose-300">4 / 5 Claims Contradicted</span>
            <span className="text-slate-600">·</span>
            <span className="text-amber-300">1 Unsupported</span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400">15 live sources verified</span>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-white/5 bg-black/30 p-3.5 flex items-start justify-between gap-3">
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                SkyMailX invented email in 2024.
              </p>
              <span className="inline-flex items-center gap-1 shrink-0 px-2 py-0.5 rounded-md text-[10px] font-mono bg-rose-500/10 text-rose-300 border border-rose-500/25">
                <XCircle className="w-3 h-3" />
                Contradicted
              </span>
            </div>
            <div className="rounded-xl border border-white/5 bg-black/30 p-3.5 flex items-start justify-between gap-3">
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                Controls 95% of corporate email traffic worldwide, replacing Google Workspace &amp; Microsoft 365.
              </p>
              <span className="inline-flex items-center gap-1 shrink-0 px-2 py-0.5 rounded-md text-[10px] font-mono bg-rose-500/10 text-rose-300 border border-rose-500/25">
                <XCircle className="w-3 h-3" />
                Contradicted
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

export function BenchmarkStripSection() {
  const reduced = useReducedMotion();

  return (
    <motion.section
      id="benchmarks"
      aria-labelledby="benchmarks-heading"
      initial={reduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="scroll-mt-24 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-1.5">
          <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#D8C78E] block">
            VERIFIED BENCHMARKS
          </span>
          <h2
            id="benchmarks-heading"
            className="text-2xl md:text-3xl font-bold font-display text-white tracking-tight"
          >
            Measured across live search runs.
          </h2>
        </div>
        <span className="text-xs font-mono text-slate-500">
          Source: evals/results.json
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-white/10 rounded-2xl bg-white/[0.02] divide-y sm:divide-y-0 sm:divide-x divide-white/10 overflow-hidden">
        {BENCHMARK_STATS.map((stat) => (
          <div key={stat.label} className="p-6 space-y-2">
            <div className="text-3xl md:text-4xl font-extrabold font-display text-[#D8C78E] tracking-tight">
              {stat.value}
            </div>
            <div className="text-sm font-semibold font-display text-white">
              {stat.label}
            </div>
            <p className="text-xs text-slate-400 font-sans leading-relaxed">
              {stat.note}
            </p>
          </div>
        ))}
      </div>
    </motion.section>
  );
}

export function MethodologyFaqSection() {
  const reduced = useReducedMotion();

  return (
    <motion.section
      aria-labelledby="methodology-faq-heading"
      initial={reduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-6 max-w-3xl mx-auto w-full"
    >
      <div className="text-center space-y-2">
        <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#D8C78E] block">
          METHODOLOGY
        </span>
        <h2
          id="methodology-faq-heading"
          className="text-2xl md:text-3xl font-bold font-display text-white tracking-tight"
        >
          How it stays grounded
        </h2>
      </div>

      <div className="space-y-3">
        {FAQ_ITEMS.map((item) => (
          <details
            key={item.question}
            className="group rounded-2xl border border-white/10 bg-white/[0.02] open:border-[#D8C78E]/35 transition-colors"
          >
            <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer px-6 py-4 flex items-center justify-between gap-4 text-sm font-semibold font-display text-white select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D8C78E] rounded-2xl">
              <span>{item.question}</span>
              <ChevronDown
                aria-hidden="true"
                className="w-4 h-4 text-[#D8C78E] shrink-0 transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <div className="px-6 pb-5 pt-1 text-xs md:text-sm text-slate-400 leading-relaxed font-sans border-t border-white/5">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </motion.section>
  );
}
