"use client";

import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: React.ReactNode;
  accent?: "amber" | "emerald" | "rose" | "slate";
  className?: string;
}

export function StatCard({
  label,
  value,
  sublabel,
  icon,
  accent = "slate",
  className,
}: StatCardProps) {
  const accentColors = {
    amber: "text-amber-400",
    emerald: "text-emerald-400",
    rose: "text-rose-400",
    slate: "text-slate-400",
  };

  const accentBg = {
    amber: "bg-amber-400/10",
    emerald: "bg-emerald-400/10",
    rose: "bg-rose-400/10",
    slate: "bg-slate-400/10",
  };

  return (
    <div
      className={cn(
        "glass-card rounded-xl p-5 transition-card",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
            {label}
          </p>
          <p className="text-2xl font-bold mt-1 tracking-tight tabular-nums">
            {value}
          </p>
          {sublabel && (
            <p className="text-xs text-muted-foreground mt-1">{sublabel}</p>
          )}
        </div>
        <div
          className={cn(
            "w-9 h-9 rounded-lg flex items-center justify-center",
            accentBg[accent]
          )}
        >
          <span className={accentColors[accent]}>{icon}</span>
        </div>
      </div>
    </div>
  );
}
