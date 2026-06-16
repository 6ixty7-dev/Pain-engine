"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Shell } from "@/components/Shell";
import { StatCard } from "@/components/StatCard";
import { ScoreCard } from "@/components/ScoreCard";
import { EmptyState } from "@/components/EmptyState";

export default function DashboardPage() {
  const stats = useQuery(api.queries.dashboard.stats);
  const topOpportunities = useQuery(api.queries.dashboard.topOpportunities, {
    limit: 5,
  });
  const recentPains = useQuery(api.queries.dashboard.recentPains, {
    limit: 10,
  });
  const industryBreakdown = useQuery(api.queries.dashboard.industryBreakdown);

  const isLoading = !stats || !topOpportunities || !recentPains;

  return (
    <Shell>
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          What important problems are getting worse?
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-4 gap-4 mb-8 stagger-children">
        <StatCard
          label="Pains Found"
          value={stats?.totalPainPoints ?? "—"}
          sublabel={`${stats?.totalRawPosts ?? 0} raw posts ingested`}
          accent="amber"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z" />
            </svg>
          }
        />
        <StatCard
          label="Highest Score"
          value={stats?.highestScore?.toFixed(1) ?? "—"}
          sublabel="Best opportunity found"
          accent="emerald"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
            </svg>
          }
        />
        <StatCard
          label="This Week"
          value={stats?.thisWeekPains ?? "—"}
          sublabel="New pains discovered"
          accent="rose"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          }
        />
        <StatCard
          label="Next Brief"
          value={stats?.daysUntilBrief === 0 ? "Today" : `${stats?.daysUntilBrief ?? "—"}d`}
          sublabel="Until Sunday report"
          accent="slate"
          icon={
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
            </svg>
          }
        />
      </div>

      {/* Top Opportunities */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Top Opportunities</h2>
          <span className="text-xs text-muted-foreground">Highest scored pains</span>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-card rounded-xl p-5 animate-pulse">
                <div className="flex gap-4">
                  <div className="w-12 h-10 rounded-md bg-secondary" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-3/4 rounded bg-secondary" />
                    <div className="h-3 w-1/2 rounded bg-secondary" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : topOpportunities.length === 0 ? (
          <EmptyState
            icon={
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z" />
              </svg>
            }
            title="No pains discovered yet"
            description="Pain Engine is monitoring your sources. Check back once the first ingestion cycle completes."
          />
        ) : (
          <div className="space-y-3 stagger-children">
            {topOpportunities.map((pain: any) => (
              <ScoreCard
                key={pain._id}
                problemStatement={pain.problemStatement}
                industry={pain.industry}
                painCategory={pain.painCategory}
                opportunityScore={pain.opportunityScore}
                severity={pain.severity}
                frequency={pain.frequency}
                willingnessToPay={pain.willingnessToPay}
                defensibility={pain.defensibility}
                startupPotential={pain.startupPotential}
                source={pain.source}
                sourceUrl={pain.sourceUrl}
                sourceTitle={pain.sourceTitle}
                sourceContent={pain.sourceContent}
                userType={pain.userType}
                showDetails
              />
            ))}
          </div>
        )}
      </section>

      {/* Two columns: Industries + Recent */}
      <div className="grid grid-cols-2 gap-6">
        {/* Industry Breakdown */}
        <section>
          <h2 className="text-lg font-semibold mb-4">Industries</h2>
          {industryBreakdown && industryBreakdown.length > 0 ? (
            <div className="space-y-2">
              {industryBreakdown.slice(0, 8).map((ind: any) => (
                <div
                  key={ind.industry}
                  className="glass-card rounded-lg px-4 py-3 flex items-center justify-between transition-card"
                >
                  <div>
                    <p className="text-sm font-medium">{ind.industry}</p>
                    <p className="text-xs text-muted-foreground">
                      {ind.count} pain{ind.count !== 1 ? "s" : ""} found
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabular-nums text-amber-400">
                      {ind.avgScore.toFixed(1)}
                    </p>
                    <p className="text-[10px] text-muted-foreground">avg score</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No industry data yet.
            </p>
          )}
        </section>

        {/* Recent Pains */}
        <section>
          <h2 className="text-lg font-semibold mb-4">Recent Discoveries</h2>
          {recentPains && recentPains.length > 0 ? (
            <div className="space-y-2">
              {recentPains.slice(0, 8).map((pain: any) => (
                <div
                  key={pain._id}
                  className="glass-card rounded-lg px-4 py-3 transition-card"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-sm font-semibold tabular-nums text-muted-foreground mt-0.5">
                      {pain.opportunityScore.toFixed(1)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground/90 leading-snug line-clamp-2">
                        {pain.problemStatement}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-1">
                        {pain.industry} · {pain.source === "reddit" ? "Reddit" : "HN"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No discoveries yet.
            </p>
          )}
        </section>
      </div>
    </Shell>
  );
}
