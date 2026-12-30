import { GoogleGenAI } from '@google/genai';
import { EvidenceItem, ExtractedClaim } from '@/types';
import { callGeminiWithFallback, isValidHttpUrl } from './utils';

export interface RetrieveEvidenceOutput {
  evidence: EvidenceItem[];
  modelUsed: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
}

interface TavilyResult {
  title?: string;
  url?: string;
  content?: string;
}

async function fetchTavilyFallback(
  query: string,
  claimId: string
): Promise<EvidenceItem[]> {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey || apiKey.trim() === '') return [];

  try {
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        api_key: apiKey,
        query,
        max_results: 3,
        include_answer: false,
      }),
    });

    if (!res.ok) return [];
    const data = (await res.json()) as { results?: TavilyResult[] };

    return (data.results ?? [])
      .filter((r) => isValidHttpUrl(r.url))
      .map((r) => ({
        claimId,
        sourceTitle: r.title?.trim() || r.url!,
        sourceUrl: r.url!,
        evidenceSnippet: (r.content ?? '').slice(0, 320).trim(),
        provider: 'tavily' as const,
      }))
      .filter((item) => item.evidenceSnippet.length > 0);
  } catch (err) {
    console.warn('Tavily fallback failed:', err);
    return [];
  }
}

export async function retrieveEvidence(
  ai: GoogleGenAI,
  startupName: string,
  claims: ExtractedClaim[]
): Promise<RetrieveEvidenceOutput> {
  const start = Date.now();
  const evidence: EvidenceItem[] = [];
  const seenUrls = new Set<string>();
  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  let modelUsed = 'tavily';

  const hasTavilyKey = Boolean(process.env.TAVILY_API_KEY?.trim());

  // Primary: Tavily live web search (saves a Gemini call per pitch & yields real URLs + verbatim snippets)
  if (hasTavilyKey) {
    const tavilyBatches = await Promise.all(
      claims.slice(0, 6).map((c) => fetchTavilyFallback(c.searchQuery, c.id))
    );
    for (const batch of tavilyBatches) {
      for (const item of batch) {
        if (!seenUrls.has(item.sourceUrl)) {
          seenUrls.add(item.sourceUrl);
          evidence.push(item);
        }
      }
    }

    if (evidence.length > 0) {
      return {
        evidence: evidence.slice(0, 20),
        modelUsed: 'tavily',
        inputTokens: 0,
        outputTokens: 0,
        latencyMs: Date.now() - start,
      };
    }
  }

  // Fallback: Gemini Google Search Grounding (only when TAVILY_API_KEY is missing or Tavily returned 0 results)
  modelUsed = 'gemini-2.5-flash';
  const claimsList = claims
    .map(
      (c) =>
        `[${c.id}] (${c.category}) ${c.text}\nSearch query: "${c.searchQuery}"`
    )
    .join('\n\n');

  const prompt = `Search the live web to gather factual, neutral external evidence for verifying the following startup claims about "${startupName}".
For each claim, summarize only what real search results state (include market numbers, real competitors, or factual contradictions when found). Do NOT fabricate URLs or sources.

Claims:
${claimsList}`;

  try {
    const result = await callGeminiWithFallback(ai, {
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    modelUsed = result.modelUsed;
    totalInputTokens += result.inputTokens;
    totalOutputTokens += result.outputTokens;

    const chunks = result.groundingMetadata?.groundingChunks ?? [];
    const supports = result.groundingMetadata?.groundingSupports ?? [];

    // Build real evidence items strictly from groundingMetadata
    if (supports.length > 0 && chunks.length > 0) {
      supports.forEach((support, sIdx) => {
        const snippet = support.segment?.text?.trim();
        if (!snippet) return;
        const indices = support.groundingChunkIndices ?? [];
        for (const chunkIdx of indices) {
          const web = chunks[chunkIdx]?.web;
          if (!web || !isValidHttpUrl(web.uri)) continue;

          const dedupeKey = `${web.uri}::${snippet.slice(0, 60)}`;
          if (seenUrls.has(dedupeKey)) continue;
          seenUrls.add(dedupeKey);

          // Assign to matching claim id if present in snippet, else distribute round-robin
          const matchedClaim =
            claims.find((c) => snippet.includes(c.id)) ??
            claims[sIdx % Math.max(1, claims.length)];

          evidence.push({
            claimId: matchedClaim?.id ?? 'c1',
            sourceTitle: web.title?.trim() || web.uri,
            sourceUrl: web.uri,
            evidenceSnippet: snippet.slice(0, 360),
            provider: 'google_search',
          });
        }
      });
    } else if (chunks.length > 0) {
      // Fallback if groundingChunks returned without groundingSupports
      chunks.forEach((chunk, idx) => {
        const web = chunk.web;
        if (!web || !isValidHttpUrl(web.uri)) return;
        if (seenUrls.has(web.uri)) return;
        seenUrls.add(web.uri);

        const claim = claims[idx % Math.max(1, claims.length)];
        evidence.push({
          claimId: claim?.id ?? 'c1',
          sourceTitle: web.title?.trim() || web.uri,
          sourceUrl: web.uri,
          evidenceSnippet: `Grounded web result retrieved for: ${claim?.searchQuery ?? startupName}`,
          provider: 'google_search',
        });
      });
    }
  } catch (err) {
    console.warn('Google Search Grounding failed:', err);
  }

  return {
    evidence: evidence.slice(0, 20),
    modelUsed,
    inputTokens: totalInputTokens,
    outputTokens: totalOutputTokens,
    latencyMs: Date.now() - start,
  };
}
