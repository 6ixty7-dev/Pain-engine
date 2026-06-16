// ============================================================
// Pain Engine V1 — Unified Ingestion Mutation
// ============================================================

import { mutation, internalMutation } from "../_generated/server";
import { v } from "convex/values";

/**
 * Store a batch of raw posts from any source.
 * Deduplicates by sourceId — skips posts already ingested.
 * Returns the count of newly ingested posts.
 */
export const ingestBatch = internalMutation({
  args: {
    posts: v.array(
      v.object({
        source: v.string(),
        sourceId: v.string(),
        subreddit: v.optional(v.string()),
        title: v.optional(v.string()),
        content: v.string(),
        author: v.optional(v.string()),
        url: v.optional(v.string()),
        score: v.optional(v.number()),
        commentCount: v.optional(v.number()),
        sourceCreatedAt: v.number(),
      })
    ),
  },
  handler: async (ctx, args) => {
    let ingested = 0;

    for (const post of args.posts) {
      // Check for duplicate by sourceId
      const existing = await ctx.db
        .query("rawPosts")
        .withIndex("by_sourceId", (q) => q.eq("sourceId", post.sourceId))
        .first();

      if (existing) {
        continue; // Already ingested
      }

      // Skip posts with no meaningful content
      if (!post.content || post.content.trim().length < 20) {
        continue;
      }

      await ctx.db.insert("rawPosts", {
        ...post,
        processed: false,
      });

      ingested++;
    }

    return ingested;
  },
});

/**
 * Mark a raw post as processed after AI extraction.
 */
export const markProcessed = internalMutation({
  args: {
    postId: v.id("rawPosts"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.postId, { processed: true });
  },
});

/**
 * Store an extracted pain point.
 */
export const storePainPoint = internalMutation({
  args: {
    rawPostId: v.id("rawPosts"),
    problemStatement: v.string(),
    industry: v.string(),
    userType: v.string(),
    painCategory: v.string(),
    severity: v.number(),
    frequency: v.number(),
    willingnessToPay: v.number(),
    existingSolutionQuality: v.number(),
    defensibility: v.number(),
    startupPotential: v.number(),
    opportunityScore: v.number(),
    source: v.string(),
    sourceUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("painPoints", {
      ...args,
      extractedAt: Date.now(),
    });
  },
});
