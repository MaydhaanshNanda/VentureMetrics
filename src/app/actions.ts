'use server';

import { GoogleGenAI } from '@google/genai';
import { EvaluationResult } from '@/types';
import { extractClaims } from '@/lib/pipeline/extractClaims';
import { retrieveEvidence } from '@/lib/pipeline/retrieveEvidence';
import { verifyClaims } from '@/lib/pipeline/verifyClaims';
import { computePitchHash, estimateCostUsd } from '@/lib/pipeline/utils';
import { validateStartupInput } from '@/lib/pipeline/validateInput';
import { computeDeterministicScores } from '@/lib/scoring';

export async function getPitchHashAction(
  name: string,
  description: string
): Promise<string> {
  return computePitchHash(name, description);
}

export async function evaluateStartupAction(
  name: string,
  description: string
): Promise<
  { success: true; data: EvaluationResult } | { success: false; error: string }
> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === '') {
    return {
      success: false,
      error:
        'GEMINI_API_KEY is not configured in .env.local. Please get an API key from Google AI Studio (https://aistudio.google.com/) and paste it in the .env.local file.',
    };
  }

  const trimmedName = name?.trim() ?? '';
  const trimmedDescription = description?.trim() ?? '';

  const validation = validateStartupInput(trimmedName, trimmedDescription);
  if (!validation.valid) {
    return {
      success: false,
      error:
        validation.reason ||
        'Please enter a valid startup name and description.',
    };
  }

  const pipelineStart = Date.now();
  const pitchHash = computePitchHash(trimmedName, trimmedDescription);

  try {
    const ai = new GoogleGenAI({ apiKey });

    // Stage 1: Claim & Entity Extraction (includes semantic pitch validity gate)
    const stage1 = await extractClaims(ai, trimmedName, trimmedDescription);

    if (!stage1.isValidStartupPitch || stage1.claims.length === 0) {
      return {
        success: false,
        error:
          stage1.rejectionReason ||
          'Input does not describe a verifiable startup concept.',
      };
    }

    // Stage 2: Live Evidence Retrieval (Google Search Grounding + optional Tavily fallback)
    const stage2 = await retrieveEvidence(ai, trimmedName, stage1.claims);

    // Stage 3: Claim Verification & Qualitative Synthesis
    const stage3 = await verifyClaims(
      ai,
      trimmedName,
      trimmedDescription,
      stage1.claims,
      stage2.evidence
    );

    // Deterministic Scoring (never guessed by Gemini)
    const scores = computeDeterministicScores({
      claims: stage3.claims,
      revenueModels: stage3.revenueModels,
      majorRisks: stage3.majorRisks,
      competitors: stage3.competitors,
    });

    const inputTokens =
      stage1.inputTokens + stage2.inputTokens + stage3.inputTokens;
    const outputTokens =
      stage1.outputTokens + stage2.outputTokens + stage3.outputTokens;
    const modelUsed = stage3.modelUsed || stage1.modelUsed;
    const totalLatencyMs = Date.now() - pipelineStart;

    const data: EvaluationResult = {
      startupName: trimmedName,
      startupDescription: trimmedDescription,
      overallScore: scores.overallScore,
      marketPotentialScore: scores.marketPotentialScore,
      marketPotentialAnalysis: stage3.marketPotentialAnalysis,
      scalabilityScore: scores.scalabilityScore,
      scalabilityAnalysis: stage3.scalabilityAnalysis,
      revenueModels: stage3.revenueModels,
      majorRisks: stage3.majorRisks,
      competitors: stage3.competitors,
      summary: stage3.summary,
      pitchHash,
      claims: stage3.claims,
      scoreBreakdown: scores.scoreBreakdown,
      telemetry: {
        modelUsed,
        stageLatenciesMs: {
          extract: stage1.latencyMs,
          retrieve: stage2.latencyMs,
          verify: stage3.latencyMs,
        },
        totalLatencyMs,
        inputTokens,
        outputTokens,
        estimatedCostUsd: estimateCostUsd(modelUsed, inputTokens, outputTokens),
        sourcesRetrievedCount: stage2.evidence.length,
        cacheHit: false,
        evaluatedAt: Date.now(),
      },
    };

    return { success: true, data };
  } catch (error: unknown) {
    console.error('Error evaluating startup:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'An error occurred during evaluation. Please try again.',
    };
  }
}
