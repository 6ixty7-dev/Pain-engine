// ============================================================
// Pain Engine V1 — Explorer Queries (Search + Filter)
// ============================================================

import { query } from "../_generated/server";
import { v } from "convex/values";

/**
 * Search pain points by problem statement text.
 */
export const searchPains = query({
  args: {
    searchQuery: v.optional(v.string()),
    industry: v.optional(v.string()),
    painCategory: v.optional(v.string()),
    source: v.optional(v.string()),
    minScore: v.optional(v.number()),
    sortBy: v.optional(v.string()), // "score" | "recent"
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 50;

    let results;

    // If there's a search query, use the search index
    if (args.searchQuery && args.searchQuery.trim().length > 0) {
      let searchBuilder = ctx.db
        .query("painPoints")
        .withSearchIndex("search_problem", (q) => {
          let search = q.search("problemStatement", args.searchQuery!);
          if (args.industry) {
            search = search.eq("industry", args.industry);
          }
          if (args.painCategory) {
            search = search.eq("painCategory", args.painCategory);
          }
          if (args.source) {
            search = search.eq("source", args.source);
          }
          return search;
        });

      results = await searchBuilder.take(limit);
    } else {
      // No search query — use regular index
      if (args.industry) {
        results = await ctx.db
          .query("painPoints")
          .withIndex("by_industry", (q) => q.eq("industry", args.industry!))
          .order("desc")
          .take(limit);
      } else if (args.painCategory) {
        results = await ctx.db
          .query("painPoints")
          .withIndex("by_category", (q) =>
            q.eq("painCategory", args.painCategory!)
          )
          .order("desc")
          .take(limit);
      } else if (args.sortBy === "recent") {
        results = await ctx.db
          .query("painPoints")
          .withIndex("by_extractedAt")
          .order("desc")
          .take(limit);
      } else {
        // Default: sort by score
        results = await ctx.db
          .query("painPoints")
          .withIndex("by_score")
          .order("desc")
          .take(limit);
      }

      // Apply additional filters in-memory
      if (args.source) {
        results = results.filter((r) => r.source === args.source);
      }
      if (args.minScore) {
        results = results.filter(
          (r) => r.opportunityScore >= args.minScore!
        );
      }
    }

    // Fetch source data for each result
    const enriched = await Promise.all(
      results.map(async (pain) => {
        const rawPost = await ctx.db.get(pain.rawPostId);
        return {
          ...pain,
          sourceContent: rawPost?.content,
          sourceTitle: rawPost?.title,
          sourceSubreddit: rawPost?.subreddit,
        };
      })
    );

    return enriched;
  },
});

/**
 * Get unique industries for filter dropdown.
 */
export const getIndustries = query({
  args: {},
  handler: async (ctx) => {
    const allPains = await ctx.db.query("painPoints").collect();
    const industries = new Set(allPains.map((p) => p.industry));
    return Array.from(industries).sort();
  },
});

/**
 * Get unique pain categories for filter dropdown.
 */
export const getCategories = query({
  args: {},
  handler: async (ctx) => {
    const allPains = await ctx.db.query("painPoints").collect();
    const categories = new Set(allPains.map((p) => p.painCategory));
    return Array.from(categories).sort();
  },
});
