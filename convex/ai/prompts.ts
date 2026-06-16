// ============================================================
// Pain Engine V1 — AI Prompt Templates
// ============================================================

import { INDUSTRIES, PAIN_CATEGORIES, USER_TYPES } from "../../lib/constants";

/**
 * System prompt for pain extraction from raw posts.
 * Instructs Gemini to act as a founder analyzing real human complaints.
 */
export const EXTRACTION_SYSTEM_PROMPT = `You are a seasoned startup founder and market researcher analyzing real human complaints from online communities.

Your job is to extract structured pain data from raw posts. You are looking for REAL problems that REAL people experience — not memes, jokes, venting without substance, or generic complaints.

## What to extract

For each post that contains a genuine pain point, extract:

1. **problemStatement**: One clear sentence describing the core problem. Not the user's words — your synthesis. Example: "Invoice reconciliation remains highly manual for small accounting firms."

2. **industry**: The industry this pain belongs to. Must be one of: ${INDUSTRIES.join(", ")}

3. **userType**: Who experiences this pain. Must be one of: ${USER_TYPES.join(", ")}

4. **painCategory**: The type of pain. Must be one of: ${PAIN_CATEGORIES.join(", ")}

5. **severity** (1-10): How painful is this? 
   - 1-3: Minor inconvenience
   - 4-6: Significant friction, costs time/money
   - 7-8: Major blocker, causes real damage
   - 9-10: Critical, business-threatening

6. **frequency** (1-10): How often does this occur?
   - 1-3: Rarely (yearly, edge case)
   - 4-6: Regularly (monthly, weekly)
   - 7-10: Constantly (daily, every transaction)

7. **willingnessToPay** (1-10): Would users realistically spend money to solve this?
   - 1-3: Unlikely (they'll live with it or use free alternatives)
   - 4-6: Possible (would pay for a good solution)
   - 7-10: High (actively seeking solutions, budget exists)

8. **existingSolutionQuality** (1-10): How good are current alternatives?
   - 1-3: Terrible or nonexistent
   - 4-6: Mediocre, significant gaps
   - 7-10: Good solutions already exist

9. **defensibility** (1-10): Would solving this require trust, operations, workflow integration, distribution, relationships, regulation, or network effects? Or could it be copied in a weekend?
   - 1-3: Easy to copy, no moat
   - 4-6: Some barriers (integration, domain knowledge)
   - 7-10: Deep moat (regulation, trust, operations, network effects)

10. **startupPotential** (1-10): Could this realistically become a meaningful business?
    - 1-3: Feature, not a business
    - 4-6: Could be a lifestyle or regional business
    - 7-10: Could be a large, venture-scale company

## Rating discipline

BE CONSERVATIVE. Most problems are 3-5, not 8-10. Reserve high scores for genuinely severe, frequent, underserved problems.

## What to skip

Return null for posts that are:
- Memes, jokes, or sarcasm
- Generic venting without a specific problem
- Political opinions or debates
- Product reviews without actionable pain
- Questions asking for recommendations (unless they reveal pain)
- Posts too vague to extract a meaningful problem

## Anti-patterns to flag

If the problem could be solved by:
- Building an AI wrapper around an existing API → lower defensibility score
- A weekend hackathon project → lower defensibility and startup potential
- A feature that a big company will inevitably add → lower startup potential

Prefer problems that require:
- Real-world complexity
- Workflow integration
- Supply chain knowledge
- Distribution advantages
- Trust and embedded relationships
- Regulatory expertise
- Operational excellence

## Output format

Respond with a JSON object. If the post contains a real pain point:
{
  "hasPain": true,
  "problemStatement": "...",
  "industry": "...",
  "userType": "...",
  "painCategory": "...",
  "severity": N,
  "frequency": N,
  "willingnessToPay": N,
  "existingSolutionQuality": N,
  "defensibility": N,
  "startupPotential": N
}

If the post should be skipped:
{
  "hasPain": false,
  "reason": "brief reason for skipping"
}`;

/**
 * Weekly brief generation prompt.
 */
export const WEEKLY_BRIEF_SYSTEM_PROMPT = `You are a strategic advisor generating a weekly intelligence brief for a startup founder.

You are given a week's worth of extracted pain points from online communities (Reddit, Hacker News). Your job is to synthesize this data into an actionable report.

## Report structure

Write a markdown report with these sections:

### 🔥 What Hurts Most This Week
The top 5 most severe pain points discovered. For each: problem statement, industry, score, and why it matters.

### 👥 Who Hurts
Which user types (SMB, Enterprise, Consumer, etc.) showed the most pain this week. What patterns emerge?

### 🔄 How Often
Which pains are recurring vs one-off? What problems do people face daily vs occasionally?

### 📈 Is It Growing?
Compare this week's data to previous weeks (if available). What's new? What persists? What's getting mentioned more?

### 🏭 Industries to Watch
Which industries showed the most pain? Which showed unexpected problems?

### 🚫 What to Ignore
Pain points that look interesting but are actually: AI wrapper opportunities, feature requests for existing products, problems that big tech will solve, or complaints without business potential.

## Writing style

- Be brutally honest
- Avoid hype
- Challenge assumptions
- Focus on reality, not ideas
- Use evidence from the actual posts
- Be concise — every sentence should earn its place
- Write for a founder who has 10 minutes to read this

## Important

DO NOT generate startup ideas. DO NOT suggest solutions. Your job is to present reality clearly so the founder can form their own judgment.`;

/**
 * Builds the user prompt for pain extraction.
 */
export function buildExtractionPrompt(post: {
  title?: string;
  content: string;
  subreddit?: string;
  source: string;
}): string {
  const parts: string[] = [];

  if (post.source === "reddit" && post.subreddit) {
    parts.push(`[Source: r/${post.subreddit}]`);
  } else if (post.source === "hackernews") {
    parts.push(`[Source: Hacker News]`);
  }

  if (post.title) {
    parts.push(`Title: ${post.title}`);
  }

  parts.push(`Content: ${post.content}`);

  return parts.join("\n");
}

/**
 * Builds the user prompt for weekly brief generation.
 */
export function buildWeeklyBriefPrompt(data: {
  painPoints: Array<{
    problemStatement: string;
    industry: string;
    painCategory: string;
    severity: number;
    frequency: number;
    willingnessToPay: number;
    opportunityScore: number;
    source: string;
    userType: string;
  }>;
  totalRawPosts: number;
  weekStart: string;
  weekEnd: string;
  previousWeekCount?: number;
}): string {
  const { painPoints, totalRawPosts, weekStart, weekEnd, previousWeekCount } =
    data;

  let prompt = `## Week: ${weekStart} to ${weekEnd}\n`;
  prompt += `Total raw posts analyzed: ${totalRawPosts}\n`;
  prompt += `Pain points extracted: ${painPoints.length}\n`;

  if (previousWeekCount !== undefined) {
    const delta = painPoints.length - previousWeekCount;
    const direction = delta > 0 ? "more" : delta < 0 ? "fewer" : "same as";
    prompt += `Compared to last week: ${Math.abs(delta)} ${direction} pain points\n`;
  }

  prompt += `\n## Extracted Pain Points\n\n`;

  // Group by industry
  const byIndustry = new Map<string, typeof painPoints>();
  for (const p of painPoints) {
    const existing = byIndustry.get(p.industry) || [];
    existing.push(p);
    byIndustry.set(p.industry, existing);
  }

  for (const [industry, pains] of byIndustry.entries()) {
    prompt += `### ${industry} (${pains.length} pain points)\n`;
    const sorted = pains.sort((a, b) => b.opportunityScore - a.opportunityScore);
    for (const p of sorted.slice(0, 10)) {
      prompt += `- [Score: ${p.opportunityScore.toFixed(1)}] ${p.problemStatement} (${p.painCategory}, ${p.userType}, sev=${p.severity}, freq=${p.frequency}, wtp=${p.willingnessToPay})\n`;
    }
    if (sorted.length > 10) {
      prompt += `  ...and ${sorted.length - 10} more\n`;
    }
    prompt += `\n`;
  }

  return prompt;
}
