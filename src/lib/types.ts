export type CaseStatus = "submitted" | "deliberating" | "completed" | "error";
export type CaseType = "pitch" | "career" | "study" | "relationship" | "general";
export type StressLevel = "low" | "medium" | "high" | "extreme";
export type RiskLevel = "low" | "medium" | "high" | "critical";
export type AgentStatus = "pending" | "running" | "done" | "error";

export interface Case {
  id: string;
  user_id: string | null;
  title: string;
  description: string;
  option_a: string;
  option_b: string;
  option_c: string;
  deadline: string | null;
  case_type: CaseType;
  status: CaseStatus;
  stress_level: StressLevel;
  recent_behavior: string;
  session_token: string | null;
  created_at: string;
  updated_at: string;
}

export interface Commitment {
  id: string;
  case_id: string;
  user_id: string | null;
  target_person: string;
  content: string;
  deadline: string | null;
  risk_level: RiskLevel;
  status: "active" | "completed" | "broken";
  created_at: string;
}

export interface EvidenceLog {
  id: string;
  case_id: string;
  source_type: "text" | "file" | "url" | "note";
  content: string;
  created_at: string;
}

export interface AgentOpinion {
  id: string;
  case_id: string;
  agent_name: string;
  agent_label: string;
  output_json: RealityMirrorOutput | CommitmentOfficerOutput | FutureProxyOutput | EnvoyOutput | null;
  status: AgentStatus;
  created_at: string;
  updated_at: string;
}

export interface RealityMirrorOutput {
  confirmed_facts: string[];
  narrative_discrepancies: { claim: string; reality: string; severity: "low" | "medium" | "high" }[];
  risk_signals: string[];
  resource_snapshot: { time_available: string; energy_level: string; capability_match: string };
  summary: string;
}

export interface CommitmentOfficerOutput {
  commitment_inventory: { target: string; commitment: string; deadline: string; risk_if_broken: RiskLevel }[];
  conflict_map: { commitment_a: string; commitment_b: string; conflict_type: string; severity: "low" | "medium" | "high" }[];
  breach_costs: { commitment: string; cost_if_broken: string; cost_level: RiskLevel }[];
  reorder_recommendation: { rank: number; commitment: string; reason: string }[];
  low_value_to_cut: string[];
  summary: string;
}

export interface FutureProxyOutput {
  path_a: TimelinePath;
  path_b: TimelinePath;
  path_c: TimelinePath;
  dominant_path: "a" | "b" | "c";
  dominant_reason: string;
  summary: string;
}

export interface TimelinePath {
  option: string;
  short_term_gains: string[];
  long_term_costs: string[];
  irreversible_risks: string[];
  probability_of_regret: "low" | "medium" | "high";
  key_assumption: string;
}

export interface EnvoyOutput {
  scene_diagnosis: string;
  minimum_winning_move: string;
  scene_specific_risks: string[];
  quick_wins: string[];
  red_lines: string[];
  verdict: "a" | "b" | "c";
  verdict_reason: string;
  summary: string;
}

export interface DecisionMemo {
  id: string;
  case_id: string;
  facts_archive: {
    verified_facts: string[];
    key_discrepancy: string;
    resource_assessment: string;
  };
  conflict_analysis: {
    primary_conflict: string;
    commitment_conflicts: string[];
    internal_conflicts: string[];
    conflict_severity: "low" | "medium" | "high" | "critical";
  };
  recommendation: {
    chosen_option: "a" | "b" | "c";
    chosen_label: string;
    confidence: "low" | "medium" | "high";
    core_reason: string;
    supporting_reasons: string[];
    tradeoffs_accepted: string[];
  };
  action_orders: ActionOrder[];
  created_at: string;
}

export interface ActionOrder {
  timeframe: "24h" | "48h" | "7d";
  action: string;
  owner: string;
  purpose: string;
}

export interface CaseFormData {
  title: string;
  description: string;
  option_a: string;
  option_b: string;
  option_c: string;
  deadline: string;
  stress_level: StressLevel;
  recent_behavior: string;
  commitments: CommitmentFormItem[];
  evidence_texts: string[];
}

export interface CommitmentFormItem {
  target_person: string;
  content: string;
  deadline: string;
  risk_level: RiskLevel;
}

export type Database = {
  public: {
    Tables: {
      cases: { Row: Case; Insert: Partial<Case>; Update: Partial<Case> };
      commitments: { Row: Commitment; Insert: Partial<Commitment>; Update: Partial<Commitment> };
      evidence_logs: { Row: EvidenceLog; Insert: Partial<EvidenceLog>; Update: Partial<EvidenceLog> };
      agent_opinions: { Row: AgentOpinion; Insert: Partial<AgentOpinion>; Update: Partial<AgentOpinion> };
      decision_memos: { Row: DecisionMemo; Insert: Partial<DecisionMemo>; Update: Partial<DecisionMemo> };
    };
  };
};
