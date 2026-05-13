import type { CSSProperties } from "react";
import { DecisionGateShell } from "../components/DecisionGateShell";
import { useDecisionGate } from "../state";
import { useLang } from "../../../lib/LanguageContext";
import type { ReviewResultType } from "../types";

interface ReviewsPageProps {
  onNavigate: (page: "today" | "decision-new" | "commitments" | "reviews" | "rules") => void;
  onGoHome: () => void;
  onGoCouncil: () => void;
}

const options: { value: ReviewResultType; zh: string; en: string }[] = [
  { value: "good_decision", zh: "Good Decision", en: "Good Decision" },
  { value: "overcommitment", zh: "Overcommitment", en: "Overcommitment" },
  { value: "avoidance", zh: "Avoidance", en: "Avoidance" },
  { value: "wrong_assumption", zh: "Wrong Assumption", en: "Wrong Assumption" },
  { value: "need_rule_update", zh: "Need Rule Update", en: "Need Rule Update" },
];

export function ReviewsPage({ onNavigate, onGoHome, onGoCouncil }: ReviewsPageProps) {
  const { reviews, completeReview, acceptSuggestedRule } = useDecisionGate();
  const { lang } = useLang();

  return (
    <DecisionGateShell
      current="reviews"
      title={lang === "zh" ? "决策复盘" : "Decision reviews"}
      subtitle={lang === "zh" ? "把一次次小决策转成长期规则与模式反馈。" : "Turn repeated small decisions into long-term rules and pattern feedback."}
      onGoHome={onGoHome}
      onNavigate={onNavigate}
      onGoCouncil={onGoCouncil}
    >
      <div style={{ display: "grid", gap: 18 }}>
        {reviews.map((review) => (
          <div key={review.id} style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
              <div>
                <h3 style={{ margin: 0 }}>{review.title}</h3>
                <div style={{ color: "#8E6B79", marginTop: 6 }}>
                  {lang === "zh" ? "复查时间：" : "Review due: "} {new Date(review.dueAt).toLocaleString(lang === "zh" ? "zh-CN" : "en-US")}
                </div>
              </div>
              <div style={{ color: review.completed ? "#4A7C59" : "#9A6B2E", fontWeight: 700 }}>
                {review.completed ? (lang === "zh" ? "已完成" : "Completed") : (lang === "zh" ? "待复盘" : "Pending")}
              </div>
            </div>
            <div style={{ marginTop: 12, color: "#8E6B79", lineHeight: 1.7 }}>
              <div>{lang === "zh" ? "实际选择：" : "Actual choice: "} {review.actualChoice}</div>
              <div>{lang === "zh" ? "经验：" : "Lesson: "} {review.lesson}</div>
              <div>{lang === "zh" ? "建议规则：" : "Suggested rule: "} {review.suggestedRuleTitle}</div>
            </div>
            <div style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
              {options.map((option) => (
                <button
                  key={option.value}
                  onClick={() => completeReview(review.id, option.value)}
                  style={miniButton}
                >
                  {lang === "zh" ? option.zh : option.en}
                </button>
              ))}
              <button onClick={() => acceptSuggestedRule(review.id)} style={primaryButton}>
                {lang === "zh" ? "接受建议规则" : "Accept suggested rule"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </DecisionGateShell>
  );
}

const cardStyle: CSSProperties = {
  background: "white",
  border: "1px solid #F0DDE4",
  borderRadius: 24,
  padding: 18,
  boxShadow: "0 8px 24px rgba(78,51,64,0.05)",
};

const miniButton: CSSProperties = {
  borderRadius: 14,
  border: "1px solid #F0DDE4",
  background: "#FFF7FA",
  color: "#4E3340",
  padding: "9px 12px",
  cursor: "pointer",
};

const primaryButton: CSSProperties = {
  borderRadius: 14,
  border: "none",
  background: "#4E3340",
  color: "white",
  padding: "9px 12px",
  cursor: "pointer",
  fontWeight: 700,
};
