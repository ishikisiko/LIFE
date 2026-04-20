import { CheckCircle2, AlertTriangle, Target, Zap } from "lucide-react";
import { useLang } from "../lib/LanguageContext";
import type { DecisionMemo, ActionOrder } from "../lib/types";

const TIMEFRAME_CONFIG: Record<string, { color: string; bg: string; border: string; label?: string }> = {
  "24h": { color: "#B03A3A", bg: "#FFF0F0", border: "#F5B0B0" },
  "48h": { color: "#9A6B2E", bg: "#FFF4E6", border: "#F6D9AA" },
  "7d": { color: "#3A5A96", bg: "#EFF3FB", border: "#C5D4EF" },
};

interface DecisionMemoViewProps {
  memo: DecisionMemo;
  caseData?: { title: string; option_a: string; option_b: string; option_c: string };
}

interface SectionHeaderProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  badge?: React.ReactNode;
  accentColor: string;
}

function SectionHeader({ icon, title, subtitle, badge, accentColor }: SectionHeaderProps) {
  return (
    <div className="flex items-center gap-3 px-5 py-4" style={{ borderBottom: "1px solid rgba(78,51,64,0.06)" }}>
      <div
        className="w-8 h-8 flex items-center justify-center flex-shrink-0"
        style={{
          background: accentColor + "22",
          borderRadius: "8px 8px 8px 3px",
          border: `1px solid ${accentColor}44`,
          boxShadow: `inset 0 1px 0 rgba(255,255,255,0.5)`,
        }}
      >
        {icon}
      </div>
      <div className="flex-1">
        <h3 className="font-semibold text-sm" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>{title}</h3>
        <p className="text-xs" style={{ color: "#C9A0B0" }}>{subtitle}</p>
      </div>
      {badge}
    </div>
  );
}

function MaterialCard({ children, accentColor, className = "" }: {
  children: React.ReactNode;
  accentColor: string;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden ${className}`}
      style={{
        background: "white",
        borderRadius: "16px 4px 16px 16px",
        border: `1px solid rgba(78,51,64,0.08)`,
        boxShadow: "0 1px 2px rgba(78,51,64,0.04), 0 4px 16px rgba(78,51,64,0.07), 0 12px 32px rgba(78,51,64,0.04)",
        borderTop: `3px solid ${accentColor}`,
      }}
    >
      {children}
    </div>
  );
}

export function DecisionMemoView({ memo, caseData }: DecisionMemoViewProps) {
  const { t } = useLang();

  const groupedActions = (memo.action_orders || []).reduce<Record<string, ActionOrder[]>>((acc, a) => {
    const tf = a.timeframe || "7d";
    if (!acc[tf]) acc[tf] = [];
    acc[tf].push(a);
    return acc;
  }, {});

  const chosenOption = memo.recommendation?.chosen_option;
  const optionLabel =
    chosenOption === "a" ? caseData?.option_a :
    chosenOption === "b" ? caseData?.option_b :
    caseData?.option_c;

  const severityStyle: Record<string, { bg: string; border: string; color: string }> = {
    low: { bg: "#E6F4EC", border: "#B8DFC4", color: "#4A7C59" },
    medium: { bg: "#FFF0D6", border: "#F0CC88", color: "#9A6B2E" },
    high: { bg: "#FFF0EA", border: "#F5C4B0", color: "#C25A3A" },
    critical: { bg: "#FFF0F0", border: "#F0AAAA", color: "#B03A3A" },
  };

  const severity = memo.conflict_analysis?.conflict_severity || "medium";
  const severityLabel =
    severity === "low" ? t.memo_conflictSeverity_low :
    severity === "medium" ? t.memo_conflictSeverity_medium :
    severity === "high" ? t.memo_conflictSeverity_high :
    t.memo_conflictSeverity_critical;

  const confidenceLabel =
    memo.recommendation?.confidence === "low" ? t.memo_confidence_low :
    memo.recommendation?.confidence === "medium" ? t.memo_confidence_medium :
    t.memo_confidence_high;

  const timeframeLabel = (tf: string) =>
    tf === "24h" ? t.memo_time24h : tf === "48h" ? t.memo_time48h : t.memo_time7d;

  return (
    <div className="space-y-4">
      <MaterialCard accentColor="#4A7C59">
        <SectionHeader
          icon={<CheckCircle2 className="w-4 h-4" style={{ color: "#4A7C59" }} />}
          title={t.memo_factsTitle}
          subtitle={t.memo_factsSubtitle}
          accentColor="#4A7C59"
        />
        <div className="p-5 space-y-4">
          {memo.facts_archive?.verified_facts?.length > 0 && (
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-2" style={{ color: "#C9A0B0" }}>{t.memo_verifiedFacts}</div>
              <ul className="space-y-2">
                {memo.facts_archive.verified_facts.map((fact, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm" style={{ color: "#4E3340" }}>
                    <span className="flex-shrink-0 mt-0.5 font-bold" style={{ color: "#4A7C59" }}>✓</span>
                    {fact}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {memo.facts_archive?.key_discrepancy && (
            <div
              className="p-3"
              style={{
                borderRadius: "8px 8px 8px 3px",
                borderLeft: "3px solid #F6D9AA",
                background: "#FFF4E6",
              }}
            >
              <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-1" style={{ color: "#9A6B2E" }}>{t.memo_keyDiscrepancy}</div>
              <p className="text-sm" style={{ color: "#4E3340" }}>{memo.facts_archive.key_discrepancy}</p>
            </div>
          )}
          {memo.facts_archive?.resource_assessment && (
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-1" style={{ color: "#C9A0B0" }}>{t.memo_resourceAssessment}</div>
              <p className="text-sm" style={{ color: "#8E6B79" }}>{memo.facts_archive.resource_assessment}</p>
            </div>
          )}
        </div>
      </MaterialCard>

      <MaterialCard accentColor={severityStyle[severity]?.color ?? "#B03A3A"}>
        <SectionHeader
          icon={<AlertTriangle className="w-4 h-4" style={{ color: severityStyle[severity]?.color ?? "#B03A3A" }} />}
          title={t.memo_conflictTitle}
          subtitle={t.memo_conflictSubtitle}
          accentColor={severityStyle[severity]?.color ?? "#B03A3A"}
          badge={
            severity && (
              <span
                className="text-[10px] font-bold px-2 py-0.5 ml-auto"
                style={{
                  background: severityStyle[severity].bg,
                  color: severityStyle[severity].color,
                  border: `1px solid ${severityStyle[severity].border}`,
                  borderRadius: "9999px",
                  boxShadow: `inset 0 1px 0 rgba(255,255,255,0.4)`,
                }}
              >
                {severityLabel}
              </span>
            )
          }
        />
        <div className="p-5 space-y-4">
          {memo.conflict_analysis?.primary_conflict && (
            <div
              className="p-3"
              style={{
                borderRadius: "8px 8px 8px 3px",
                borderLeft: "3px solid #F5B0B0",
                background: "#FFF0F0",
              }}
            >
              <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-1" style={{ color: "#B03A3A" }}>{t.memo_primaryConflict}</div>
              <p className="text-sm" style={{ color: "#4E3340" }}>{memo.conflict_analysis.primary_conflict}</p>
            </div>
          )}
          {memo.conflict_analysis?.commitment_conflicts?.length > 0 && (
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-2" style={{ color: "#C9A0B0" }}>{t.memo_commitmentConflicts}</div>
              <ul className="space-y-1.5">
                {memo.conflict_analysis.commitment_conflicts.map((c, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm" style={{ color: "#C25A3A" }}>
                    <span className="flex-shrink-0 mt-0.5" style={{ color: "#F5C4B0" }}>↯</span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {memo.conflict_analysis?.internal_conflicts?.length > 0 && (
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-2" style={{ color: "#C9A0B0" }}>{t.memo_internalConflicts}</div>
              <ul className="space-y-1.5">
                {memo.conflict_analysis.internal_conflicts.map((c, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm" style={{ color: "#8E6B79" }}>
                    <span className="flex-shrink-0 mt-0.5" style={{ color: "#C9A0B0" }}>—</span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </MaterialCard>

      <MaterialCard accentColor="#4A7C59" className="">
        <div
          style={{
            background: "#EFF7F2",
          }}
        >
          <SectionHeader
            icon={<Target className="w-4 h-4" style={{ color: "#4A7C59" }} />}
            title={t.memo_recommendTitle}
            subtitle={t.memo_recommendSubtitle}
            accentColor="#4A7C59"
            badge={
              memo.recommendation?.confidence && (
                <span
                  className="text-xs ml-auto font-semibold"
                  style={{ color: "#4A7C59" }}
                >
                  {confidenceLabel}
                </span>
              )
            }
          />
          <div className="p-5 space-y-4">
            {memo.recommendation?.chosen_option && (
              <div className="flex items-start gap-3">
                <div
                  className="w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{
                    background: "#D9E8DF",
                    border: "1px solid #C8E6D0",
                    borderRadius: "10px 10px 10px 4px",
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.5)",
                  }}
                >
                  <span className="font-bold text-sm" style={{ color: "#4A7C59" }}>
                    {memo.recommendation.chosen_option.toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-sm" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>{optionLabel || memo.recommendation.chosen_label}</p>
                  {memo.recommendation.core_reason && (
                    <p className="text-sm mt-1" style={{ color: "#8E6B79" }}>{memo.recommendation.core_reason}</p>
                  )}
                </div>
              </div>
            )}
            {memo.recommendation?.supporting_reasons?.length > 0 && (
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-2" style={{ color: "#8E6B79" }}>{t.memo_supportingReasons}</div>
                <ul className="space-y-1.5">
                  {memo.recommendation.supporting_reasons.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm" style={{ color: "#4E3340" }}>
                      <span className="flex-shrink-0 mt-0.5 font-bold" style={{ color: "#4A7C59" }}>+</span>
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {memo.recommendation?.tradeoffs_accepted?.length > 0 && (
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-2" style={{ color: "#8E6B79" }}>{t.memo_tradeoffs}</div>
                <ul className="space-y-1.5">
                  {memo.recommendation.tradeoffs_accepted.map((tr, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm" style={{ color: "#8E6B79" }}>
                      <span className="flex-shrink-0 mt-0.5" style={{ color: "#C9A0B0" }}>~</span>
                      {tr}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </MaterialCard>

      <MaterialCard accentColor="#E7A3B7">
        <SectionHeader
          icon={<Zap className="w-4 h-4" style={{ color: "#8E6B79" }} />}
          title={t.memo_actionTitle}
          subtitle={t.memo_actionSubtitle}
          accentColor="#E7A3B7"
        />
        <div className="p-5 space-y-5">
          {(["24h", "48h", "7d"] as const).map((tf) => {
            const actions = groupedActions[tf];
            if (!actions?.length) return null;
            const cfg = TIMEFRAME_CONFIG[tf];
            return (
              <div key={tf}>
                <div
                  className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] mb-2.5 px-2 py-0.5"
                  style={{
                    color: cfg.color,
                    background: cfg.bg,
                    border: `1px solid ${cfg.border}`,
                    borderRadius: "9999px",
                    boxShadow: `inset 0 1px 0 rgba(255,255,255,0.4)`,
                  }}
                >
                  {timeframeLabel(tf)}
                </div>
                <div className="space-y-2">
                  {actions.map((a, i) => (
                    <div
                      key={i}
                      className="p-3.5"
                      style={{
                        borderRadius: "10px 10px 10px 3px",
                        borderLeft: `3px solid ${cfg.border}`,
                        background: cfg.bg,
                      }}
                    >
                      <p className="text-sm font-semibold" style={{ color: "#4E3340" }}>{a.action}</p>
                      {a.purpose && <p className="text-xs mt-1" style={{ color: "#8E6B79" }}>{a.purpose}</p>}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </MaterialCard>
    </div>
  );
}
