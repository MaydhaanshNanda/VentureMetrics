import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_clerk_id", ["clerkId"]),

  evaluations: defineTable({
    userId: v.id("users"),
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
        impact: v.union(
          v.literal("High"),
          v.literal("Medium"),
          v.literal("Low")
        ),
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
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_created", ["userId", "createdAt"])
    .index("by_pitch_hash", ["pitchHash"]),
});
