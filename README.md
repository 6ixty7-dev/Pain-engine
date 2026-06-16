# Pain Engine

> A personal founder intelligence system that continuously monitors where humans struggle, identifies recurring and worsening problems, and helps you discover meaningful opportunities before they become obvious.

**Pain Engine is NOT a startup idea generator.** It's a tool to improve your judgment about which problems are worth dedicating years of your life to solving.

## What It Does

- **Ingests** posts from Reddit (via Apify) and Hacker News (via Algolia)
- **Extracts** structured pain data using Gemini 2.5 Flash
- **Scores** opportunities on severity, frequency, willingness to pay, defensibility, and startup potential
- **Surfaces** the most important problems on a real-time dashboard
- **Generates** weekly founder briefs every Sunday

## The Metric

> "How many times per month did Pain Engine show me a problem I didn't know existed?"

- **0** → Kill it
- **1-2** → Interesting  
- **5+** → Valuable

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js (App Router), TypeScript, TailwindCSS, shadcn/ui |
| Backend | Convex (database, functions, crons) |
| AI | Gemini 2.5 Flash |
| Sources | Apify Reddit Scraper, HN Algolia API |
| Deploy | Vercel (frontend), Convex Cloud (backend) |

## Local Development

### Prerequisites

- Node.js 18+
- npm
- A [Convex](https://convex.dev) account
- A [Gemini API key](https://aistudio.google.com/app/apikey)
- An [Apify API token](https://console.apify.com/account/integrations)

### Setup

```bash
# 1. Install dependencies
cd pain-engine
npm install

# 2. Start Convex (will prompt you to create a project)
npx convex dev

# 3. Set environment variables in Convex Dashboard
#    Go to Settings → Environment Variables and add:
#    - GEMINI_API_KEY
#    - APIFY_API_TOKEN

# 4. Start the frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Trigger Ingestion Manually

From the Convex dashboard (dashboard.convex.dev), you can run functions manually:

1. Navigate to your project → Functions
2. Run `sources/apifyReddit:fetchRedditPosts` to ingest Reddit data
3. Run `sources/hackerNews:fetchHackerNewsPosts` to ingest HN data  
4. Run `ai/extract:extractPainPoints` to process through Gemini

## Customizing Subreddits

Edit `lib/constants.ts` → `MONITORED_SUBREDDITS` array to add or remove subreddits.

## Customizing Pain Keywords

Edit `lib/constants.ts` → `PAIN_KEYWORDS` array to adjust what HN searches look for.

## Production Deployment

### Frontend (Vercel)

1. Push to GitHub
2. Connect to Vercel
3. Set `NEXT_PUBLIC_CONVEX_URL` in Vercel environment variables
4. Deploy

### Backend (Convex)

```bash
npx convex deploy
```

Set environment variables in the Convex production dashboard:
- `GEMINI_API_KEY`
- `APIFY_API_TOKEN`

## Architecture

```
Sources (Apify, HN Algolia)
    ↓ cron every 2-6h
Ingest + Dedup (rawPosts table)
    ↓ cron every 30min
Gemini Extract (painPoints table)
    ↓ auto-scored
Dashboard / Explorer / Briefs
    ↓ cron every Sunday
Weekly Founder Brief
```

## What's NOT in V1

- ❌ Trend engine (V2)
- ❌ Historical analysis / PullPush (V2)  
- ❌ Startup hypothesis generator (killed)
- ❌ Authentication
- ❌ Settings UI
- ❌ Multiple users

This is a personal tool. One founder. One mission: develop better judgment.
