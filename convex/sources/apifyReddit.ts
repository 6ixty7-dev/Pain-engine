// ============================================================
// Pain Engine V1 — Apify Reddit Ingestion
// ============================================================

import { internalAction } from "../_generated/server";
import { internal } from "../_generated/api";
import { MONITORED_SUBREDDITS } from "../../lib/constants";

/**
 * Fetches posts from Reddit via Apify Reddit Scraper actor.
 * Runs every 6 hours via cron.
 *
 * Uses the Apify API directly with fetch (no SDK needed in Convex actions).
 * Actor: apify/reddit-scraper
 */
export const fetchRedditPosts = internalAction({
  args: {},
  handler: async (ctx) => {
    const apiToken = process.env.APIFY_API_TOKEN;
    if (!apiToken) {
      console.error("APIFY_API_TOKEN not set — skipping Reddit ingestion");
      return { ingested: 0, error: "APIFY_API_TOKEN not set" };
    }

    let totalIngested = 0;

    // Process subreddits in batches to stay within Apify limits
    const batchSize = 5;
    for (let i = 0; i < MONITORED_SUBREDDITS.length; i += batchSize) {
      const batch = MONITORED_SUBREDDITS.slice(i, i + batchSize);

      try {
        const urls = batch.map((sub) => ({
          url: `https://www.reddit.com/r/${sub}/hot`,
        }));

        // Call Apify Reddit Scraper actor synchronously
        const response = await fetch(
          `https://api.apify.com/v2/acts/apify~reddit-scraper/run-sync-get-dataset-items?token=${apiToken}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              startUrls: urls,
              maxItems: 20, // per subreddit
              maxPostCount: 20,
              maxComments: 5,
              maxCommunitiesCount: batch.length,
              proxy: {
                useApifyProxy: true,
              },
            }),
          }
        );

        if (!response.ok) {
          console.error(
            `Apify error for batch ${i}: ${response.status} ${response.statusText}`
          );
          continue;
        }

        const items = await response.json();

        if (!Array.isArray(items) || items.length === 0) {
          console.log(`No items returned for batch ${i}`);
          continue;
        }

        // Normalize Apify output to our rawPosts schema
        const posts = items
          .filter((item: any) => item.body || item.title)
          .map((item: any) => ({
            source: "reddit" as const,
            sourceId: `reddit_${item.id || item.dataId || crypto.randomUUID()}`,
            subreddit: item.communityName || item.subreddit || extractSubreddit(item.url),
            title: item.title || undefined,
            content: buildRedditContent(item),
            author: item.username || item.author || undefined,
            url: item.url || undefined,
            score: item.numberOfUpvotes || item.upVotes || 0,
            commentCount: item.numberOfComments || 0,
            sourceCreatedAt: item.createdAt
              ? new Date(item.createdAt).getTime()
              : Date.now(),
          }));

        if (posts.length > 0) {
          const ingested = await ctx.runMutation(
            internal.sources.ingest.ingestBatch,
            { posts }
          );
          totalIngested += ingested;
        }
      } catch (error) {
        console.error(`Error processing Reddit batch ${i}:`, error);
      }
    }

    console.log(`Reddit ingestion complete: ${totalIngested} new posts`);
    return { ingested: totalIngested };
  },
});

/**
 * Build content string from an Apify Reddit item.
 * Combines title + body + top comments for richer context.
 */
function buildRedditContent(item: any): string {
  const parts: string[] = [];

  if (item.title) {
    parts.push(item.title);
  }

  if (item.body) {
    parts.push(item.body);
  }

  // Include top comments if available (rich pain signal)
  if (item.comments && Array.isArray(item.comments)) {
    const topComments = item.comments
      .slice(0, 3)
      .map((c: any) => c.body || c.text)
      .filter(Boolean);
    if (topComments.length > 0) {
      parts.push("---");
      parts.push("Top comments:");
      parts.push(...topComments);
    }
  }

  return parts.join("\n\n");
}

/**
 * Extract subreddit name from a Reddit URL.
 */
function extractSubreddit(url?: string): string | undefined {
  if (!url) return undefined;
  const match = url.match(/\/r\/([^/]+)/);
  return match ? match[1] : undefined;
}
