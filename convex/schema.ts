import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // ============================================================
  // rawPosts — everything we ingest, untouched
  // ============================================================
  rawPosts: defineTable({
    source: v.string(), // "reddit" | "hackernews"
    sourceId: v.string(), // unique ID from source (dedup key)
    subreddit: v.optional(v.string()),
    title: v.optional(v.string()),
    content: v.string(),
    author: v.optional(v.string()),
    url: v.optional(v.string()),
    score: v.optional(v.number()), // upvotes / points
    commentCount: v.optional(v.number()),
    sourceCreatedAt: v.number(), // original post timestamp (epoch ms)
    processed: v.boolean(), // has AI extracted from this?
  })
    .index("by_sourceId", ["sourceId"])
    .index("by_processed", ["processed"])
    .index("by_source", ["source", "sourceCreatedAt"])
    .searchIndex("search_content", { searchField: "content" }),

  // ============================================================
  // painPoints — AI extraction output
  // ============================================================
  painPoints: defineTable({
    rawPostId: v.id("rawPosts"),
    problemStatement: v.string(), // one sentence
    industry: v.string(),
    userType: v.string(), // consumer | smb | enterprise | freelancer | professional
    painCategory: v.string(), // admin | workflow | financial | compliance | etc.
    severity: v.number(), // 1-10
    frequency: v.number(), // 1-10
    willingnessToPay: v.number(), // 1-10
    existingSolutionQuality: v.number(), // 1-10
    defensibility: v.number(), // 1-10
    startupPotential: v.number(), // 1-10
    opportunityScore: v.number(), // weighted composite
    source: v.string(),
    sourceUrl: v.optional(v.string()),
    extractedAt: v.number(), // epoch ms
  })
    .index("by_score", ["opportunityScore"])
    .index("by_industry", ["industry", "opportunityScore"])
    .index("by_category", ["painCategory", "opportunityScore"])
    .index("by_source", ["source"])
    .index("by_extractedAt", ["extractedAt"])
    .searchIndex("search_problem", {
      searchField: "problemStatement",
      filterFields: ["industry", "painCategory", "source"],
    }),

  // ============================================================
  // opportunities — grouped pain clusters
  // ============================================================
  opportunities: defineTable({
    name: v.string(), // short name for the opportunity
    description: v.string(), // summary
    painPointIds: v.array(v.id("painPoints")),
    averageScore: v.number(),
    mentionCount: v.number(),
    industry: v.string(),
    topPainCategory: v.string(),
    firstSeen: v.number(), // epoch ms
    lastSeen: v.number(), // epoch ms
  })
    .index("by_score", ["averageScore"])
    .index("by_industry", ["industry", "averageScore"])
    .index("by_mentions", ["mentionCount"]),

  // ============================================================
  // weeklyBriefs — Sunday founder reports
  // ============================================================
  weeklyBriefs: defineTable({
    weekStart: v.number(), // Monday epoch ms
    weekEnd: v.number(), // Sunday epoch ms
    content: v.string(), // full markdown report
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
  }).index("by_week", ["weekStart"]),
});
