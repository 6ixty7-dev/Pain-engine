// ============================================================
// Pain Engine V1 — Opportunity Scoring
// ============================================================

import { SCORE_WEIGHTS } from "../../lib/constants";

/**
 * Calculate the composite opportunity score from individual dimensions.
 *
 * Score = (Severity × 0.25) + (Frequency × 0.20) + (WTP × 0.20)
 *       + (StartupPotential × 0.20) + (Defensibility × 0.15)
 *
 * Returns a value between 1.0 and 10.0
 */
export function calculateOpportunityScore(dimensions: {
  severity: number;
  frequency: number;
  willingnessToPay: number;
  startupPotential: number;
  defensibility: number;
}): number {
  const score =
    dimensions.severity * SCORE_WEIGHTS.severity +
    dimensions.frequency * SCORE_WEIGHTS.frequency +
    dimensions.willingnessToPay * SCORE_WEIGHTS.willingnessToPay +
    dimensions.startupPotential * SCORE_WEIGHTS.startupPotential +
    dimensions.defensibility * SCORE_WEIGHTS.defensibility;

  // Round to one decimal place
  return Math.round(score * 10) / 10;
}
