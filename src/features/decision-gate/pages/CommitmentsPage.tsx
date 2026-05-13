import type { CSSProperties } from "react";
import { DecisionGateShell } from "../components/DecisionGateShell";
import { useDecisionGate } from "../state";
import { useLang } from "../../../lib/LanguageContext";

interface CommitmentsPageProps {
  onNavigate: (page: "today" | "decision-new" | "commitments" | "reviews" | "rules") => void;
  onGoHome: () => void;
  onGoCouncil: () => void;
}

export function CommitmentsPage({ onNavigate, onGoHome, onGoCouncil }: CommitmentsPageProps) {
  const { commitments, updateCommitmentStatus } = useDecisionGate();
  const { lang } = useLang();

  return (
    <DecisionGateShell
      current="commitments"
      title={lang === "zh" ? "承诺账本" : "Commitments ledger"}
      subtitle={lang === "zh" ? "这里展示当前承诺、冲突风险与 demo 级状态操作。" : "Current commitments, conflict risk, and demo-level state actions."}
      onGoHome={onGoHome}
      onNavigate={onNavigate}
      onGoCouncil={onGoCouncil}
    >
      <div style={{ display: "grid", gap: 18 }}>
        <div style={cardStyle}>
          <h2 style={{ marginTop: 0 }}>{lang === "zh" ? "当前承诺列表" : "Current commitments"}</h2>
          <div style={{ display: "grid", gap: 12 }}>
            {commitments.map((item) => (
              <div key={item.id} style={{ borderRadius: 20, border: "1px solid #F0DDE4", padding: 16, background: "#FFF7FA" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{item.content}</div>
                    <div style={{ color: "#8E6B79", marginTop: 6, fontSize: 14 }}>
                      {item.person} · {lang === "zh" ? "预计占用" : "Est."} {item.estimatedTimeCostHours}h
                    </div>
                  </div>
                  <div style={{ color: "#8E6B79", fontSize: 14 }}>
                    {lang === "zh" ? "状态：" : "Status: "} {item.status}
                  </div>
                </div>
                <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {[
                    ["in_progress", lang === "zh" ? "进行中" : "In progress"],
                    ["at_risk", lang === "zh" ? "风险" : "At risk"],
                    ["completed", lang === "zh" ? "已完成" : "Completed"],
                    ["cancelled", lang === "zh" ? "已取消" : "Cancelled"],
                  ].map(([status, label]) => (
                    <button
                      key={String(status)}
                      onClick={() => updateCommitmentStatus(item.id, status as typeof item.status)}
                      style={{
                        borderRadius: 14,
                        padding: "8px 12px",
                        border: "1px solid #F0DDE4",
                        background: item.status === status ? "#4E3340" : "white",
                        color: item.status === status ? "white" : "#4E3340",
                        cursor: "pointer",
                        fontWeight: 700,
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 18 }}>
          <div style={cardStyle}>
            <h3 style={{ marginTop: 0 }}>{lang === "zh" ? "冲突视图（Demo）" : "Conflict view (demo)"}</h3>
            <div style={{ color: "#8E6B79", lineHeight: 1.7 }}>
              {lang === "zh"
                ? "论文初稿 vs Hackathon：时间冲突，建议把外部合作降级为低承诺参与。"
                : "Paper draft vs Hackathon: time conflict. Recommendation: downgrade the external collaboration to low-commitment participation."}
            </div>
          </div>
          <div style={cardStyle}>
            <h3 style={{ marginTop: 0 }}>{lang === "zh" ? "高风险承诺" : "High-risk commitments"}</h3>
            <ul style={{ color: "#8E6B79", lineHeight: 1.8 }}>
              <li>{lang === "zh" ? "快到期但未推进" : "Due soon but not advanced"}</li>
              <li>{lang === "zh" ? "已延期多次" : "Repeatedly delayed"}</li>
              <li>{lang === "zh" ? "与多个承诺冲突" : "Conflicts with multiple commitments"}</li>
            </ul>
          </div>
        </div>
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
