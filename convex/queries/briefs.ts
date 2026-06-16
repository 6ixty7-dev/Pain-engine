// ============================================================
// Pain Engine V1 — Weekly Brief Queries
// ============================================================

import { query, internalMutation } from "../_generated/server";
import { v } from "convex/values";

/**
 * Get all weekly briefs, most recent first.
 */
export const listBriefs = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("weeklyBriefs")
      .withIndex("by_week")
      .order("desc")
      .collect();
  },
});

/**
 * Get a single weekly brief by week start.
 */
export const getBrief = query({
  args: { weekStart: v.number() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("weeklyBriefs")
      .withIndex("by_week", (q) => q.eq("weekStart", args.weekStart))
      .first();
  },
});

/**
 * Store a weekly brief (internal, called from weeklyBrief action).
 */
export const storeBrief = internalMutation({
  args: {
    weekStart: v.number(),
    weekEnd: v.number(),
    content: v.string(),
    topPains: v.array(
      v.object({
        problem: v.string(),
        industry: v.string(),
        score: v.number(),
        mentions: v.number(),
      })
    ),
    newPainsCount: v.number(),
    totalPainsAnalyzed: v.number(),
    generatedAt: v.number(),
  },
  handler: async (ctx, args) => {
    // Check if brief already exists for this week
    const existing = await ctx.db
      .query("weeklyBriefs")
      .withIndex("by_week", (q) => q.eq("weekStart", args.weekStart))
      .first();

    if (existing) {
      // Update existing brief
      await ctx.db.patch(existing._id, {
        content: args.content,
        topPains: args.topPains,
        newPainsCount: args.newPainsCount,
        totalPainsAnalyzed: args.totalPainsAnalyzed,
        generatedAt: args.generatedAt,
      });
    } else {
      await ctx.db.insert("weeklyBriefs", args);
    }
  },
});
