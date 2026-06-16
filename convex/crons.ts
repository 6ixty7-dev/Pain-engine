// ============================================================
// Pain Engine V1 — Cron Jobs
// ============================================================

import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// ── Source Ingestion ──────────────────────────────────────────

// Fetch Reddit posts via Apify every 6 hours
crons.interval(
  "ingest-reddit",
  { hours: 6 },
  internal.sources.apifyReddit.fetchRedditPosts,
);

// Fetch Hacker News posts via Algolia every 2 hours
crons.interval(
  "ingest-hackernews",
  { hours: 2 },
  internal.sources.hackerNews.fetchHackerNewsPosts,
);

// ── AI Processing ────────────────────────────────────────────

// Extract pain points from unprocessed posts every 30 minutes
crons.interval(
  "extract-pains",
  { minutes: 30 },
  internal.ai.extract.extractPainPoints,
);

// ── Weekly Report ────────────────────────────────────────────

// Generate weekly founder brief every Sunday at 6:00 UTC
crons.cron(
  "weekly-brief",
  "0 6 * * 0",
  internal.ai.weeklyBrief.generateWeeklyBrief,
);

export default crons;
