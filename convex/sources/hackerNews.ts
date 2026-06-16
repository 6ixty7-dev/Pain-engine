// ============================================================
// Pain Engine V1 — Hacker News Algolia Ingestion
// ============================================================

import { internalAction } from "../_generated/server";
import { internal } from "../_generated/api";
import { PAIN_KEYWORDS } from "../../lib/constants";

const HN_ALGOLIA_BASE = "https://hn.algolia.com/api/v1";

/**
 * Fetches pain-signal posts from Hacker News via Algolia API.
 * Runs every 2 hours via cron.
 *
 * Free, no API key required. Always-on secondary sensor.
 */
export const fetchHackerNewsPosts = internalAction({
  args: {},
  handler: async (ctx) => {
    let totalIngested = 0;

    // Search for each pain keyword
    // Rotate through keywords across runs to avoid redundancy
    const keywordIndex = Math.floor(Date.now() / (2 * 60 * 60 * 1000)) % PAIN_KEYWORDS.length;
    const keywordsToSearch = [
      ...PAIN_KEYWORDS.slice(keywordIndex, keywordIndex + 4),
      ...PAIN_KEYWORDS.slice(0, Math.max(0, keywordIndex + 4 - PAIN_KEYWORDS.length)),
    ];

    for (const keyword of keywordsToSearch) {
      try {
        // Search recent stories and comments (last 7 days)
        const sevenDaysAgo = Math.floor(
          (Date.now() - 7 * 24 * 60 * 60 * 1000) / 1000
        );

        const params = new URLSearchParams({
          query: `"${keyword}"`,
          tags: "(story,comment)",
          numericFilters: `created_at_i>${sevenDaysAgo}`,
          hitsPerPage: "20",
        });

        const response = await fetch(
          `${HN_ALGOLIA_BASE}/search_by_date?${params}`
        );

        if (!response.ok) {
          console.error(`HN Algolia error for "${keyword}": ${response.status}`);
          continue;
        }

        const data = await response.json();
        const hits = data.hits || [];

        if (hits.length === 0) continue;

        // Normalize Algolia output to our rawPosts schema
        const posts = hits
          .filter(
            (hit: any) =>
              (hit.story_text || hit.comment_text || hit.title) &&
              getTextContent(hit).length >= 50
          )
          .map((hit: any) => ({
            source: "hackernews" as const,
            sourceId: `hn_${hit.objectID}`,
            title: hit.title || hit.story_title || undefined,
            content: getTextContent(hit),
            author: hit.author || undefined,
            url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
            score: hit.points || 0,
            commentCount: hit.num_comments || 0,
            sourceCreatedAt: hit.created_at_i
              ? hit.created_at_i * 1000
              : Date.now(),
          }));

        if (posts.length > 0) {
          const ingested = await ctx.runMutation(
            internal.sources.ingest.ingestBatch,
            { posts }
          );
          totalIngested += ingested;
        }

        // Rate limit: small delay between keyword searches
        await new Promise((resolve) => setTimeout(resolve, 200));
      } catch (error) {
        console.error(`Error searching HN for "${keyword}":`, error);
      }
    }

    console.log(`HN ingestion complete: ${totalIngested} new posts`);
    return { ingested: totalIngested };
  },
});

/**
 * Extract the main text content from an Algolia HN hit.
 */
function getTextContent(hit: any): string {
  const parts: string[] = [];

  if (hit.title) parts.push(hit.title);

  // Story text (for Ask HN, Show HN, etc.)
  if (hit.story_text) {
    parts.push(stripHtml(hit.story_text));
  }

  // Comment text
  if (hit.comment_text) {
    parts.push(stripHtml(hit.comment_text));
  }

  return parts.join("\n\n");
}

/**
 * Strip HTML tags from Algolia HN content.
 */
function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}
