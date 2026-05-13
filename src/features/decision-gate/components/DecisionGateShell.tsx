import type { ReactNode } from "react";
import { useLang } from "../../../lib/LanguageContext";

type GatePage = "today" | "decision-new" | "decision-detail" | "commitments" | "reviews" | "rules";

interface DecisionGateShellProps {
  current: GatePage;
  title: string;
  subtitle: string;
  onGoHome: () => void;
  onNavigate: (page: Exclude<GatePage, "decision-detail">) => void;
  onGoCouncil: () => void;
  children: ReactNode;
}

const navItems: { key: Exclude<GatePage, "decision-detail">; zh: string; en: string }[] = [
  { key: "today", zh: "今日决策", en: "Today" },
  { key: "decision-new", zh: "新建决策", en: "New Decision" },
  { key: "commitments", zh: "承诺账本", en: "Commitments" },
  { key: "reviews", zh: "决策复盘", en: "Reviews" },
  { key: "rules", zh: "个人规则", en: "Rules" },
];

export function DecisionGateShell({
  current,
  title,
  subtitle,
  onGoHome,
  onNavigate,
  onGoCouncil,
  children,
}: DecisionGateShellProps) {
  const { lang } = useLang();

  return (
    <div style={{ minHeight: "100vh", background: "#FFF7FA", color: "#4E3340" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto", padding: "28px 20px 80px" }}>
        <div
          style={{
            background: "white",
            border: "1px solid #F0DDE4",
            borderTop: "4px solid #E7A3B7",
            borderRadius: 28,
            boxShadow: "0 18px 50px rgba(78,51,64,0.08)",
            padding: 24,
            marginBottom: 18,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 10px",
                  borderRadius: 999,
                  background: "#FFF1F5",
                  border: "1px solid #F6D2DD",
                  fontSize: 12,
                  fontWeight: 700,
                  marginBottom: 12,
                }}
              >
                {lang === "zh" ? "Decision Gate Demo" : "Decision Gate Demo"}
              </div>
              <h1 style={{ margin: 0, fontSize: 34, fontFamily: "'Lora', Georgia, serif" }}>{title}</h1>
              <p style={{ margin: "10px 0 0", color: "#8E6B79", fontSize: 15 }}>{subtitle}</p>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
              <button
                onClick={onGoHome}
                style={{
                  borderRadius: 18,
                  border: "1px solid #F0DDE4",
                  background: "#FFF7FA",
                  color: "#8E6B79",
                  fontWeight: 700,
                  padding: "12px 16px",
                  cursor: "pointer",
                }}
              >
                {lang === "zh" ? "返回主页" : "Back to Home"}
              </button>
              <button
                onClick={onGoCouncil}
                style={{
                  borderRadius: 18,
                  border: "1px solid #D9E8DF",
                  background: "#EFF7F2",
                  color: "#4A7C59",
                  fontWeight: 700,
                  padding: "12px 16px",
                  cursor: "pointer",
                }}
              >
                {lang === "zh" ? "进入完整议会入口（Demo 跳转）" : "Open Full Council Entry (Demo bridge)"}
              </button>
            </div>
          </div>
          <div
            style={{
              marginTop: 18,
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            {navItems.map((item) => {
              const active = current === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => onNavigate(item.key)}
                  style={{
                    borderRadius: 16,
                    padding: "10px 14px",
                    border: active ? "1px solid #E7A3B7" : "1px solid #F0DDE4",
                    background: active ? "#FFF1F5" : "#FFF7FA",
                    color: active ? "#4E3340" : "#8E6B79",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {lang === "zh" ? item.zh : item.en}
                </button>
              );
            })}
          </div>
        </div>

        <div
          style={{
            background: "rgba(255,255,255,0.78)",
            border: "1px dashed #E7A3B7",
            color: "#8E6B79",
            borderRadius: 18,
            padding: "12px 14px",
            marginBottom: 18,
            fontSize: 13,
          }}
        >
          {lang === "zh"
            ? "当前为前端交互 Demo：状态变化来自本地 mock / local state，不会写入后端。"
            : "This is a frontend interaction demo: state changes come from local mock state and are not persisted to the backend."}
        </div>

        {children}
      </div>
    </div>
  );
}
