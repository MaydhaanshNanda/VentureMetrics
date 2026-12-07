import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const evaluationArgs = {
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
};

// Save a new evaluation for the authenticated user
export const saveEvaluation = mutation({
  args: {
    clerkId: v.string(),
    ...evaluationArgs,
  },
  handler: async (ctx, args) => {
    // Look up the user
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) {
      throw new Error("User not found. Please sign in first.");
    }

    const { clerkId, ...rest } = args;

    return await ctx.db.insert("evaluations", {
      userId: user._id,
      ...rest,
      createdAt: Date.now(),
    });
  },
});

// Get all evaluations for the authenticated user (newest first)
export const getMyEvaluations = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) return [];

    const evaluations = await ctx.db
      .query("evaluations")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(20);

    return evaluations;
  },
});

// Delete a specific evaluation
export const deleteEvaluation = mutation({
  args: { evaluationId: v.id("evaluations"), clerkId: v.string() },
  handler: async (ctx, args) => {
    const evaluation = await ctx.db.get(args.evaluationId);
    if (!evaluation) throw new Error("Evaluation not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user || evaluation.userId !== user._id) {
      throw new Error("Unauthorized");
    }

    await ctx.db.delete(args.evaluationId);
  },
});
