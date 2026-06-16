// ============================================================
// Pain Engine V1 — Weekly Brief Generation
// ============================================================

import { internalAction } from "../_generated/server";
import { internal } from "../_generated/api";
import {
  WEEKLY_BRIEF_SYSTEM_PROMPT,
  buildWeeklyBriefPrompt,
} from "./prompts";

const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta";

/**
 * Generate the weekly founder brief.
 * Runs every Sunday at 6:00 UTC via cron.
 *
 * Aggregates the week's pain points, sends to Gemini with extended
 * thinking for deep synthesis, and stores the report.
 */
export const generateWeeklyBrief = internalAction({
  args: {},
  handler: async (ctx) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY not set — skipping weekly brief");
      return;
    }

    // Calculate week boundaries (Monday to Sunday)
    const now = Date.now();
    const dayOfWeek = new Date(now).getUTCDay();
    const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

    const weekEnd = now;
    const weekStart = now - (daysSinceMonday * 24 * 60 * 60 * 1000);

    // Get this week's pain points
    const painPoints: any[] = await ctx.runQuery(
      internal.queries.dashboard.getPainPointsForPeriod,
      {
        start: weekStart - (7 * 24 * 60 * 60 * 1000), // Include full week
        end: weekEnd,
      }
    );

    if (painPoints.length === 0) {
      console.log("No pain points this week — skipping brief");
      return;
    }

    // Get total raw posts count for the week
    const stats: any = await ctx.runQuery(
      internal.queries.dashboard.getStats,
      {}
    );

    // Get previous week's count for comparison
    const previousWeekPains: any[] = await ctx.runQuery(
      internal.queries.dashboard.getPainPointsForPeriod,
      {
        start: weekStart - (14 * 24 * 60 * 60 * 1000),
        end: weekStart - (7 * 24 * 60 * 60 * 1000),
      }
    );

    // Build the prompt
    const weekStartStr = new Date(weekStart).toISOString().split("T")[0];
    const weekEndStr = new Date(weekEnd).toISOString().split("T")[0];

    const userPrompt = buildWeeklyBriefPrompt({
      painPoints: painPoints.map((p: any) => ({
        problemStatement: p.problemStatement,
        industry: p.industry,
        painCategory: p.painCategory,
        severity: p.severity,
        frequency: p.frequency,
        willingnessToPay: p.willingnessToPay,
        opportunityScore: p.opportunityScore,
        source: p.source,
        userType: p.userType,
      })),
      totalRawPosts: stats.totalRawPosts || 0,
      weekStart: weekStartStr,
      weekEnd: weekEndStr,
      previousWeekCount: previousWeekPains.length || undefined,
    });

    // Call Gemini with extended thinking for deep synthesis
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
            parts: [{ text: WEEKLY_BRIEF_SYSTEM_PROMPT }],
          },
          generationConfig: {
            temperature: 0.7, // Slightly higher for creative synthesis
            maxOutputTokens: 4096,
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      console.error(`Gemini error for weekly brief: ${response.status}`, errText);
      return;
    }

    const data = await response.json();
    const briefContent =
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!briefContent) {
      console.error("No content in Gemini response for weekly brief");
      return;
    }

    // Calculate top pains for quick summary
    const topPains = [...painPoints]
      .sort((a: any, b: any) => b.opportunityScore - a.opportunityScore)
      .slice(0, 10)
      .map((p: any) => ({
        problem: p.problemStatement,
        industry: p.industry,
        score: p.opportunityScore,
        mentions: 1, // V1: each pain point is 1 mention
      }));

    // Store the brief
    await ctx.runMutation(internal.queries.briefs.storeBrief, {
      weekStart,
      weekEnd,
      content: briefContent,
      topPains,
      newPainsCount: painPoints.length,
      totalPainsAnalyzed: stats.totalRawPosts || painPoints.length,
      generatedAt: Date.now(),
    });

    console.log(
      `Weekly brief generated: ${painPoints.length} pains analyzed`
    );
  },
});
