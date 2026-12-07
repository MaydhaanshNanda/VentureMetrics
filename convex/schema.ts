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
        viability: v.union(v.literal("High"), v.literal("Medium"), v.literal("Low")),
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
    summary: v.string(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_created", ["userId", "createdAt"]),
});
