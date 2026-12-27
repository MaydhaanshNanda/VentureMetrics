import { GoogleGenAI } from '@google/genai';
import { ExtractedClaim } from '@/types';
import { callGeminiWithFallback } from './utils';

const extractSchema = {
  type: 'OBJECT',
  properties: {
    claims: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          id: { type: 'STRING' },
          text: { type: 'STRING' },
          category: {
            type: 'STRING',
            enum: ['Market', 'Competition', 'Business Model', 'Traction/Tech'],
          },
          searchQuery: { type: 'STRING' },
        },
        required: ['id', 'text', 'category', 'searchQuery'],
      },
    },
  },
  required: ['claims'],
};

export interface ExtractClaimsOutput {
  claims: ExtractedClaim[];
  modelUsed: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
}

export async function extractClaims(
  ai: GoogleGenAI,
  startupName: string,
  startupDescription: string
): Promise<ExtractClaimsOutput> {
  const start = Date.now();

  const prompt = `You are a venture analyst performing due diligence on a startup pitch.
Extract 5 to 8 atomic, externally verifiable claims from the pitch below.

Startup Name: ${startupName}
Startup Description: ${startupDescription}

Rules:
- Categorize each claim strictly as one of: "Market", "Competition", "Business Model", "Traction/Tech".
- Make each claim concise, specific, and self-contained.
- Assign sequential IDs: "c1", "c2", ...
- For each claim, write a concise web search query (4-8 words) to verify it against real-world data, competitors, or market reports.
- If the pitch is vague, still extract 5 testable assumptions implied by the pitch (e.g., market demand, existing competitors, monetization viability).`;

  const result = await callGeminiWithFallback(ai, {
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: extractSchema,
    },
  });

  const parsed = JSON.parse(result.text) as { claims: ExtractedClaim[] };
  const claims = (parsed.claims || []).slice(0, 8).map((c, idx) => ({
    id: c.id || `c${idx + 1}`,
    text: c.text,
    category: c.category,
    searchQuery: c.searchQuery,
  }));

  return {
    claims,
    modelUsed: result.modelUsed,
    inputTokens: result.inputTokens,
    outputTokens: result.outputTokens,
    latencyMs: Date.now() - start,
  };
}
