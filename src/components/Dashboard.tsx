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
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { motion } from 'framer-motion';
import MagicBento from '@/components/MagicBento';

interface ParameterCardProps {
  title: string;
  score: number;
  analysis: string;
  breakdown?: ScoreBreakdownItem[];
}

function ParameterCard({
  title,
  score,
  analysis,
  breakdown = [],
}: ParameterCardProps) {
  return (
      <div className="space-y-4">
        <div className="flex justify-between items-baseline">
          <h3 className="text-sm font-medium text-[#A8ABA4] font-display">
            {title}
          </h3>
          <span className="text-lg font-semibold font-display text-[#F2F2EE] tabular-nums">
            {score}/100
          </span>
        </div>

        <div className="h-1.5 w-full bg-white/6 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-[#D8C78E]"
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ duration: 0.65, ease: [0.2, 0.8, 0.2, 1] }}
          />
        </div>

        {breakdown.length > 0 && (
          <div className="space-y-2.5 pt-1">
            {breakdown.map((item) => {
              const pct =
                item.maxPoints > 0
                  ? Math.min(100, Math.round((item.points / item.maxPoints) * 100))
                  : 0;
              return (
                <div key={item.key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-sans">
                    <span className="text-[#A8ABA4] truncate pr-2">
                      {item.label}
                    </span>
                    <span className="text-[#F2F2EE] font-mono tabular-nums shrink-0">
                      {item.points}/{item.maxPoints}
                    </span>
                  </div>
                  <div className="h-1 w-full bg-white/6 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-[#D8C78E]/65"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="text-sm text-[#A8ABA4] font-sans leading-relaxed pt-1">
          {analysis}
        </p>
      </div>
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
      return 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300';
    case 'Partially Supported':
      return 'bg-amber-500/10 border-amber-500/25 text-amber-200';
    case 'Contradicted':
      return 'bg-rose-500/10 border-rose-500/25 text-rose-300';
    case 'Unsupported':
    default:
      return 'bg-white/5 border-white/10 text-[#A8ABA4]';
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
    }, 120);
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

  const getScoreText = (score: number) => {
    if (score >= 80) return 'Strong concept';
    if (score >= 60) return 'Moderate viability';
    return 'High-risk concept';
  };

  const getImpactBadge = (impact: 'High' | 'Medium' | 'Low') => {
    switch (impact) {
      case 'High':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-mono border bg-rose-500/10 border-rose-500/25 text-rose-300 shrink-0">
            High impact
          </span>
        );
      case 'Medium':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-mono border bg-amber-500/10 border-amber-500/25 text-amber-200 shrink-0">
            Medium impact
          </span>
        );
      case 'Low':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-mono border bg-emerald-500/10 border-emerald-500/25 text-emerald-300 shrink-0">
            Low impact
          </span>
        );
    }
  };

  const getViabilityBadge = (viability: 'High' | 'Medium' | 'Low') => {
    switch (viability) {
      case 'High':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-mono border bg-emerald-500/10 border-emerald-500/25 text-emerald-300 shrink-0">
            High
          </span>
        );
      case 'Medium':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-mono border bg-amber-500/10 border-amber-500/25 text-amber-200 shrink-0">
            Medium
          </span>
        );
      case 'Low':
        return (
          <span className="px-2 py-0.5 rounded text-[11px] font-mono border bg-rose-500/10 border-rose-500/25 text-rose-300 shrink-0">
            Low
          </span>
        );
    }
  };

  const telemetry = result.telemetry;

  return (
    <div className="w-full max-w-5xl mx-auto space-y-8">
      {/* Top Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <button
          type="button"
          onClick={onReset}
          className="glass-button-secondary px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          New evaluation
        </button>

        <div className="flex gap-3 w-full sm:w-auto">
          {onForceRefresh && (
            <button
              type="button"
              onClick={onForceRefresh}
              className="flex-1 sm:flex-none glass-button-secondary px-4 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-medium cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Re-run fresh
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="flex-1 sm:flex-none glass-button-secondary px-4 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-medium cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#D8C78E]" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy markdown
              </>
            )}
          </button>
        </div>
      </div>

      {/* Telemetry Bar */}
      {telemetry && (
        <div className="rounded-xl bg-[#0C0E0D] border border-white/8 px-4 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="text-[#72766F]">Latency</span>
            <span className="text-[#F2F2EE] tabular-nums">
              {(telemetry.totalLatencyMs / 1000).toFixed(2)}s
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[#72766F]">Sources</span>
            <span className="text-[#F2F2EE] tabular-nums">
              {telemetry.sourcesRetrievedCount}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[#72766F]">Tokens / cost</span>
            <span className="text-[#F2F2EE] tabular-nums">
              {telemetry.inputTokens + telemetry.outputTokens} · $
              {telemetry.estimatedCostUsd.toFixed(5)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[#72766F]">Model</span>
            <span className="text-[#F2F2EE]">{telemetry.modelUsed}</span>
          </div>

          <span
            className={`px-2 py-0.5 rounded border text-[11px] font-mono ${
              telemetry.cacheHit
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                : 'bg-white/5 border-white/10 text-[#A8ABA4]'
            }`}
          >
            {telemetry.cacheHit ? 'Cache hit' : 'Cache miss'}
          </span>
        </div>
      )}

      {/* Header Profile */}
      <div className="rounded-2xl bg-[#0C0E0D] border border-white/8 p-6 md:p-8 space-y-4">
        <span className="text-xs font-medium text-[#D8C78E] block">
          Evaluation summary
        </span>
        <h1 className="text-3xl md:text-5xl font-semibold tracking-tight font-display text-[#F2F2EE]">
          {result.startupName}
        </h1>
        <p className="text-sm md:text-base text-[#A8ABA4] font-sans leading-relaxed max-w-3xl">
          {result.startupDescription}
        </p>
        <div className="pt-4 border-t border-white/6 text-sm text-[#F2F2EE] font-sans leading-relaxed max-w-3xl">
          {result.summary}
        </div>
      </div>

      {/* Main Scoring Grid */}
      <MagicBento
        columns={3}
        rowHeight={260}
        flexibleHeight
        gap={20}
        radius={16}
        glowColor="#D8C78E"
        textAutoHide={false}
        enableBorderGlow={true}
        enableSpotlight={true}
        spotlightRadius={320}
        clickEffect={true}
        intro={true}
        items={[
          {
            id: 'overall-score',
            content: (
              <div className="flex flex-col items-center justify-center text-center h-full">
                <h3 className="text-sm font-medium text-[#A8ABA4] font-display mb-4">
                  Overall score
                </h3>

                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="72"
                      cy="72"
                      r="45"
                      stroke="rgba(242,242,238,0.08)"
                      strokeWidth="7"
                      fill="transparent"
                    />
                    <circle
                      cx="72"
                      cy="72"
                      r="45"
                      className="score-ring"
                      stroke="#D8C78E"
                      strokeWidth="7"
                      strokeDasharray="283"
                      strokeDashoffset={dashOffset}
                      strokeLinecap="round"
                      fill="transparent"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-4xl font-semibold font-display leading-none text-[#F2F2EE] tabular-nums">
                      {result.overallScore}
                    </span>
                    <span className="text-[11px] text-[#72766F] font-mono mt-1 tabular-nums">
                      / 100
                    </span>
                  </div>
                </div>

                <div className="mt-4 px-3 py-1 rounded border border-white/10 bg-white/[0.03] text-xs font-medium text-[#F2F2EE]">
                  {getScoreText(result.overallScore)}
                </div>

                {overallBreakdown.length > 0 && (
                  <div className="w-full mt-5 pt-4 border-t border-white/6 space-y-2 text-left">
                    {overallBreakdown.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between text-xs"
                      >
                        <span className="text-[#A8ABA4]">{item.label}</span>
                        <span className="font-mono tabular-nums text-[#F2F2EE]">
                          {item.points}/{item.maxPoints}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ),
          },
          {
            id: 'market-potential',
            content: (
              <ParameterCard
                title="Market potential"
                score={result.marketPotentialScore}
                analysis={result.marketPotentialAnalysis}
                breakdown={marketBreakdown}
              />
            ),
          },
          {
            id: 'scalability',
            content: (
              <ParameterCard
                title="Scalability"
                score={result.scalabilityScore}
                analysis={result.scalabilityAnalysis}
                breakdown={scalabilityBreakdown}
              />
            ),
          },
        ]}
      />

      {/* Claim Verification Ledger */}
      {result.claims && result.claims.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-semibold font-display text-[#F2F2EE]">
              Claim verification ledger
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#72766F]">
              {result.claims.length} claims
            </span>
          </div>

          <div className="rounded-2xl bg-[#0C0E0D] border border-white/8 divide-y divide-white/6 overflow-hidden">
            {result.claims.map((claim) => (
              <div key={claim.id} className="p-5 md:p-6 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-[220px]">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[11px] font-mono text-[#72766F]">
                        {claim.id}
                      </span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white/[0.04] border border-white/8 text-[#A8ABA4]">
                        {claim.category}
                      </span>
                    </div>
                    <h4 className="text-sm font-medium text-[#F2F2EE] font-display leading-snug">
                      {claim.text}
                    </h4>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded border text-[11px] font-mono shrink-0 ${getVerdictBadgeClasses(
                      claim.verdict
                    )}`}
                  >
                    {claim.verdict}
                  </span>
                </div>

                <p className="text-sm text-[#A8ABA4] font-sans leading-relaxed">
                  {claim.reasoning}
                </p>

                {(claim.evidenceSnippet || claim.sourceUrl) && (
                  <div className="p-3.5 rounded-lg bg-[#060706] border border-white/6 space-y-2">
                    {claim.evidenceSnippet && (
                      <p className="text-xs text-[#A8ABA4] leading-relaxed">
                        &ldquo;{claim.evidenceSnippet}&rdquo;
                      </p>
                    )}
                    {claim.sourceUrl && (
                      <a
                        href={claim.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-mono text-[#D8C78E] hover:text-[#e3d4a2] transition-colors break-all"
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span>{claim.sourceTitle || claim.sourceUrl}</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Revenue Models */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold font-display text-[#F2F2EE]">
          Revenue models
        </h2>
        <MagicBento
          columns={3}
          rowHeight={150}
          flexibleHeight
          gap={16}
          radius={16}
          glowColor="#D8C78E"
          textAutoHide={false}
          enableBorderGlow={true}
          enableSpotlight={true}
          spotlightRadius={280}
          clickEffect={true}
          intro={true}
          items={result.revenueModels.map((item, idx) => ({
            id: `revenue-${idx}`,
            content: (
              <div className="space-y-2.5">
                <div className="flex justify-between items-start gap-2">
                  <h4 className="font-medium text-[#F2F2EE] font-display text-sm leading-snug">
                    {item.model}
                  </h4>
                  {getViabilityBadge(item.viability)}
                </div>
                <p className="text-sm text-[#A8ABA4] font-sans leading-relaxed">
                  {item.description}
                </p>
              </div>
            ),
          }))}
        />
      </div>

      {/* Risks & Competitors */}
      <MagicBento
        columns={2}
        rowHeight={220}
        flexibleHeight
        gap={20}
        radius={16}
        glowColor="#D8C78E"
        textAutoHide={false}
        enableBorderGlow={true}
        enableSpotlight={true}
        spotlightRadius={340}
        clickEffect={true}
        intro={true}
        items={[
          {
            id: 'risks',
            content: (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold font-display text-[#F2F2EE]">
                  Risks and mitigations
                </h2>
                <div className="divide-y divide-white/6">
                  {result.majorRisks.map((item, idx) => (
                    <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="text-sm font-medium text-[#F2F2EE] font-display leading-snug">
                          {item.risk}
                        </h4>
                        {getImpactBadge(item.impact)}
                      </div>
                      <p className="text-sm font-sans text-[#A8ABA4] leading-relaxed">
                        <span className="text-[#F2F2EE] font-medium">Mitigation: </span>
                        {item.mitigation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ),
          },
          {
            id: 'competitors',
            content: (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold font-display text-[#F2F2EE]">
                  Competitors and moat
                </h2>
                <div className="divide-y divide-white/6">
                  {result.competitors.map((item, idx) => (
                    <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-2">
                      <h4 className="text-sm font-medium text-[#F2F2EE] font-display">
                        {item.name}
                      </h4>
                      <p className="text-sm font-sans text-[#A8ABA4] leading-relaxed">
                        <span className="text-[#F2F2EE] font-medium">Differentiation: </span>
                        {item.differentiation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
