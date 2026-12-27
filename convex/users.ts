import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Upsert the currently authenticated user using server-verified Clerk JWT identity
export const upsertUser = mutation({
  args: {
    email: v.string(),
    name: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthorized: sign in required.");
    }

    const clerkId = identity.subject;
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, {
        email: args.email || identity.email || existing.email,
        name: args.name ?? identity.name ?? existing.name,
        imageUrl: args.imageUrl ?? identity.pictureUrl ?? existing.imageUrl,
      });
      return existing._id;
    }

    return await ctx.db.insert("users", {
      clerkId,
      email: args.email || identity.email || "",
      name: args.name ?? identity.name ?? undefined,
      imageUrl: args.imageUrl ?? identity.pictureUrl ?? undefined,
      createdAt: Date.now(),
    });
  },
});

// Get the currently authenticated user
export const getMe = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    return await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();
  },
});
