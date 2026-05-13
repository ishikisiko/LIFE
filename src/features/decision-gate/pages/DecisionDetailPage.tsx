import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import { DecisionGateShell } from "../components/DecisionGateShell";
import { useDecisionGate } from "../state";
import { useLang } from "../../../lib/LanguageContext";

interface DecisionDetailPageProps {
  decisionId: string;
  onNavigate: (page: "today" | "decision-new" | "commitments" | "reviews" | "rules") => void;
  onGoHome: () => void;
  onGoCouncil: () => void;
  onUpgradeToCouncil: () => void;
}

export function DecisionDetailPage({
  decisionId,
  onNavigate,
  onGoHome,
  onGoCouncil,
  onUpgradeToCouncil,
}: DecisionDetailPageProps) {
  const {
    decisions,
    commitments,
    addCommitmentFromDecision,
    scheduleReview,
    markDecisionRejected,
    markDecisionUpgraded,
  } = useDecisionGate();
  const { lang } = useLang();
  const [copied, setCopied] = useState(false);

  const decision = useMemo(() => decisions.find((item) => item.id === decisionId), [decisionId, decisions]);

  if (!decision) {
    return (
      <DecisionGateShell
        current="today"
        title={lang === "zh" ? "未找到决策卡" : "Decision card not found"}
        subtitle={lang === "zh" ? "这张 demo 卡片不存在或已被清空。" : "This demo card no longer exists."}
        onGoHome={onGoHome}
        onNavigate={onNavigate}
        onGoCouncil={onGoCouncil}
      >
        <button
          onClick={() => onNavigate("today")}
          style={{ borderRadius: 16, padding: "12px 16px", border: "1px solid #F0DDE4", background: "white" }}
        >
          {lang === "zh" ? "返回 Today" : "Back to Today"}
        </button>
      </DecisionGateShell>
    );
  }

  const currentDecision = decision;
  const linkedCommitments = commitments.filter((item) => currentDecision.affectedCommitmentIds.includes(item.id));

  async function copyReply() {
    try {
      await navigator.clipboard.writeText(currentDecision.replyMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <DecisionGateShell
      current="decision-detail"
      title={currentDecision.title}
      subtitle={lang === "zh" ? "从信息 → 重力评分 → 判决 → 行动按钮的完整 demo 流。" : "A complete demo flow from input → gravity score → verdict → action buttons."}
      onGoHome={onGoHome}
      onNavigate={onNavigate}
      onGoCouncil={onGoCouncil}
    >
      <div style={{ display: "grid", gap: 18 }}>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.6fr) minmax(280px, 1fr)", gap: 18 }}>
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 14, alignItems: "center" }}>
              <div>
                <div style={{ fontSize: 14, color: "#8E6B79" }}>{lang === "zh" ? "Decision Card" : "Decision Card"}</div>
                <h2 style={{ margin: "6px 0 0", fontFamily: "'Lora', Georgia, serif" }}>{currentDecision.title}</h2>
              </div>
              <div style={badge(currentDecision.gravityScore)}>{currentDecision.gravityScore}/10</div>
            </div>
            <div style={{ marginTop: 14, display: "grid", gap: 8, color: "#8E6B79" }}>
              <div>{lang === "zh" ? "类型：" : "Type: "} {currentDecision.type}</div>
              <div>{lang === "zh" ? "请求方：" : "Requester: "} {currentDecision.requester}</div>
              <div>{lang === "zh" ? "状态：" : "Status: "} {currentDecision.status}</div>
              <div>{lang === "zh" ? "推荐模式：" : "Recommended mode: "} {currentDecision.recommendedMode}</div>
            </div>
          </div>

          <div style={cardStyle}>
            <h3 style={{ marginTop: 0 }}>{lang === "zh" ? "Reality Snapshot" : "Reality snapshot"}</h3>
            <div style={{ display: "grid", gap: 8, color: "#8E6B79", fontSize: 14 }}>
              <div>{lang === "zh" ? "今日可用时间：" : "Available today: "} {currentDecision.realitySnapshot.availableTimeTodayHours}h</div>
              <div>{lang === "zh" ? "承诺负荷：" : "Commitment load: "} {currentDecision.realitySnapshot.commitmentLoad}</div>
              <div>{lang === "zh" ? "重复模式：" : "Observed pattern: "} {currentDecision.realitySnapshot.observedPattern}</div>
              <div>{lang === "zh" ? "叙事偏差：" : "Behavior gap: "} {currentDecision.realitySnapshot.behaviorGap}</div>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.3fr) minmax(320px, 1fr)", gap: 18 }}>
          <div style={cardStyle}>
            <h3 style={{ marginTop: 0 }}>{lang === "zh" ? "Decision Gravity Score" : "Decision Gravity Score"}</h3>
            <div style={{ display: "grid", gap: 10 }}>
              {[
                [lang === "zh" ? "可逆性" : "Reversibility", currentDecision.reversibilityScore],
                [lang === "zh" ? "承诺影响" : "Commitment impact", currentDecision.commitmentImpactScore],
                [lang === "zh" ? "时间成本" : "Time cost", currentDecision.timeCostScore],
                [lang === "zh" ? "机会成本" : "Opportunity cost", currentDecision.opportunityCostScore],
                [lang === "zh" ? "关系成本" : "Relationship cost", currentDecision.relationshipCostScore],
                [lang === "zh" ? "模式风险" : "Pattern risk", currentDecision.patternRiskScore],
                [lang === "zh" ? "截止压力" : "Deadline pressure", currentDecision.deadlinePressureScore],
              ].map(([label, score]) => (
                <div key={String(label)} style={{ display: "grid", gridTemplateColumns: "140px 1fr 44px", gap: 12, alignItems: "center" }}>
                  <span style={{ color: "#8E6B79", fontSize: 14 }}>{label}</span>
                  <div style={{ background: "#F8ECF0", height: 10, borderRadius: 999, overflow: "hidden" }}>
                    <div style={{ width: `${Number(score) * 10}%`, background: "#E7A3B7", height: "100%" }} />
                  </div>
                  <span style={{ fontWeight: 700 }}>{score}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={cardStyle}>
            <h3 style={{ marginTop: 0 }}>{lang === "zh" ? "Commitment Impact" : "Commitment impact"}</h3>
            <div style={{ display: "grid", gap: 10 }}>
              {linkedCommitments.map((item) => (
                <div key={item.id} style={{ borderRadius: 16, background: "#FFF7FA", border: "1px solid #F0DDE4", padding: 12 }}>
                  <div style={{ fontWeight: 700 }}>{item.content}</div>
                  <div style={{ marginTop: 6, color: "#8E6B79", fontSize: 13 }}>
                    {lang === "zh" ? "风险：" : "Risk: "} {item.breachCost} · {lang === "zh" ? "状态：" : "Status: "} {item.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={{ marginTop: 0 }}>{lang === "zh" ? "AI 判决区（Demo 模板）" : "AI verdict area (demo template)"}</h3>
          <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 14 }}>{currentDecision.verdict}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
            <div>
              <strong>{lang === "zh" ? "核心理由" : "Reasons"}</strong>
              <ul style={{ color: "#8E6B79", lineHeight: 1.8 }}>
                {currentDecision.reasons.map((reason) => <li key={reason}>{reason}</li>)}
              </ul>
            </div>
            <div>
              <strong>{lang === "zh" ? "允许动作" : "Allowed"}</strong>
              <ul style={{ color: "#8E6B79", lineHeight: 1.8 }}>
                {currentDecision.allowedActions.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div>
              <strong>{lang === "zh" ? "禁止动作" : "Forbidden"}</strong>
              <ul style={{ color: "#8E6B79", lineHeight: 1.8 }}>
                {currentDecision.forbiddenActions.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.3fr) minmax(320px, 1fr)", gap: 18 }}>
          <div style={cardStyle}>
            <h3 style={{ marginTop: 0 }}>{lang === "zh" ? "Reply Composer" : "Reply composer"}</h3>
            <div
              style={{
                whiteSpace: "pre-wrap",
                padding: 16,
                borderRadius: 18,
                background: "#FFF7FA",
                border: "1px solid #F0DDE4",
                lineHeight: 1.8,
              }}
            >
              {currentDecision.replyMessage}
            </div>
            <div style={{ marginTop: 12, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <button onClick={copyReply} style={primaryButton}>
                {lang === "zh" ? "复制回复" : "Copy reply"}
              </button>
              {copied && <span style={{ color: "#4A7C59", fontWeight: 700 }}>{lang === "zh" ? "已复制到剪贴板" : "Copied"}</span>}
            </div>
          </div>

          <div style={cardStyle}>
            <h3 style={{ marginTop: 0 }}>{lang === "zh" ? "Action Buttons" : "Action buttons"}</h3>
            <div style={{ display: "grid", gap: 10 }}>
              <button onClick={() => addCommitmentFromDecision(currentDecision.id)} style={primaryButton}>
                {lang === "zh" ? "创建有限承诺" : "Create limited commitment"}
              </button>
              <button onClick={() => scheduleReview(currentDecision.id)} style={secondaryButton}>
                {lang === "zh" ? "设置 3 天后复查" : "Set a 3-day review"}
              </button>
              <button
                onClick={() => {
                  markDecisionUpgraded(currentDecision.id);
                  onUpgradeToCouncil();
                }}
                style={secondaryButton}
              >
                {lang === "zh" ? "升级完整议会（Demo 跳转）" : "Upgrade to full council (demo bridge)"}
              </button>
              <button onClick={() => markDecisionRejected(currentDecision.id)} style={secondaryButton}>
                {lang === "zh" ? "标记为已拒绝" : "Mark as rejected"}
              </button>
            </div>
            <div style={{ marginTop: 14, color: "#8E6B79", fontSize: 13 }}>
              {lang === "zh"
                ? "这些按钮只更新前端 demo state，不会真实写入后端。"
                : "These actions update frontend demo state only and do not persist to the backend."}
            </div>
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

const primaryButton: CSSProperties = {
  borderRadius: 16,
  border: "none",
  background: "#4E3340",
  color: "white",
  fontWeight: 700,
  padding: "12px 16px",
  cursor: "pointer",
};

const secondaryButton: CSSProperties = {
  borderRadius: 16,
  border: "1px solid #F0DDE4",
  background: "#FFF7FA",
  color: "#4E3340",
  fontWeight: 700,
  padding: "12px 16px",
  cursor: "pointer",
};

function badge(score: number): CSSProperties {
  return {
    padding: "8px 12px",
    borderRadius: 999,
    background: score >= 8 ? "#FFF0F0" : score >= 4 ? "#FFF4E6" : "#EFF7F2",
    color: score >= 8 ? "#B03A3A" : score >= 4 ? "#9A6B2E" : "#4A7C59",
    fontWeight: 700,
  };
}
