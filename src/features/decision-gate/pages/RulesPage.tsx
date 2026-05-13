import type { CSSProperties } from "react";
import { DecisionGateShell } from "../components/DecisionGateShell";
import { useDecisionGate } from "../state";
import { useLang } from "../../../lib/LanguageContext";

interface RulesPageProps {
  onNavigate: (page: "today" | "decision-new" | "commitments" | "reviews" | "rules") => void;
  onGoHome: () => void;
  onGoCouncil: () => void;
}

export function RulesPage({ onNavigate, onGoHome, onGoCouncil }: RulesPageProps) {
  const { rules, toggleRule } = useDecisionGate();
  const { lang } = useLang();

  return (
    <DecisionGateShell
      current="rules"
      title={lang === "zh" ? "个人规则" : "Personal rules"}
      subtitle={lang === "zh" ? "把重复决策模式沉淀成自己的默认治理规则。" : "Turn repeated decision patterns into your default operating rules."}
      onGoHome={onGoHome}
      onNavigate={onNavigate}
      onGoCouncil={onGoCouncil}
    >
      <div style={{ display: "grid", gap: 18 }}>
        {rules.map((rule) => (
          <div key={rule.id} style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
              <div>
                <h3 style={{ margin: 0 }}>{rule.title}</h3>
                <div style={{ color: "#8E6B79", marginTop: 6 }}>{rule.source}</div>
              </div>
              <label style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700 }}>
                <input type="checkbox" checked={rule.active} onChange={() => toggleRule(rule.id)} />
                {rule.active ? (lang === "zh" ? "已启用" : "Active") : (lang === "zh" ? "已停用" : "Inactive")}
              </label>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginTop: 14 }}>
              <div>
                <div style={fieldLabel}>{lang === "zh" ? "触发条件" : "Condition"}</div>
                <div>{rule.condition}</div>
              </div>
              <div>
                <div style={fieldLabel}>{lang === "zh" ? "默认动作" : "Default action"}</div>
                <div>{rule.defaultAction}</div>
              </div>
              <div>
                <div style={fieldLabel}>{lang === "zh" ? "规则强度" : "Rule strength"}</div>
                <div>{rule.strength}</div>
              </div>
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

const fieldLabel: CSSProperties = {
  color: "#8E6B79",
  fontSize: 13,
  fontWeight: 700,
  marginBottom: 6,
};
