export type DecisionType =
  | "should_i_say_yes"
  | "what_first"
  | "cut_or_continue"
  | "reply_or_delay"
  | "opportunity_gate";

export type RecommendedMode = "quick_verdict" | "mini_brief" | "full_council";
export type DecisionStatus = "ready" | "acted" | "rejected" | "upgraded";
export type CommitmentStatus = "active" | "in_progress" | "at_risk" | "completed" | "cancelled";
export type ReviewResultType =
  | "good_decision"
  | "overcommitment"
  | "avoidance"
  | "wrong_assumption"
  | "need_rule_update";
export type RuleStrength = "soft_reminder" | "default_suggestion" | "strong_warning" | "full_council_required";

export interface DecisionTemplate {
  type: DecisionType;
  labelZh: string;
  labelEn: string;
  shortPromptZh: string;
  shortPromptEn: string;
  placeholderZh: string;
  placeholderEn: string;
  supplementQuestionsZh: string[];
  supplementQuestionsEn: string[];
}

export interface DecisionDraft {
  type: DecisionType;
  rawInput: string;
  title: string;
  requester: string;
  deadline: string;
  estimatedTimeCostHours: number;
  affectedCommitmentIds: string[];
  reversibilityScore: number;
  commitmentImpactScore: number;
  opportunityCostScore: number;
  relationshipCostScore: number;
  patternRiskScore: number;
  deadlinePressureScore: number;
}

export interface RealitySnapshotDemo {
  availableTimeTodayHours: number;
  weeklyHardCommitments: string[];
  delayedItems: string[];
  commitmentLoad: "low" | "medium" | "high";
  observedPattern: string;
  behaviorGap: string;
}

export interface DecisionCardDemo {
  id: string;
  type: DecisionType;
  title: string;
  rawInput: string;
  requester: string;
  deadline: string;
  estimatedTimeCostHours: number;
  affectedCommitmentIds: string[];
  reversibilityScore: number;
  commitmentImpactScore: number;
  timeCostScore: number;
  opportunityCostScore: number;
  relationshipCostScore: number;
  patternRiskScore: number;
  deadlinePressureScore: number;
  gravityScore: number;
  recommendedMode: RecommendedMode;
  verdict: string;
  reasons: string[];
  allowedActions: string[];
  forbiddenActions: string[];
  nextStep: string;
  replyMessage: string;
  status: DecisionStatus;
  reviewAt: string | null;
  createdAt: string;
  realitySnapshot: RealitySnapshotDemo;
  actionLog: string[];
}

export interface CommitmentCardDemo {
  id: string;
  person: string;
  content: string;
  deadline: string;
  importance: number;
  breachCost: "low" | "medium" | "high";
  negotiability: "low" | "medium" | "high";
  estimatedTimeCostHours: number;
  status: CommitmentStatus;
  sourceDecisionId: string | null;
}

export interface ReviewRecordDemo {
  id: string;
  decisionId: string;
  title: string;
  dueAt: string;
  actualChoice: string;
  lesson: string;
  resultType: ReviewResultType;
  suggestedRuleTitle: string;
  completed: boolean;
}

export interface PersonalRuleDemo {
  id: string;
  title: string;
  condition: string;
  defaultAction: string;
  strength: RuleStrength;
  source: string;
  active: boolean;
}

export interface DecisionGateStore {
  decisions: DecisionCardDemo[];
  commitments: CommitmentCardDemo[];
  reviews: ReviewRecordDemo[];
  rules: PersonalRuleDemo[];
}
