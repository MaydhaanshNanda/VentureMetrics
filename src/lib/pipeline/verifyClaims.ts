import { GoogleGenAI } from '@google/genai';
import {
  Competitor,
  EvidenceItem,
  ExtractedClaim,
  RevenueModel,
  Risk,
  VerifiedClaim,
} from '@/types';
import { callGeminiWithFallback } from './utils';

const verifySchema = {
  type: 'OBJECT',
  properties: {
    verifiedClaims: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          id: { type: 'STRING' },
          verdict: {
            type: 'STRING',
            enum: [
              'Supported',
              'Partially Supported',
              'Unsupported',
              'Contradicted',
            ],
          },
          reasoning: { type: 'STRING' },
          sourceUrl: { type: 'STRING' },
          sourceTitle: { type: 'STRING' },
          evidenceSnippet: { type: 'STRING' },
        },
        required: ['id', 'verdict', 'reasoning'],
      },
    },
    marketPotentialAnalysis: { type: 'STRING' },
    scalabilityAnalysis: { type: 'STRING' },
    revenueModels: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          model: { type: 'STRING' },
          description: { type: 'STRING' },
          viability: { type: 'STRING', enum: ['High', 'Medium', 'Low'] },
        },
        required: ['model', 'description', 'viability'],
      },
    },
    majorRisks: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          risk: { type: 'STRING' },
          impact: { type: 'STRING', enum: ['High', 'Medium', 'Low'] },
          mitigation: { type: 'STRING' },
        },
        required: ['risk', 'impact', 'mitigation'],
      },
    },
    competitors: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          differentiation: { type: 'STRING' },
        },
        required: ['name', 'differentiation'],
      },
    },
    summary: { type: 'STRING' },
  },
  required: [
    'verifiedClaims',
    'marketPotentialAnalysis',
    'scalabilityAnalysis',
    'revenueModels',
    'majorRisks',
    'competitors',
    'summary',
  ],
};

export interface VerifyClaimsOutput {
  claims: VerifiedClaim[];
  marketPotentialAnalysis: string;
  scalabilityAnalysis: string;
  revenueModels: RevenueModel[];
  majorRisks: Risk[];
  competitors: Competitor[];
  summary: string;
  modelUsed: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
}

interface RawVerifiedClaim {
  id: string;
  verdict: VerifiedClaim['verdict'];
  reasoning: string;
  sourceUrl?: string;
  sourceTitle?: string;
  evidenceSnippet?: string;
}

export async function verifyClaims(
  ai: GoogleGenAI,
  startupName: string,
  startupDescription: string,
  extractedClaims: ExtractedClaim[],
  evidence: EvidenceItem[]
): Promise<VerifyClaimsOutput> {
  const start = Date.now();

  const validUrlMap = new Map<string, EvidenceItem>();
  for (const item of evidence) {
    validUrlMap.set(item.sourceUrl, item);
  }

  const evidenceBlock =
    evidence.length === 0
      ? 'NO EXTERNAL EVIDENCE RETRIEVED. Mark claims as "Unsupported" unless logically contradicted by the pitch itself.'
      : evidence
          .map(
            (e, idx) =>
              `[E${idx + 1}] (claim ${e.claimId}) Title: ${e.sourceTitle}\nURL: ${e.sourceUrl}\nSnippet: ${e.evidenceSnippet}`
          )
          .join('\n\n');

  const claimsBlock = extractedClaims
    .map((c) => `[${c.id}] (${c.category}) ${c.text}`)
    .join('\n');

  const prompt = `You are a strict, skeptical venture diligence verifier.
Verify each extracted claim STRICTLY against the retrieved external evidence below.

Startup Name: ${startupName}
Startup Description: ${startupDescription}

Extracted Claims:
${claimsBlock}

Retrieved External Evidence:
${evidenceBlock}

STRICT RULES:
1. Assign each claim one verdict: "Supported", "Partially Supported", "Unsupported", or "Contradicted".
2. You MUST ONLY cite a sourceUrl that appears VERBATIM in the Retrieved External Evidence above. NEVER invent, guess, or alter URLs.
3. If no retrieved evidence backs a claim, label it "Unsupported" and omit sourceUrl/evidenceSnippet.
4. Do NOT output numeric scores — scoring is computed deterministically outside the LLM.
5. Also provide grounded qualitative analysis: marketPotentialAnalysis, scalabilityAnalysis, 3 revenueModels, at least 3 majorRisks (with impact & mitigation), real competitors (with differentiation), and a concise executive summary.`;

  const result = await callGeminiWithFallback(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: verifySchema,
    },
  });

  const parsed = JSON.parse(result.text) as {
    verifiedClaims: RawVerifiedClaim[];
    marketPotentialAnalysis: string;
    scalabilityAnalysis: string;
    revenueModels: RevenueModel[];
    majorRisks: Risk[];
    competitors: Competitor[];
    summary: string;
  };

  // Enforce citation faithfulness: strip any URL not present in retrieved evidence
  const verifiedMap = new Map<string, RawVerifiedClaim>();
  for (const vc of parsed.verifiedClaims ?? []) {
    verifiedMap.set(vc.id, vc);
  }

  const claims: VerifiedClaim[] = extractedClaims.map((ec) => {
    const raw = verifiedMap.get(ec.id);
    if (!raw) {
      return {
        id: ec.id,
        text: ec.text,
        category: ec.category,
        verdict: 'Unsupported',
        reasoning: 'No verification output returned for this claim.',
      };
    }

    const matchedEvidence = raw.sourceUrl
      ? validUrlMap.get(raw.sourceUrl)
      : undefined;

    if (matchedEvidence) {
      return {
        id: ec.id,
        text: ec.text,
        category: ec.category,
        verdict: raw.verdict,
        reasoning: raw.reasoning,
        sourceTitle: matchedEvidence.sourceTitle,
        sourceUrl: matchedEvidence.sourceUrl,
        evidenceSnippet: raw.evidenceSnippet || matchedEvidence.evidenceSnippet,
      };
    }

    // Downgrade citation if URL was not verbatim in retrieved set
    return {
      id: ec.id,
      text: ec.text,
      category: ec.category,
      verdict:
        raw.verdict === 'Supported' ? 'Partially Supported' : raw.verdict,
      reasoning: raw.reasoning,
    };
  });

  return {
    claims,
    marketPotentialAnalysis: parsed.marketPotentialAnalysis,
    scalabilityAnalysis: parsed.scalabilityAnalysis,
    revenueModels: parsed.revenueModels ?? [],
    majorRisks: parsed.majorRisks ?? [],
    competitors: parsed.competitors ?? [],
    summary: parsed.summary,
    modelUsed: result.modelUsed,
    inputTokens: result.inputTokens,
    outputTokens: result.outputTokens,
    latencyMs: Date.now() - start,
  };
}
