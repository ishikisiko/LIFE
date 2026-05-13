import type { DecisionDraft, RecommendedMode } from "./types";

function clampScore(value: number): number {
  return Math.max(1, Math.min(10, Math.round(value)));
}

export function computeGravityScore(draft: DecisionDraft): number {
  const timeCostScore = clampScore(Math.max(1, draft.estimatedTimeCostHours * 1.6));
  const average =
    draft.reversibilityScore +
    draft.commitmentImpactScore +
    timeCostScore +
    draft.opportunityCostScore +
    draft.relationshipCostScore +
    draft.patternRiskScore +
    draft.deadlinePressureScore;

  return clampScore(average / 7);
}

export function toRecommendedMode(score: number): RecommendedMode {
  if (score >= 8) return "full_council";
  if (score >= 4) return "mini_brief";
  return "quick_verdict";
}

export function deriveTimeCostScore(hours: number): number {
  return clampScore(Math.max(1, hours * 1.6));
}
