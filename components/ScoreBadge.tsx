"use client";

import { cn } from "@/lib/utils";

interface ScoreBadgeProps {
  score: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ScoreBadge({ score, size = "md", className }: ScoreBadgeProps) {
  const getScoreColor = (s: number) => {
    if (s >= 7) return "text-amber-400 bg-amber-400/10 border-amber-400/30";
    if (s >= 5) return "text-emerald-400 bg-emerald-400/10 border-emerald-400/30";
    if (s >= 3) return "text-slate-400 bg-slate-400/10 border-slate-400/20";
    return "text-slate-500 bg-slate-500/10 border-slate-500/20";
  };

  const sizeClasses = {
    sm: "text-xs px-1.5 py-0.5 min-w-[2rem]",
    md: "text-sm px-2 py-1 min-w-[2.5rem]",
    lg: "text-lg px-3 py-1.5 min-w-[3rem] font-bold",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-md border font-semibold tabular-nums",
        getScoreColor(score),
        sizeClasses[size],
        className
      )}
    >
      {score.toFixed(1)}
    </span>
  );
}
