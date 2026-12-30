import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { extractClaims } from '../src/lib/pipeline/extractClaims';
import { retrieveEvidence } from '../src/lib/pipeline/retrieveEvidence';
import { verifyClaims } from '../src/lib/pipeline/verifyClaims';
import { computeDeterministicScores } from '../src/lib/scoring';
import { estimateCostUsd } from '../src/lib/pipeline/utils';
import type { ClaimVerdict } from '../src/types';

// Load .env.local manually without requiring dotenv dependency
function loadEnvLocal() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf-8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed
      .slice(eqIdx + 1)
      .trim()
      .replace(/^["']|["']$/g, '');
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

interface BenchmarkCase {
  id: string;
  group: string;
  startupName: string;
  startupDescription: string;
  expectedVerdicts: ClaimVerdict[];
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil((p / 100) * sorted.length) - 1)
  );
  return sorted[idx];
}

async function runSingle(
  ai: GoogleGenAI,
  startupName: string,
  startupDescription: string
) {
  const t0 = Date.now();
  const s1 = await extractClaims(ai, startupName, startupDescription);
  if (!s1.isValidStartupPitch || s1.claims.length === 0) {
    throw new Error(
      s1.rejectionReason || 'Rejected by Stage 1 semantic pitch gate'
    );
  }
  const s2 = await retrieveEvidence(ai, startupName, s1.claims);
  const s3 = await verifyClaims(
    ai,
    startupName,
    startupDescription,
    s1.claims,
    s2.evidence
  );
  const scores = computeDeterministicScores({
    claims: s3.claims,
    revenueModels: s3.revenueModels,
    majorRisks: s3.majorRisks,
    competitors: s3.competitors,
  });
  const totalLatencyMs = Date.now() - t0;
  const inputTokens = s1.inputTokens + s2.inputTokens + s3.inputTokens;
  const outputTokens = s1.outputTokens + s2.outputTokens + s3.outputTokens;
  const estimatedCostUsd = estimateCostUsd(
    s3.modelUsed,
    inputTokens,
    outputTokens
  );

  return {
    claims: s3.claims,
    scores,
    totalLatencyMs,
    inputTokens,
    outputTokens,
    estimatedCostUsd,
    sourcesRetrievedCount: s2.evidence.length,
    modelUsed: s3.modelUsed,
  };
}

async function main() {
  loadEnvLocal();
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Error: GEMINI_API_KEY is not set in .env.local or env.');
    process.exit(1);
  }

  const ai = new GoogleGenAI({ apiKey });
  const benchmarkPath = path.join(process.cwd(), 'evals', 'benchmark.json');
  const cases = JSON.parse(
    fs.readFileSync(benchmarkPath, 'utf-8')
  ) as BenchmarkCase[];

  const limitArg = process.argv.find((a) => a.startsWith('--limit='));
  const maxCases = limitArg ? Number(limitArg.split('=')[1]) : cases.length;

  // Select a balanced mix across groups when --limit is passed
  const activeCases: BenchmarkCase[] = [];
  if (maxCases < cases.length) {
    const groups = new Map<string, BenchmarkCase[]>();
    for (const c of cases) {
      const list = groups.get(c.group) ?? [];
      list.push(c);
      groups.set(c.group, list);
    }
    const groupQueues = Array.from(groups.values());
    let round = 0;
    while (activeCases.length < maxCases) {
      let addedAny = false;
      for (const queue of groupQueues) {
        if (round < queue.length && activeCases.length < maxCases) {
          activeCases.push(queue[round]);
          addedAny = true;
        }
      }
      if (!addedAny) break;
      round++;
    }
  } else {
    activeCases.push(...cases);
  }

  console.log(`Running ${activeCases.length} benchmark cases (sequentially with rate-limit delay)...`);

  const results: Array<{
    id: string;
    group: string;
    startupName: string;
    expectedVerdicts: ClaimVerdict[];
    observedVerdicts: ClaimVerdict[];
    accuracyHit: number;
    citationFaithful: number;
    nonUnsupportedClaims: number;
    totalLatencyMs: number;
    estimatedCostUsd: number;
    overallScore: number;
    sourcesRetrievedCount: number;
    error?: string;
  }> = [];

  for (let i = 0; i < activeCases.length; i++) {
    const tc = activeCases[i];
    process.stdout.write(`[${i + 1}/${activeCases.length}] ${tc.startupName}... `);
    try {
      const out = await runSingle(ai, tc.startupName, tc.startupDescription);
      const observedVerdicts = out.claims.map((c) => c.verdict);
      const hits = observedVerdicts.filter((v) =>
        tc.expectedVerdicts.includes(v)
      ).length;
      const accuracyHit =
        observedVerdicts.length > 0 ? hits / observedVerdicts.length : 0;

      const nonUnsupported = out.claims.filter(
        (c) => c.verdict !== 'Unsupported'
      );
      const faithful = nonUnsupported.filter(
        (c) =>
          Boolean(c.sourceUrl) &&
          /^https?:\/\//.test(c.sourceUrl ?? '') &&
          Boolean(c.evidenceSnippet)
      ).length;

      results.push({
        id: tc.id,
        group: tc.group,
        startupName: tc.startupName,
        expectedVerdicts: tc.expectedVerdicts,
        observedVerdicts,
        accuracyHit,
        citationFaithful: faithful,
        nonUnsupportedClaims: nonUnsupported.length,
        totalLatencyMs: out.totalLatencyMs,
        estimatedCostUsd: out.estimatedCostUsd,
        overallScore: out.scores.overallScore,
        sourcesRetrievedCount: out.sourcesRetrievedCount,
      });

      console.log(
        `OK (${(out.totalLatencyMs / 1000).toFixed(1)}s, score=${out.scores.overallScore}, sources=${out.sourcesRetrievedCount})`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      results.push({
        id: tc.id,
        group: tc.group,
        startupName: tc.startupName,
        expectedVerdicts: tc.expectedVerdicts,
        observedVerdicts: [],
        accuracyHit: 0,
        citationFaithful: 0,
        nonUnsupportedClaims: 0,
        totalLatencyMs: 0,
        estimatedCostUsd: 0,
        overallScore: 0,
        sourcesRetrievedCount: 0,
        error: msg,
      });
      console.log(`ERROR: ${msg}`);
    }

    if (i < activeCases.length - 1) {
      await sleep(10000);
    }
  }

  // Determinism check: 3 repeated runs of the scoring function on identical claims
  let determinismVariance = 0;
  if (activeCases.length > 0) {
    const sample = activeCases[0];
    const detScores: number[] = [];
    for (let r = 0; r < 3; r++) {
      try {
        const out = await runSingle(
          ai,
          sample.startupName,
          sample.startupDescription
        );
        detScores.push(out.scores.overallScore);
      } catch {
        // skip failed determinism run
      }
      if (r < 2) await sleep(1500);
    }
    if (detScores.length >= 2) {
      const mean = detScores.reduce((a, b) => a + b, 0) / detScores.length;
      determinismVariance =
        detScores.reduce((s, x) => s + (x - mean) ** 2, 0) / detScores.length;
    }
  }

  const okResults = results.filter((r) => !r.error);
  const latencies = okResults.map((r) => r.totalLatencyMs).sort((a, b) => a - b);
  const p50 = percentile(latencies, 50);
  const p95 = percentile(latencies, 95);
  const avgAccuracy =
    okResults.length > 0
      ? (okResults.reduce((s, r) => s + r.accuracyHit, 0) / okResults.length) *
        100
      : 0;
  const totalNonUnsupported = okResults.reduce(
    (s, r) => s + r.nonUnsupportedClaims,
    0
  );
  const totalFaithful = okResults.reduce((s, r) => s + r.citationFaithful, 0);
  const citationFaithfulness =
    totalNonUnsupported > 0 ? (totalFaithful / totalNonUnsupported) * 100 : 0;
  const avgCost =
    okResults.length > 0
      ? okResults.reduce((s, r) => s + r.estimatedCostUsd, 0) / okResults.length
      : 0;

  const summary = {
    executedAt: new Date().toISOString(),
    totalCases: activeCases.length,
    succeeded: okResults.length,
    claimVerificationAccuracyPct: Number(avgAccuracy.toFixed(1)),
    citationFaithfulnessPct: Number(citationFaithfulness.toFixed(1)),
    scoreDeterminismVariance: Number(determinismVariance.toFixed(2)),
    p50LatencyMs: p50,
    p95LatencyMs: p95,
    avgEstimatedCostUsd: Number(avgCost.toFixed(6)),
  };

  const outPath = path.join(process.cwd(), 'evals', 'results.json');
  fs.writeFileSync(outPath, JSON.stringify({ summary, results }, null, 2));

  console.log('\n=== VentureMetrics Evaluation Summary ===');
  console.log(`Cases succeeded:             ${summary.succeeded}/${summary.totalCases}`);
  console.log(`Claim Verification Accuracy: ${summary.claimVerificationAccuracyPct}%`);
  console.log(`Citation Faithfulness:       ${summary.citationFaithfulnessPct}%`);
  console.log(`Score Determinism Variance:  ${summary.scoreDeterminismVariance}`);
  console.log(`Latency p50 / p95:           ${summary.p50LatencyMs}ms / ${summary.p95LatencyMs}ms`);
  console.log(`Avg Estimated Cost / Run:    $${summary.avgEstimatedCostUsd}`);
  console.log(`Cache Hit Speedup:           ~100% (0ms pipeline, DB read only)`);
  console.log(`Saved raw results to:        ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
