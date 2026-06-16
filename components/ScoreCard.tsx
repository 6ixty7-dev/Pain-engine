"use client";

import { cn } from "@/lib/utils";
import { ScoreBadge } from "./ScoreBadge";
import { Badge } from "@/components/ui/badge";

interface ScoreCardProps {
  problemStatement: string;
  industry: string;
  painCategory: string;
  opportunityScore: number;
  severity: number;
  frequency: number;
  willingnessToPay: number;
  defensibility: number;
  startupPotential: number;
  source: string;
  sourceUrl?: string;
  sourceTitle?: string;
  sourceContent?: string;
  userType: string;
  className?: string;
  showDetails?: boolean;
}

export function ScoreCard({
  problemStatement,
  industry,
  painCategory,
  opportunityScore,
  severity,
  frequency,
  willingnessToPay,
  defensibility,
  startupPotential,
  source,
  sourceUrl,
  sourceTitle,
  sourceContent,
  userType,
  className,
  showDetails = false,
}: ScoreCardProps) {
  const sourceIcon = source === "reddit" ? "Reddit" : "HN";
  const sourceColor =
    source === "reddit"
      ? "bg-orange-500/10 text-orange-400 border-orange-500/20"
      : "bg-amber-500/10 text-amber-400 border-amber-500/20";

  return (
    <div
      className={cn(
        "glass-card rounded-xl p-5 transition-card group",
        opportunityScore >= 7 && "glow-amber",
        className
      )}
    >
      {/* Header: score + industry */}
      <div className="flex items-start gap-4">
        <ScoreBadge score={opportunityScore} size="lg" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground leading-snug">
            {problemStatement}
          </p>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <Badge variant="secondary" className="text-[10px] uppercase tracking-wider">
              {industry}
            </Badge>
            <Badge variant="outline" className="text-[10px] uppercase tracking-wider">
              {painCategory}
            </Badge>
            <Badge
              variant="outline"
              className={cn("text-[10px] uppercase tracking-wider", sourceColor)}
            >
              {sourceIcon}
            </Badge>
            <span className="text-[10px] text-muted-foreground">
              {userType}
            </span>
          </div>
        </div>
      </div>

      {/* Score breakdown */}
      {showDetails && (
        <div className="mt-4 pt-4 border-t border-border">
          <div className="grid grid-cols-5 gap-3">
            <ScoreDimension label="Severity" value={severity} />
            <ScoreDimension label="Frequency" value={frequency} />
            <ScoreDimension label="WTP" value={willingnessToPay} />
            <ScoreDimension label="Defend." value={defensibility} />
            <ScoreDimension label="Potential" value={startupPotential} />
          </div>
        </div>
      )}

      {/* Source content (expandable) */}
      {showDetails && sourceContent && (
        <div className="mt-4 pt-4 border-t border-border">
          {sourceTitle && (
            <p className="text-xs font-medium text-foreground/80 mb-1">
              {sourceTitle}
            </p>
          )}
          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-4">
            {sourceContent}
          </p>
          {sourceUrl && (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-primary hover:underline mt-2 inline-block"
            >
              View source →
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function ScoreDimension({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  const barWidth = `${(value / 10) * 100}%`;
  const getColor = (v: number) => {
    if (v >= 7) return "bg-amber-400";
    if (v >= 5) return "bg-emerald-400";
    return "bg-slate-500";
  };

  return (
    <div className="text-center">
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
        {label}
      </p>
      <p className="text-sm font-semibold tabular-nums">{value}</p>
      <div className="w-full h-1 bg-secondary rounded-full mt-1 overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all duration-500", getColor(value))}
          style={{ width: barWidth }}
        />
      </div>
    </div>
  );
}
