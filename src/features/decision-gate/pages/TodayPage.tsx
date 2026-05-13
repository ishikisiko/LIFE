import { useMemo } from "react";
import { DecisionGateShell } from "../components/DecisionGateShell";
import { useDecisionGate } from "../state";
import { useLang } from "../../../lib/LanguageContext";
import type { DecisionType } from "../types";

interface TodayPageProps {
  onNewDecision: (type?: DecisionType) => void;
  onOpenDecision: (decisionId: string) => void;
  onNavigate: (page: "today" | "decision-new" | "commitments" | "reviews" | "rules") => void;
  onGoHome: () => void;
  onGoCouncil: () => void;
}

function formatShortDate(value: string, lang: string) {
  return new Date(value).toLocaleString(lang === "zh" ? "zh-CN" : "en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TodayPage({ onNewDecision, onOpenDecision, onNavigate, onGoHome, onGoCouncil }: TodayPageProps) {
  const { decisions, commitments, templates } = useDecisionGate();
  const { lang } = useLang();

  const metrics = useMemo(() => {
    const highRisk = commitments.filter((item) => item.status === "at_risk").length;
    return {
      availableHours: commitments.length >= 3 ? 2.5 : 4,
      load: commitments.length >= 3 ? (lang === "zh" ? "偏高" : "High") : lang === "zh" ? "中等" : "Medium",
      decisionCount: decisions.filter((item) => item.status === "ready").length,
      highRisk,
    };
  }, [commitments, decisions, lang]);

  return (
    <DecisionGateShell
      current="today"
      title={lang === "zh" ? "小事快判，大事审议" : "Small decisions fast, big ones deliberate"}
      subtitle={
        lang === "zh"
          ? "今天有哪些待处理小决策、冲突承诺和需要边界表达的请求？"
          : "See today's pending decisions, commitment conflicts, and requests that need a bounded response."
      }
      onGoHome={onGoHome}
      onNavigate={onNavigate}
      onGoCouncil={onGoCouncil}
    >
      <div style={{ display: "grid", gap: 18 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14 }}>
          {[
            {
              label: lang === "zh" ? "今日剩余可用时间" : "Available time today",
              value: `${metrics.availableHours}h`,
            },
            { label: lang === "zh" ? "当前承诺负荷" : "Commitment load", value: metrics.load },
            { label: lang === "zh" ? "待判决小决策" : "Pending decisions", value: `${metrics.decisionCount}` },
            { label: lang === "zh" ? "高风险承诺" : "High-risk commitments", value: `${metrics.highRisk}` },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                background: "white",
                border: "1px solid #F0DDE4",
                borderRadius: 24,
                padding: 18,
                boxShadow: "0 8px 24px rgba(78,51,64,0.05)",
              }}
            >
              <div style={{ color: "#8E6B79", fontSize: 13, marginBottom: 8 }}>{item.label}</div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{item.value}</div>
            </div>
          ))}
        </div>

        <div
          style={{
            background: "white",
            border: "1px solid #F0DDE4",
            borderRadius: 24,
            padding: 18,
            boxShadow: "0 8px 24px rgba(78,51,64,0.05)",
          }}
        >
          <h2 style={{ marginTop: 0 }}>{lang === "zh" ? "Quick Action Buttons" : "Quick action buttons"}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
            {templates.map((template) => (
              <button
                key={template.type}
                onClick={() => onNewDecision(template.type)}
                style={{
                  background: "#FFF7FA",
                  border: "1px solid #F0DDE4",
                  borderRadius: 20,
                  padding: 16,
                  textAlign: "left",
                  cursor: "pointer",
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: 6 }}>
                  {lang === "zh" ? template.labelZh : template.labelEn}
                </div>
                <div style={{ color: "#8E6B79", fontSize: 13 }}>
                  {lang === "zh" ? template.shortPromptZh : template.shortPromptEn}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(280px, 1fr)", gap: 18 }}>
          <div
            style={{
              background: "white",
              border: "1px solid #F0DDE4",
              borderRadius: 24,
              padding: 18,
              boxShadow: "0 8px 24px rgba(78,51,64,0.05)",
            }}
          >
            <h2 style={{ marginTop: 0 }}>{lang === "zh" ? "Decision Queue" : "Decision queue"}</h2>
            <div style={{ display: "grid", gap: 12 }}>
              {decisions.map((decision) => (
                <button
                  key={decision.id}
                  onClick={() => onOpenDecision(decision.id)}
                  style={{
                    borderRadius: 20,
                    border: "1px solid #F0DDE4",
                    background: "#FFF7FA",
                    padding: 16,
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
                    <div style={{ fontWeight: 700 }}>{decision.title}</div>
                    <div
                      style={{
                        padding: "6px 10px",
                        borderRadius: 999,
                        background: decision.gravityScore >= 8 ? "#FFF0F0" : decision.gravityScore >= 4 ? "#FFF4E6" : "#EFF7F2",
                        color: decision.gravityScore >= 8 ? "#B03A3A" : decision.gravityScore >= 4 ? "#9A6B2E" : "#4A7C59",
                        fontWeight: 700,
                        fontSize: 12,
                      }}
                    >
                      {decision.gravityScore}/10
                    </div>
                  </div>
                  <div style={{ marginTop: 8, color: "#8E6B79", fontSize: 14 }}>
                    {lang === "zh" ? "截止：" : "Deadline: "} {formatShortDate(decision.deadline, lang)}
                  </div>
                  <div style={{ marginTop: 6, color: "#8E6B79", fontSize: 14 }}>
                    {lang === "zh" ? "建议模式：" : "Recommended: "} {decision.recommendedMode}
                  </div>
                  <div style={{ marginTop: 6, color: "#4E3340", fontSize: 14 }}>{decision.verdict}</div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gap: 18 }}>
            <div
              style={{
                background: "white",
                border: "1px solid #F0DDE4",
                borderRadius: 24,
                padding: 18,
                boxShadow: "0 8px 24px rgba(78,51,64,0.05)",
              }}
            >
              <h3 style={{ marginTop: 0 }}>{lang === "zh" ? "Commitment Alerts" : "Commitment alerts"}</h3>
              <div style={{ display: "grid", gap: 10, color: "#8E6B79", fontSize: 14 }}>
                <div>{lang === "zh" ? "你本周已有 2 个硬承诺，不建议再接 4h+ 新请求。" : "You already have 2 hard commitments this week—avoid new asks over 4h."}</div>
                <div>{lang === "zh" ? "Pitch demo 已延期 2 次，今天应优先保护主线。" : "Pitch demo has slipped twice—protect the mainline today."}</div>
              </div>
            </div>

            <div
              style={{
                background: "white",
                border: "1px solid #F0DDE4",
                borderRadius: 24,
                padding: 18,
                boxShadow: "0 8px 24px rgba(78,51,64,0.05)",
              }}
            >
              <h3 style={{ marginTop: 0 }}>{lang === "zh" ? "Weekly Pattern Preview" : "Weekly pattern preview"}</h3>
              <div style={{ color: "#8E6B79", fontSize: 14, lineHeight: 1.6 }}>
                {lang === "zh"
                  ? "本周你已经把 2 个请求转成了“条件式答应”，其中 1 个还没有明确退出条件。"
                  : "This week you've already converted 2 asks into conditional yeses, and 1 still lacks a clear exit condition."}
              </div>
            </div>
          </div>
        </div>
      </div>
    </DecisionGateShell>
  );
}
