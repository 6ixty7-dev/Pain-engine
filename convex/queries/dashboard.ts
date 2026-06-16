// ============================================================
// Pain Engine V1 — Dashboard Queries
// ============================================================

import { query, internalQuery } from "../_generated/server";
import { v } from "convex/values";

/**
 * Get dashboard stats.
 */
export const getStats = internalQuery({
  args: {},
  handler: async (ctx) => {
    // Total raw posts
    const allRawPosts = await ctx.db.query("rawPosts").collect();
    const totalRawPosts = allRawPosts.length;

    // Total pain points
    const allPainPoints = await ctx.db.query("painPoints").collect();
    const totalPainPoints = allPainPoints.length;

    // This week's pains
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const thisWeekPains = allPainPoints.filter(
      (p) => p.extractedAt > weekAgo
    ).length;

    // Highest score
    const topPain = await ctx.db
      .query("painPoints")
      .withIndex("by_score")
      .order("desc")
      .first();

    // Unprocessed count
    const unprocessed = await ctx.db
      .query("rawPosts")
      .withIndex("by_processed", (q) => q.eq("processed", false))
      .collect();

    // Next brief (Sunday)
    const now = new Date();
    const dayOfWeek = now.getUTCDay();
    const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;

    return {
      totalRawPosts,
      totalPainPoints,
      thisWeekPains,
      highestScore: topPain?.opportunityScore || 0,
      unprocessedCount: unprocessed.length,
      daysUntilBrief: daysUntilSunday,
    };
  },
});

/**
 * Public stats query for the dashboard.
 */
export const stats = query({
  args: {},
  handler: async (ctx) => {
    const allPainPoints = await ctx.db.query("painPoints").collect();
    const totalPainPoints = allPainPoints.length;

    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const thisWeekPains = allPainPoints.filter(
      (p) => p.extractedAt > weekAgo
    ).length;

    const topPain = await ctx.db
      .query("painPoints")
      .withIndex("by_score")
      .order("desc")
      .first();

    const allRawPosts = await ctx.db.query("rawPosts").collect();

    const now = new Date();
    const dayOfWeek = now.getUTCDay();
    const daysUntilSunday = dayOfWeek === 0 ? 0 : 7 - dayOfWeek;

    return {
      totalPainPoints,
      totalRawPosts: allRawPosts.length,
      thisWeekPains,
      highestScore: topPain?.opportunityScore || 0,
      daysUntilBrief: daysUntilSunday,
    };
  },
});

/**
 * Get top opportunities (highest scored pain points).
 */
export const topOpportunities = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit || 5;
    const pains = await ctx.db
      .query("painPoints")
      .withIndex("by_score")
      .order("desc")
      .take(limit);

    // Fetch source posts for evidence
    const results = await Promise.all(
      pains.map(async (pain) => {
        const rawPost = await ctx.db.get(pain.rawPostId);
        return {
          ...pain,
          sourceContent: rawPost?.content?.substring(0, 300),
          sourceTitle: rawPost?.title,
        };
      })
    );

    return results;
  },
});

/**
 * Get recent pain points (chronological).
 */
export const recentPains = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit || 20;
    const pains = await ctx.db
      .query("painPoints")
      .withIndex("by_extractedAt")
      .order("desc")
      .take(limit);

    const results = await Promise.all(
      pains.map(async (pain) => {
        const rawPost = await ctx.db.get(pain.rawPostId);
        return {
          ...pain,
          sourceContent: rawPost?.content?.substring(0, 300),
          sourceTitle: rawPost?.title,
        };
      })
    );

    return results;
  },
});

/**
 * Get unprocessed posts for AI extraction (internal only).
 */
export const getUnprocessedPosts = internalQuery({
  args: { limit: v.number() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("rawPosts")
      .withIndex("by_processed", (q) => q.eq("processed", false))
      .take(args.limit);
  },
});

/**
 * Get pain points for a time period (internal, for weekly brief).
 */
export const getPainPointsForPeriod = internalQuery({
  args: {
    start: v.number(),
    end: v.number(),
  },
  handler: async (ctx, args) => {
    const allPains = await ctx.db
      .query("painPoints")
      .withIndex("by_extractedAt")
      .collect();

    return allPains.filter(
      (p) => p.extractedAt >= args.start && p.extractedAt <= args.end
    );
  },
});

/**
 * Get industry breakdown.
 */
export const industryBreakdown = query({
  args: {},
  handler: async (ctx) => {
    const allPains = await ctx.db.query("painPoints").collect();

    const byIndustry = new Map<
      string,
      { count: number; totalScore: number; topPain: string }
    >();

    for (const pain of allPains) {
      const existing = byIndustry.get(pain.industry) || {
        count: 0,
        totalScore: 0,
        topPain: "",
      };
      existing.count++;
      existing.totalScore += pain.opportunityScore;
      if (
        !existing.topPain ||
        pain.opportunityScore > existing.totalScore / existing.count
      ) {
        existing.topPain = pain.problemStatement;
      }
      byIndustry.set(pain.industry, existing);
    }

    return Array.from(byIndustry.entries())
      .map(([industry, data]) => ({
        industry,
        count: data.count,
        avgScore: Math.round((data.totalScore / data.count) * 10) / 10,
        topPain: data.topPain,
      }))
      .sort((a, b) => b.avgScore - a.avgScore);
  },
});
