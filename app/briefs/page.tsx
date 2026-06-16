"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Shell } from "@/components/Shell";
import { EmptyState } from "@/components/EmptyState";
import { ScoreBadge } from "@/components/ScoreBadge";
import { Badge } from "@/components/ui/badge";

export default function BriefsPage() {
  const briefs = useQuery(api.queries.briefs.listBriefs);
  const [expandedWeek, setExpandedWeek] = useState<number | null>(null);

  return (
    <Shell>
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Weekly Briefs</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Sunday intelligence reports — what hurts, who hurts, and is it growing?
        </p>
      </div>

      {!briefs ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-card rounded-xl p-6 animate-pulse">
              <div className="space-y-3">
                <div className="h-5 w-1/3 rounded bg-secondary" />
                <div className="h-4 w-2/3 rounded bg-secondary" />
                <div className="h-4 w-1/2 rounded bg-secondary" />
              </div>
            </div>
          ))}
        </div>
      ) : briefs.length === 0 ? (
        <EmptyState
          icon={
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
            </svg>
          }
          title="No briefs yet"
          description="Your first weekly brief will be generated next Sunday at 6:00 AM UTC. Make sure the ingestion pipelines are running."
        />
      ) : (
        <div className="space-y-4 stagger-children">
          {briefs.map((brief: any) => {
            const isExpanded = expandedWeek === brief.weekStart;
            const weekStartDate = new Date(brief.weekStart);
            const weekEndDate = new Date(brief.weekEnd);

            const formatDate = (d: Date) =>
              d.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              });

            return (
              <div key={brief._id} className="glass-card rounded-xl overflow-hidden">
                {/* Brief header (always visible) */}
                <button
                  onClick={() =>
                    setExpandedWeek(isExpanded ? null : brief.weekStart)
                  }
                  className="w-full p-6 text-left hover:bg-accent/30 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-base font-semibold">
                        Week of {formatDate(weekStartDate)} —{" "}
                        {formatDate(weekEndDate)}
                      </h3>
                      <div className="flex items-center gap-3 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {brief.newPainsCount} pains
                        </Badge>
                        <Badge variant="secondary" className="text-xs">
                          {brief.totalPainsAnalyzed} posts analyzed
                        </Badge>
                      </div>
                    </div>
                    <svg
                      className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${
                        isExpanded ? "rotate-180" : ""
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m19.5 8.25-7.5 7.5-7.5-7.5"
                      />
                    </svg>
                  </div>

                  {/* Top pains summary */}
                  {!isExpanded && brief.topPains.length > 0 && (
                    <div className="mt-4 space-y-1.5">
                      {brief.topPains.slice(0, 3).map((tp: any, i: number) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 text-sm"
                        >
                          <ScoreBadge score={tp.score} size="sm" />
                          <span className="text-foreground/80 line-clamp-1">
                            {tp.problem}
                          </span>
                          <span className="text-xs text-muted-foreground ml-auto shrink-0">
                            {tp.industry}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </button>

                {/* Expanded content */}
                {isExpanded && (
                  <div className="border-t border-border px-6 py-6">
                    {/* Top pains grid */}
                    {brief.topPains.length > 0 && (
                      <div className="mb-6">
                        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                          Top Pain Points
                        </h4>
                        <div className="space-y-2">
                          {brief.topPains.map((tp: any, i: number) => (
                            <div
                              key={i}
                              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-secondary/30"
                            >
                              <span className="text-xs text-muted-foreground w-5">
                                #{i + 1}
                              </span>
                              <ScoreBadge score={tp.score} size="sm" />
                              <span className="text-sm flex-1">
                                {tp.problem}
                              </span>
                              <Badge variant="outline" className="text-[10px]">
                                {tp.industry}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Full report */}
                    <div className="prose-brief">
                      <div
                        dangerouslySetInnerHTML={{
                          __html: markdownToHtml(brief.content),
                        }}
                      />
                    </div>

                    <div className="mt-4 pt-4 border-t border-border">
                      <p className="text-[10px] text-muted-foreground">
                        Generated{" "}
                        {new Date(brief.generatedAt).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Shell>
  );
}

/**
 * Simple markdown to HTML converter for brief content.
 * Handles headers, bold, italic, lists, and paragraphs.
 */
function markdownToHtml(md: string): string {
  return md
    // Headers
    .replace(/^#### (.+)$/gm, "<h4>$1</h4>")
    .replace(/^### (.+)$/gm, "<h3>$1</h3>")
    .replace(/^## (.+)$/gm, "<h3>$1</h3>")
    // Bold
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    // Italic
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    // Unordered lists
    .replace(/^[*-] (.+)$/gm, "<li>$1</li>")
    // Wrap consecutive <li> tags in <ul>
    .replace(/((?:<li>.*<\/li>\n?)+)/g, "<ul>$1</ul>")
    // Paragraphs (double newlines)
    .replace(/\n\n/g, "</p><p>")
    // Single newlines to <br>
    .replace(/\n/g, "<br>")
    // Wrap in paragraph
    .replace(/^(.+)/, "<p>$1")
    .replace(/(.+)$/, "$1</p>");
}
