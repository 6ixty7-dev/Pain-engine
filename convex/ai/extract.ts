// ============================================================
// Pain Engine V1 — Gemini Pain Extraction Pipeline
// ============================================================

import { internalAction } from "../_generated/server";
import { internal } from "../_generated/api";
import { AI_BATCH_SIZE } from "../../lib/constants";
import {
  EXTRACTION_SYSTEM_PROMPT,
  buildExtractionPrompt,
} from "./prompts";
import { calculateOpportunityScore } from "./score";

const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";

/**
 * Process unprocessed raw posts through Gemini for pain extraction.
 * Runs every 30 minutes via cron.
 *
 * Processes AI_BATCH_SIZE posts per run to stay within
 * Convex action time limits (~10 minutes).
 */
export const extractPainPoints = internalAction({
  args: {},
  handler: async (ctx) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY not set — skipping extraction");
      return { processed: 0, extracted: 0, skipped: 0 };
    }

    // Fetch unprocessed posts
    const unprocessed: any[] = await ctx.runQuery(
      internal.queries.dashboard.getUnprocessedPosts,
      { limit: AI_BATCH_SIZE }
    );

    if (unprocessed.length === 0) {
      return { processed: 0, extracted: 0, skipped: 0 };
    }

    let extracted = 0;
    let skipped = 0;

    for (const post of unprocessed) {
      try {
        const userPrompt = buildExtractionPrompt({
          title: post.title,
          content: post.content,
          subreddit: post.subreddit,
          source: post.source,
        });

        // Call Gemini API
        const response = await fetch(
          `${GEMINI_API_BASE}/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [{ text: userPrompt }],
                },
              ],
              systemInstruction: {
                parts: [{ text: EXTRACTION_SYSTEM_PROMPT }],
              },
              generationConfig: {
                responseMimeType: "application/json",
                temperature: 0.3, // Low temperature for consistent extraction
              },
            }),
          }
        );

        if (!response.ok) {
          const errText = await response.text();
          console.error(`Gemini API error: ${response.status}`, errText);
          // Don't mark as processed — retry next time
          continue;
        }

        const data = await response.json();
        const text =
          data?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!text) {
          console.error("No text in Gemini response for post", post._id);
          await ctx.runMutation(internal.sources.ingest.markProcessed, {
            postId: post._id,
          });
          skipped++;
          continue;
        }

        // Parse the JSON response
        let result: any;
        try {
          result = JSON.parse(text);
        } catch {
          console.error("Failed to parse Gemini JSON:", text.substring(0, 200));
          await ctx.runMutation(internal.sources.ingest.markProcessed, {
            postId: post._id,
          });
          skipped++;
          continue;
        }

        // Mark as processed regardless
        await ctx.runMutation(internal.sources.ingest.markProcessed, {
          postId: post._id,
        });

        // Skip if no pain detected
        if (!result.hasPain) {
          skipped++;
          continue;
        }

        // Validate scores are in range
        const clamp = (n: number) => Math.max(1, Math.min(10, Math.round(n)));

        const severity = clamp(result.severity);
        const frequency = clamp(result.frequency);
        const willingnessToPay = clamp(result.willingnessToPay);
        const defensibility = clamp(result.defensibility);
        const startupPotential = clamp(result.startupPotential);
        const existingSolutionQuality = clamp(
          result.existingSolutionQuality
        );

        // Calculate opportunity score
        const opportunityScore = calculateOpportunityScore({
          severity,
          frequency,
          willingnessToPay,
          startupPotential,
          defensibility,
        });

        // Store the pain point
        await ctx.runMutation(internal.sources.ingest.storePainPoint, {
          rawPostId: post._id,
          problemStatement: result.problemStatement || "Unknown problem",
          industry: result.industry || "Other",
          userType: result.userType || "Other",
          painCategory: result.painCategory || "Other",
          severity,
          frequency,
          willingnessToPay,
          existingSolutionQuality,
          defensibility,
          startupPotential,
          opportunityScore,
          source: post.source,
          sourceUrl: post.url,
        });

        extracted++;

        // Rate limit: ~200ms between Gemini calls
        await new Promise((resolve) => setTimeout(resolve, 200));
      } catch (error) {
        console.error(`Error extracting pain from post ${post._id}:`, error);
      }
    }

    console.log(
      `Extraction complete: ${extracted} extracted, ${skipped} skipped out of ${unprocessed.length}`
    );
    return { processed: unprocessed.length, extracted, skipped };
  },
});
