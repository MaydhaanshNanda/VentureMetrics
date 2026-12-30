'use client';

import React, { useEffect, useState } from 'react';
import {
  ClaimVerdict,
  EvaluationResult,
  ScoreBreakdownItem,
} from '@/types';
import {
  ArrowLeft,
  Copy,
  Check,
  TrendingUp,
  Scale,
  DollarSign,
  AlertTriangle,
  Users,
  Compass,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Activity,
} from 'lucide-react';
import { motion } from 'framer-motion';
import GlassCard from './GlassCard';

interface ParameterCardProps {
  title: string;
  icon: React.ReactNode;
  score: number;
  analysis: string;
  breakdown?: ScoreBreakdownItem[];
}

function ParameterCard({
  title,
  icon,
  score,
  analysis,
  breakdown = [],
}: ParameterCardProps) {
  return (
    <GlassCard className="rounded-3xl p-6 flex flex-col justify-between cursor-default transition-all duration-300">
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase font-display flex items-center gap-1.5">
            {icon}
            {title}
          </h3>
          <span className="text-lg font-bold font-display text-white">
            {score}/100
          </span>
        </div>

        {/* Main Progress Bar */}
        <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-white/5">
          <motion.div
            className="h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            style={{
              background: 'linear-gradient(90deg, #3b82f6 0%, #60a5fa 100%)',
            }}
          />
        </div>

        {/* Real Deterministic Score Breakdown Bars */}
        {breakdown.length > 0 && (
          <div className="space-y-2.5 pt-1">
            {breakdown.map((item) => {
              const pct =
                item.maxPoints > 0
                  ? Math.min(100, Math.round((item.points / item.maxPoints) * 100))
                  : 0;
              return (
                <div key={item.key} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-sans">
                    <span className="text-slate-400 truncate pr-2">
                      {item.label}
                    </span>
                    <span className="text-slate-200 font-mono tabular-nums flex-shrink-0">
                      {item.points}/{item.maxPoints}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden border border-white/5">
                    <motion.div
                      className="h-full rounded-full bg-blue-400/80"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="text-xs text-slate-300 font-sans leading-relaxed pt-1">
          {analysis}
        </p>
      </div>
    </GlassCard>
  );
}

interface DashboardProps {
  result: EvaluationResult;
  onReset: () => void;
  onForceRefresh?: () => void;
}

function getVerdictBadgeClasses(verdict: ClaimVerdict): string {
  switch (verdict) {
    case 'Supported':
      return 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300';
    case 'Partially Supported':
      return 'bg-amber-500/15 border-amber-500/30 text-amber-300';
    case 'Contradicted':
      return 'bg-rose-500/15 border-rose-500/30 text-rose-300';
    case 'Unsupported':
    default:
      return 'bg-slate-500/15 border-slate-500/30 text-slate-300';
  }
}

export default function Dashboard({
  result,
  onReset,
  onForceRefresh,
}: DashboardProps) {
  const [copied, setCopied] = useState(false);
  const [dashOffset, setDashOffset] = useState(283);

  useEffect(() => {
    const percentage = result.overallScore / 100;
    const targetOffset = 283 - 283 * percentage;
    const timer = setTimeout(() => {
      setDashOffset(targetOffset);
    }, 150);
    return () => clearTimeout(timer);
  }, [result.overallScore]);

  const marketBreakdown = (result.scoreBreakdown ?? []).filter(
    (b) => b.category === 'market'
  );
  const scalabilityBreakdown = (result.scoreBreakdown ?? []).filter(
    (b) => b.category === 'scalability'
  );
  const overallBreakdown = (result.scoreBreakdown ?? []).filter(
    (b) => b.category === 'overall'
  );

  const handleCopyMarkdown = () => {
    const t = result.telemetry;
    const claimsMd = (result.claims ?? [])
      .map((c) => {
        const citation = c.sourceUrl
          ? `\n  - *Source:* [${c.sourceTitle || c.sourceUrl}](${c.sourceUrl})`
          : '';
        const quote = c.evidenceSnippet
          ? `\n  - *Evidence:* "${c.evidenceSnippet}"`
          : '';
        return `- **[${c.verdict}]** (${c.category}) ${c.text}\n  - *Reasoning:* ${c.reasoning}${quote}${citation}`;
      })
      .join('\n');

    const telemetryMd = t
      ? `\n### Pipeline Telemetry\n- **Model:** ${t.modelUsed}\n- **Total Latency:** ${(t.totalLatencyMs / 1000).toFixed(2)}s (extract ${t.stageLatenciesMs.extract}ms / retrieve ${t.stageLatenciesMs.retrieve}ms / verify ${t.stageLatenciesMs.verify}ms)\n- **Sources Retrieved:** ${t.sourcesRetrievedCount}\n- **Tokens:** ${t.inputTokens} in / ${t.outputTokens} out\n- **Est. Cost:** $${t.estimatedCostUsd.toFixed(6)}\n- **Cache:** ${t.cacheHit ? 'HIT' : 'MISS'}\n`
      : '';

    const breakdownMd = (result.scoreBreakdown ?? [])
      .map((b) => `- **${b.label}:** ${b.points}/${b.maxPoints} — ${b.rationale}`)
      .join('\n');

    const markdown = `# Evaluation Report: ${result.startupName}
## Overall Score: ${result.overallScore}/100

### Description
${result.startupDescription}

### Executive Summary
${result.summary}
${telemetryMd}
### Market Potential (Score: ${result.marketPotentialScore}/100)
${result.marketPotentialAnalysis}

### Scalability (Score: ${result.scalabilityScore}/100)
${result.scalabilityAnalysis}
${breakdownMd ? `\n### Deterministic Score Breakdown\n${breakdownMd}\n` : ''}${claimsMd ? `\n### Claim Verification Ledger\n${claimsMd}\n` : ''}
### Proposed Revenue Models
${result.revenueModels.map((rm) => `- **${rm.model}** (Viability: ${rm.viability})\n  ${rm.description}`).join('\n')}

### Major Risks & Mitigations
${result.majorRisks.map((r) => `- **${r.risk}** (Impact: ${r.impact})\n  *Mitigation:* ${r.mitigation}`).join('\n')}

### Competitor Analysis & Moat
${result.competitors.map((c) => `- **${c.name}**\n  *Differentiation:* ${c.differentiation}`).join('\n')}
`;

    const markCopied = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(markdown)
        .then(markCopied)
        .catch(() => {
          const ta = document.createElement('textarea');
          ta.value = markdown;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand('copy');
          } catch {
            // ignore
          }
          document.body.removeChild(ta);
          markCopied();
        });
    } else {
      markCopied();
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-white border-white/20 bg-white/5';
    if (score >= 60) return 'text-slate-300 border-white/10 bg-white/3';
    return 'text-slate-400 border-white/5 bg-white/2';
  };

  const getScoreText = (score: number) => {
    if (score >= 80) return 'Strong Concept';
    if (score >= 60) return 'Moderate Viability';
    return 'High-Risk Concept';
  };

  const getImpactBadge = (impact: 'High' | 'Medium' | 'Low') => {
    switch (impact) {
      case 'High':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/15 border border-rose-500/30 text-rose-300">
            High Impact
          </span>
        );
      case 'Medium':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-300">
            Medium Impact
          </span>
        );
      case 'Low':
        return (
          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
            Low Impact
          </span>
        );
    }
  };

  const getViabilityBadge = (viability: 'High' | 'Medium' | 'Low') => {
    switch (viability) {
      case 'High':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center gap-1">
            ✦ High Viability
          </span>
        );
      case 'Medium':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center gap-1">
            ⚡ Medium Viability
          </span>
        );
      case 'Low':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/15 border border-rose-500/30 text-rose-300 flex items-center gap-1">
            ⚬ Low Viability
          </span>
        );
    }
  };

  const telemetry = result.telemetry;

  return (
    <div className="w-full max-w-5xl mx-auto pt-24 md:pt-28 space-y-8 animate-fade-in">
      {/* Upper Navigation & Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <button
          onClick={onReset}
          className="glass-button-secondary px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-medium cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Evaluate New Startup
        </button>

        <div className="flex gap-3 w-full sm:w-auto">
          {onForceRefresh && (
            <button
              onClick={onForceRefresh}
              className="flex-1 sm:flex-none glass-button-secondary px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-medium cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Re-run Fresh
            </button>
          )}
          <button
            onClick={handleCopyMarkdown}
            className="flex-1 sm:flex-none glass-button-secondary px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-medium cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-white" />
                Copied Report!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy Report (MD)
              </>
            )}
          </button>
        </div>
      </div>

      {/* Pipeline Telemetry Strip */}
      {telemetry && (
        <GlassCard className="rounded-2xl px-4 py-3" maxTilt={0}>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[11px] font-mono">
            <div className="flex items-center gap-2 text-slate-300">
              <Activity className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-slate-500">LATENCY</span>
              <span className="text-white tabular-nums">
                {(telemetry.totalLatencyMs / 1000).toFixed(2)}s
              </span>
            </div>

            <div className="flex items-center gap-2 text-slate-300">
              <span className="text-slate-500">SOURCES</span>
              <span className="text-white tabular-nums">
                {telemetry.sourcesRetrievedCount}
              </span>
            </div>

            <div className="flex items-center gap-2 text-slate-300">
              <span className="text-slate-500">TOKENS / COST</span>
              <span className="text-white tabular-nums">
                {telemetry.inputTokens + telemetry.outputTokens} · $
                {telemetry.estimatedCostUsd.toFixed(5)}
              </span>
            </div>

            <div className="flex items-center gap-2 text-slate-300">
              <span className="text-slate-500">MODEL</span>
              <span className="text-white">{telemetry.modelUsed}</span>
            </div>

            <span
              className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold uppercase tracking-wider ${
                telemetry.cacheHit
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                  : 'bg-blue-500/15 border-blue-500/30 text-blue-300'
              }`}
            >
              {telemetry.cacheHit ? 'Cache Hit' : 'Cache Miss'}
            </span>
          </div>
        </GlassCard>
      )}

      {/* Header Profile */}
      <GlassCard className="rounded-3xl p-6 md:p-8 text-center" maxTilt={1}>
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-white/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="relative space-y-4">
          <span className="text-xs font-bold tracking-widest text-slate-400 uppercase font-display block">
            GROUNDED EVALUATION SUMMARY
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight font-display text-glow text-white">
            {result.startupName}
          </h1>
          <p className="text-slate-300 font-sans leading-relaxed max-w-3xl mx-auto">
            {result.startupDescription}
          </p>
          <div className="p-4 rounded-2xl bg-white/3 border border-white/5 font-sans text-sm text-slate-300 italic flex gap-3 items-start leading-relaxed text-left max-w-3xl mx-auto">
            <Compass className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
            <span>&ldquo;{result.summary}&rdquo;</span>
          </div>
        </div>
      </GlassCard>

      {/* Main Scoring Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Overall Score Circle */}
        <GlassCard className="rounded-3xl p-6 flex flex-col items-center justify-center text-center">
          <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase font-display mb-4">
            OVERALL SCORE
          </h3>

          <div className="relative w-36 h-36 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="72"
                cy="72"
                r="45"
                stroke="rgba(255,255,255,0.03)"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="72"
                cy="72"
                r="45"
                className="score-ring"
                stroke="url(#overallGrad)"
                strokeWidth="8"
                strokeDasharray="283"
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                fill="transparent"
              />
              <defs>
                <linearGradient
                  id="overallGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#93c5fd" />
                  <stop offset="50%" stopColor="#60a5fa" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-4xl font-extrabold font-display leading-none text-glow text-white tabular-nums">
                {result.overallScore}
              </span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">
                OUT OF 100
              </span>
            </div>
          </div>

          <div
            className={`mt-4 px-3.5 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${getScoreColor(
              result.overallScore
            )}`}
          >
            {getScoreText(result.overallScore)}
          </div>

          {overallBreakdown.length > 0 && (
            <div className="w-full mt-5 pt-4 border-t border-white/5 space-y-2 text-left">
              {overallBreakdown.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between text-[11px]"
                >
                  <span className="text-slate-400">{item.label}</span>
                  <span className="font-mono tabular-nums text-slate-200">
                    {item.points}/{item.maxPoints}
                  </span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        {/* Market Potential Block */}
        <ParameterCard
          title="MARKET POTENTIAL"
          icon={<TrendingUp className="w-4 h-4 text-white" />}
          score={result.marketPotentialScore}
          analysis={result.marketPotentialAnalysis}
          breakdown={marketBreakdown}
        />

        {/* Scalability Block */}
        <ParameterCard
          title="SCALABILITY"
          icon={<Scale className="w-4 h-4 text-white" />}
          score={result.scalabilityScore}
          analysis={result.scalabilityAnalysis}
          breakdown={scalabilityBreakdown}
        />
      </div>

      {/* Claim Verification Ledger */}
      {result.claims && result.claims.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold font-display tracking-wide uppercase text-slate-400 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-white" />
            CLAIM VERIFICATION LEDGER
          </h2>
          <div className="space-y-3">
            {result.claims.map((claim) => (
              <GlassCard
                key={claim.id}
                className="rounded-2xl p-5 space-y-3"
                maxTilt={1}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-[220px]">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-400">
                        {claim.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {claim.id}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-white font-display leading-snug">
                      {claim.text}
                    </h4>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border flex-shrink-0 ${getVerdictBadgeClasses(
                      claim.verdict
                    )}`}
                  >
                    {claim.verdict}
                  </span>
                </div>

                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  {claim.reasoning}
                </p>

                {(claim.evidenceSnippet || claim.sourceUrl) && (
                  <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-2">
                    {claim.evidenceSnippet && (
                      <p className="text-xs text-slate-400 italic leading-relaxed">
                        &ldquo;{claim.evidenceSnippet}&rdquo;
                      </p>
                    )}
                    {claim.sourceUrl && (
                      <a
                        href={claim.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[11px] font-mono text-blue-400 hover:text-blue-300 transition-colors break-all"
                      >
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                        <span>{claim.sourceTitle || claim.sourceUrl}</span>
                      </a>
                    )}
                  </div>
                )}
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* Revenue Models Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold font-display tracking-wide uppercase text-slate-400 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-white" />
          REVENUE MODEL SUGGESTIONS
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {result.revenueModels.map((item, idx) => (
            <GlassCard
              key={idx}
              className="rounded-2xl p-5 space-y-3 flex flex-col justify-between"
              maxTilt={3}
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <h4 className="font-bold text-slate-200 font-display text-sm leading-snug">
                    {item.model}
                  </h4>
                  {getViabilityBadge(item.viability)}
                </div>
                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  {item.description}
                </p>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Risks & Competitors Double Column */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risks Box */}
        <GlassCard className="rounded-3xl p-6 md:p-8 space-y-4" maxTilt={2}>
          <h2 className="text-lg font-bold font-display tracking-wide uppercase text-slate-400 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-slate-400" />
            MAJOR RISKS &amp; MITIGATIONS
          </h2>
          <div className="space-y-4 divide-y divide-white/5">
            {result.majorRisks.map((item, idx) => (
              <div key={idx} className="pt-4 first:pt-0 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-slate-200 font-display leading-tight">
                    {item.risk}
                  </h4>
                  {getImpactBadge(item.impact)}
                </div>
                <div className="text-xs font-sans text-slate-300 leading-relaxed bg-white/2 border border-white/5 p-3 rounded-xl">
                  <span className="font-semibold text-white block mb-0.5">
                    Mitigation Strategy:
                  </span>
                  {item.mitigation}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        {/* Competitor Analysis Box */}
        <GlassCard className="rounded-3xl p-6 md:p-8 space-y-4" maxTilt={2}>
          <h2 className="text-lg font-bold font-display tracking-wide uppercase text-slate-400 flex items-center gap-2">
            <Users className="w-5 h-5 text-slate-400" />
            COMPETITOR ANALYSIS &amp; MOAT
          </h2>
          <div className="space-y-4 divide-y divide-white/5">
            {result.competitors.map((item, idx) => (
              <div key={idx} className="pt-4 first:pt-0 space-y-2">
                <h4 className="text-sm font-semibold text-slate-200 font-display flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                  {item.name}
                </h4>
                <div className="text-xs font-sans text-slate-300 leading-relaxed bg-white/2 border border-white/5 p-3 rounded-xl">
                  <span className="font-semibold text-white block mb-0.5">
                    Differentiation Strategy:
                  </span>
                  {item.differentiation}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
