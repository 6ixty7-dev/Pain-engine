"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Shell } from "@/components/Shell";
import { ScoreCard } from "@/components/ScoreCard";
import { EmptyState } from "@/components/EmptyState";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

export default function ExplorePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [industry, setIndustry] = useState<string | undefined>();
  const [category, setCategory] = useState<string | undefined>();
  const [source, setSource] = useState<string | undefined>();
  const [sortBy, setSortBy] = useState<string>("score");

  const industries = useQuery(api.queries.explore.getIndustries);
  const categories = useQuery(api.queries.explore.getCategories);

  const results = useQuery(api.queries.explore.searchPains, {
    searchQuery: searchQuery || undefined,
    industry,
    painCategory: category,
    source,
    sortBy,
    limit: 50,
  });

  const hasActiveFilters = searchQuery || industry || category || source;

  const clearFilters = () => {
    setSearchQuery("");
    setIndustry(undefined);
    setCategory(undefined);
    setSource(undefined);
    setSortBy("score");
  };

  return (
    <Shell>
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Pain Explorer</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Search and filter all discovered pain points
        </p>
      </div>

      {/* Search + Filters */}
      <div className="glass-card rounded-xl p-4 mb-6 space-y-3">
        {/* Search bar */}
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
            />
          </svg>
          <Input
            placeholder="Search pain points..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-background/50 border-border/50"
          />
        </div>

        {/* Filter row */}
        <div className="flex items-center gap-3 flex-wrap">
          <Select value={industry || "all"} onValueChange={(v) => setIndustry(v === "all" || !v ? undefined : v)}>
            <SelectTrigger className="w-48 bg-background/50 border-border/50 text-sm">
              <SelectValue placeholder="All Industries" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Industries</SelectItem>
              {industries?.map((ind: string) => (
                <SelectItem key={ind} value={ind}>
                  {ind}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={category || "all"} onValueChange={(v) => setCategory(v === "all" || !v ? undefined : v)}>
            <SelectTrigger className="w-44 bg-background/50 border-border/50 text-sm">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories?.map((cat: string) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={source || "all"} onValueChange={(v) => setSource(v === "all" || !v ? undefined : v)}>
            <SelectTrigger className="w-36 bg-background/50 border-border/50 text-sm">
              <SelectValue placeholder="All Sources" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Sources</SelectItem>
              <SelectItem value="reddit">Reddit</SelectItem>
              <SelectItem value="hackernews">Hacker News</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(v) => setSortBy(v || "score")}>
            <SelectTrigger className="w-36 bg-background/50 border-border/50 text-sm">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="score">Highest Score</SelectItem>
              <SelectItem value="recent">Most Recent</SelectItem>
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      {results && (
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            {results.length} pain point{results.length !== 1 ? "s" : ""} found
          </p>
          {hasActiveFilters && (
            <div className="flex items-center gap-2">
              {searchQuery && (
                <Badge variant="secondary" className="text-xs">
                  &quot;{searchQuery}&quot;
                </Badge>
              )}
              {industry && (
                <Badge variant="secondary" className="text-xs">
                  {industry}
                </Badge>
              )}
              {category && (
                <Badge variant="secondary" className="text-xs">
                  {category}
                </Badge>
              )}
              {source && (
                <Badge variant="secondary" className="text-xs">
                  {source === "reddit" ? "Reddit" : "HN"}
                </Badge>
              )}
            </div>
          )}
        </div>
      )}

      {/* Results */}
      {!results ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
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
      ) : results.length === 0 ? (
        <EmptyState
          icon={
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
          }
          title={hasActiveFilters ? "No matching results" : "No pain points yet"}
          description={
            hasActiveFilters
              ? "Try adjusting your filters or search query."
              : "Pain Engine is working on discovering problems. Check back after the first ingestion cycle."
          }
        />
      ) : (
        <div className="space-y-3 stagger-children">
          {results.map((pain: any) => (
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
    </Shell>
  );
}
