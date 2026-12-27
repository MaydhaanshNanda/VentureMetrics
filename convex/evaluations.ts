import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const MAX_UNCACHED_PER_HOUR = 10;
const ONE_HOUR_MS = 60 * 60 * 1000;

const evaluationArgs = {
  pitchHash: v.optional(v.string()),
  startupName: v.string(),
  startupDescription: v.string(),
  overallScore: v.number(),
  marketPotentialScore: v.number(),
  marketPotentialAnalysis: v.string(),
  scalabilityScore: v.number(),
  scalabilityAnalysis: v.string(),
  revenueModels: v.array(
    v.object({
      model: v.string(),
      description: v.string(),
      viability: v.union(
        v.literal("High"),
        v.literal("Medium"),
        v.literal("Low")
      ),
    })
  ),
  majorRisks: v.array(
    v.object({
      risk: v.string(),
      impact: v.union(v.literal("High"), v.literal("Medium"), v.literal("Low")),
      mitigation: v.string(),
    })
  ),
  competitors: v.array(
    v.object({
      name: v.string(),
      differentiation: v.string(),
    })
  ),
  claims: v.optional(
    v.array(
      v.object({
        id: v.string(),
        text: v.string(),
        category: v.union(
          v.literal("Market"),
          v.literal("Competition"),
          v.literal("Business Model"),
          v.literal("Traction/Tech")
        ),
        verdict: v.union(
          v.literal("Supported"),
          v.literal("Partially Supported"),
          v.literal("Unsupported"),
          v.literal("Contradicted")
        ),
        reasoning: v.string(),
        sourceTitle: v.optional(v.string()),
        sourceUrl: v.optional(v.string()),
        evidenceSnippet: v.optional(v.string()),
      })
    )
  ),
  scoreBreakdown: v.optional(
    v.array(
      v.object({
        key: v.string(),
        label: v.string(),
        category: v.union(
          v.literal("overall"),
          v.literal("market"),
          v.literal("scalability")
        ),
        points: v.number(),
        maxPoints: v.number(),
        rationale: v.string(),
      })
    )
  ),
  telemetry: v.optional(
    v.object({
      modelUsed: v.string(),
      stageLatenciesMs: v.object({
        extract: v.number(),
        retrieve: v.number(),
        verify: v.number(),
      }),
      totalLatencyMs: v.number(),
      inputTokens: v.number(),
      outputTokens: v.number(),
      estimatedCostUsd: v.number(),
      sourcesRetrievedCount: v.number(),
      cacheHit: v.boolean(),
      evaluatedAt: v.number(),
    })
  ),
  summary: v.string(),
};

// Look up a cached evaluation by SHA-256 pitchHash
export const getCachedByPitchHash = query({
  args: { pitchHash: v.string() },
  handler: async (ctx, args) => {
    const cached = await ctx.db
      .query("evaluations")
      .withIndex("by_pitch_hash", (q) => q.eq("pitchHash", args.pitchHash))
      .order("desc")
      .first();

    return cached ?? null;
  },
});

// Check current user's uncached evaluation quota in the last hour
export const getRateLimitStatus = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return { remaining: MAX_UNCACHED_PER_HOUR, limit: MAX_UNCACHED_PER_HOUR };
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) {
      return { remaining: MAX_UNCACHED_PER_HOUR, limit: MAX_UNCACHED_PER_HOUR };
    }

    const since = Date.now() - ONE_HOUR_MS;
    const recent = await ctx.db
      .query("evaluations")
      .withIndex("by_user_created", (q) =>
        q.eq("userId", user._id).gte("createdAt", since)
      )
      .collect();

    const uncachedCount = recent.filter(
      (e) => e.telemetry?.cacheHit !== true
    ).length;

    return {
      remaining: Math.max(0, MAX_UNCACHED_PER_HOUR - uncachedCount),
      limit: MAX_UNCACHED_PER_HOUR,
    };
  },
});

// Save a new evaluation for the authenticated user (with per-user rate limiting)
export const saveEvaluation = mutation({
  args: evaluationArgs,
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthorized. Please sign in first.");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) {
      throw new Error("User record not found. Please sign in again.");
    }

    // Enforce per-user rate limit (max 10 uncached evaluations/hour)
    if (args.telemetry?.cacheHit !== true) {
      const since = Date.now() - ONE_HOUR_MS;
      const recent = await ctx.db
        .query("evaluations")
        .withIndex("by_user_created", (q) =>
          q.eq("userId", user._id).gte("createdAt", since)
        )
        .collect();

      const uncachedCount = recent.filter(
        (e) => e.telemetry?.cacheHit !== true
      ).length;

      if (uncachedCount >= MAX_UNCACHED_PER_HOUR) {
        throw new Error(
          `Rate limit reached: max ${MAX_UNCACHED_PER_HOUR} uncached evaluations per hour.`
        );
      }
    }

    return await ctx.db.insert("evaluations", {
      userId: user._id,
      ...args,
      createdAt: Date.now(),
    });
  },
});

// Get all evaluations for the authenticated user (newest first)
export const getMyEvaluations = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return [];

    return await ctx.db
      .query("evaluations")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(20);
  },
});

// Delete a specific evaluation owned by the authenticated user
export const deleteEvaluation = mutation({
  args: { evaluationId: v.id("evaluations") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthorized");

    const evaluation = await ctx.db.get(args.evaluationId);
    if (!evaluation) throw new Error("Evaluation not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || evaluation.userId !== user._id) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.evaluationId);
  },
});
