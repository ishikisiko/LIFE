export type DeliberationPhase =
  | "locked"
  | "facts"
  | "conflicts"
  | "forecast"
  | "merge"
  | "ready";

export type SeatStatus = "idle" | "analyzing" | "done";

export type SeatId = "reality" | "commitment" | "future" | "delegate";

export interface SeatInsight {
  id: string;
  text: string;
}

export interface SeatData {
  id: SeatId;
  title: string;
  subtitle: string;
  status: SeatStatus;
  highlight: string;
  insights: SeatInsight[];
  footer?: string;
}

export interface CaseCore {
  title: string;
  coreConflict: string;
  impactScope: string;
  directionHint: string;
  currentFocus: string[];
}

export interface DeliberationScreenData {
  phase: DeliberationPhase;
  lockedMaterialCount: number;
  seatProgress: { done: number; total: number };
  caseCore: CaseCore;
  seats: SeatData[];
}
