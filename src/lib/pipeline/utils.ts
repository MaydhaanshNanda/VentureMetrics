import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';

export const GEMINI_MODELS = [
  'gemini-2.5-flash',
  'gemini-3.5-flash-lite',
] as const;

// Standard approximate per-1M-token USD pricing for Gemini Flash models
const MODEL_PRICING: Record<string, { input: number; output: number }> = {
  'gemini-2.5-flash': { input: 0.15, output: 0.6 },
  'gemini-3.5-flash-lite': { input: 0.075, output: 0.3 },
};

export function computePitchHash(name: string, description: string): string {
  const normalized = `${name.trim().toLowerCase().replace(/\s+/g, ' ')}::${description
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')}`;
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

export function estimateCostUsd(
  model: string,
  inputTokens: number,
  outputTokens: number
): number {
  const pricing = MODEL_PRICING[model] ?? { input: 0.15, output: 0.6 };
  const cost =
    (inputTokens / 1_000_000) * pricing.input +
    (outputTokens / 1_000_000) * pricing.output;
  return Number(cost.toFixed(6));
}

export interface GroundingChunkWeb {
  uri?: string;
  title?: string;
}

export interface GroundingChunk {
  web?: GroundingChunkWeb;
}

export interface GroundingSupport {
  segment?: {
    text?: string;
  };
  groundingChunkIndices?: number[];
}

export interface GroundingMetadata {
  groundingChunks?: GroundingChunk[];
  groundingSupports?: GroundingSupport[];
}

export interface GeminiCallResult {
  text: string;
  modelUsed: string;
  inputTokens: number;
  outputTokens: number;
  groundingMetadata?: GroundingMetadata;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableError(message: string): boolean {
  return (
    message.includes('429') ||
    message.includes('RESOURCE_EXHAUSTED') ||
    message.includes('503')
  );
}

function parseRetryDelayMs(message: string, attempt: number): number {
  const match = message.match(/retryDelay["']?\s*[:=]\s*["']?(\d+(?:\.\d+)?)s/i);
  if (match) {
    const parsedSeconds = Number(match[1]);
    if (Number.isFinite(parsedSeconds) && parsedSeconds > 0) {
      return Math.min(5_000, Math.ceil(parsedSeconds * 1000) + 500);
    }
  }
  const defaultDelays = [1_500, 3_500];
  return defaultDelays[attempt] ?? 3_500;
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)
    ),
  ]);
}

export async function callGeminiWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: string;
    config?: Record<string, unknown>;
    preferredModels?: readonly string[];
  }
): Promise<GeminiCallResult> {
  const models = params.preferredModels ?? GEMINI_MODELS;
  const maxRounds = 2;
  let lastError: unknown = null;

  for (let round = 0; round < maxRounds; round++) {
    for (const model of models) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model,
            contents: params.contents,
            config: params.config as never,
          }),
          25_000,
          `Gemini ${model}`
        );

        if (response && response.text) {
          const usage = response.usageMetadata;
          const candidate = response.candidates?.[0] as
            | { groundingMetadata?: GroundingMetadata }
            | undefined;

          return {
            text: response.text,
            modelUsed: model,
            inputTokens: usage?.promptTokenCount ?? 0,
            outputTokens: usage?.candidatesTokenCount ?? 0,
            groundingMetadata: candidate?.groundingMetadata,
          };
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        lastError = err;
        console.warn(`Model ${model} failed or busy (round ${round + 1}/${maxRounds}):`, msg);

        // If retryable, immediately try the next fallback model before sleeping
        if (!isRetryableError(msg)) {
          continue;
        }
      }
    }

    if (round < maxRounds - 1) {
      const msg = lastError instanceof Error ? lastError.message : String(lastError ?? '');
      const delayMs = parseRetryDelayMs(msg, round);
      await sleep(delayMs);
    }
  }

  throw (
    lastError ??
    new Error(
      'All Gemini models are currently busy or unavailable. Please try again shortly.'
    )
  );
}

export function isValidHttpUrl(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
