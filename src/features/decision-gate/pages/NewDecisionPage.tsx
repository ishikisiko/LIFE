import type { CSSProperties } from "react";
import { useEffect, useMemo, useState } from "react";
import { DecisionGateShell } from "../components/DecisionGateShell";
import { useDecisionGate } from "../state";
import { useLang } from "../../../lib/LanguageContext";
import type { CommitmentCardDemo, DecisionDraft, DecisionType, RecommendedMode } from "../types";

interface NewDecisionPageProps {
  presetType?: DecisionType;
  onNavigate: (page: "today" | "decision-new" | "commitments" | "reviews" | "rules") => void;
  onGoHome: () => void;
  onGoCouncil: () => void;
  onOpenDecision: (decisionId: string) => void;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "grid", gap: 8 }}>
      <span style={{ fontSize: 12, color: "#8E6B79", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>
        {label}
      </span>
      {children}
    </label>
  );
}

function toModeLabel(mode: RecommendedMode, lang: "zh" | "en") {
  const labels: Record<RecommendedMode, { zh: string; en: string }> = {
    quick_verdict: { zh: "Quick Verdict", en: "Quick Verdict" },
    mini_brief: { zh: "Mini Brief", en: "Mini Brief" },
    full_council: { zh: "Full Council", en: "Full Council" },
  };

  return lang === "zh" ? labels[mode].zh : labels[mode].en;
}

function toLoadLabel(load: "low" | "medium" | "high", lang: "zh" | "en") {
  const labels = {
    low: { zh: "偏低", en: "Low" },
    medium: { zh: "中等", en: "Medium" },
    high: { zh: "偏高", en: "High" },
  };

  return lang === "zh" ? labels[load].zh : labels[load].en;
}

function formatDateTime(value: string, lang: "zh" | "en") {
  try {
    return new Intl.DateTimeFormat(lang === "zh" ? "zh-CN" : "en-US", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function toLocalDateTimeInput(value: string) {
  try {
    const date = new Date(value);
    const offset = date.getTimezoneOffset();
    const local = new Date(date.getTime() - offset * 60 * 1000);
    return local.toISOString().slice(0, 16);
  } catch {
    return "";
  }
}

function fromLocalDateTimeInput(value: string) {
  const next = new Date(value);
  return Number.isNaN(next.getTime()) ? new Date().toISOString() : next.toISOString();
}

function getTypeLabel(type: DecisionType, lang: "zh" | "en") {
  const labels: Record<DecisionType, { zh: string; en: string }> = {
    should_i_say_yes: { zh: "我要不要答应？", en: "Should I Say Yes?" },
    what_first: { zh: "我现在先做什么？", en: "What First?" },
    cut_or_continue: { zh: "这件事要不要砍？", en: "Cut or Continue?" },
    reply_or_delay: { zh: "我该怎么回复？", en: "Reply or Delay?" },
    opportunity_gate: { zh: "这个机会值不值得？", en: "Opportunity Gate" },
  };

  return lang === "zh" ? labels[type].zh : labels[type].en;
}

function buildImpactList(draft: DecisionDraft | null, linkedCommitments: CommitmentCardDemo[], lang: "zh" | "en") {
  if (!draft) return [];

  const impacts: string[] = [];
  const hasPaper = linkedCommitments.some((item) => item.content.includes("论文") || item.content.toLowerCase().includes("paper"));
  const hasPitch = linkedCommitments.some((item) => item.content.toLowerCase().includes("pitch"));
  const hasMeeting = linkedCommitments.some((item) => item.content.includes("组会") || item.content.toLowerCase().includes("meeting"));

  if (hasPaper) impacts.push(lang === "zh" ? "挤压论文时间" : "Squeeze paper time");
  if (hasPitch) impacts.push(lang === "zh" ? "提高 pitch 延期风险" : "Increase pitch delay risk");
  if (draft.type === "should_i_say_yes" || draft.type === "opportunity_gate") {
    impacts.push(lang === "zh" ? "新增一个对外承诺窗口" : "Add a new outward-facing commitment window");
  }
  if (hasMeeting) impacts.push(lang === "zh" ? "压缩本周缓冲与准备空间" : "Reduce your weekly buffer and prep space");

  return impacts.slice(0, 3);
}

const panelStyle: CSSProperties = {
  background: "white",
  border: "1px solid #EEDDE4",
  borderRadius: 20,
  padding: 20,
  boxShadow: "0 14px 32px rgba(78,51,64,0.06)",
};

const solidButton: CSSProperties = {
  borderRadius: 14,
  border: "1px solid #4E3340",
  background: "#4E3340",
  color: "white",
  fontWeight: 700,
  padding: "13px 18px",
  cursor: "pointer",
};

const softButton: CSSProperties = {
  borderRadius: 14,
  border: "1px solid #E8D5DD",
  background: "#FFF7FA",
  color: "#4E3340",
  fontWeight: 700,
  padding: "12px 16px",
  cursor: "pointer",
};

const inputStyle: CSSProperties = {
  width: "100%",
  borderRadius: 14,
  border: "1px solid #E8D5DD",
  background: "#FFFCFD",
  padding: "12px 14px",
  fontSize: 14,
  color: "#4E3340",
};

const metricCardStyle: CSSProperties = {
  borderRadius: 18,
  border: "1px solid #F0DDE4",
  background: "#FFF9FB",
  padding: 14,
};

export function NewDecisionPage({ presetType, onNavigate, onGoHome, onGoCouncil, onOpenDecision }: NewDecisionPageProps) {
  const {
    templates,
    decisions,
    commitments,
    createDraft,
    createDecision,
    addCommitmentFromDecision,
    scheduleReview,
    markDecisionUpgraded,
  } = useDecisionGate();
  const { lang } = useLang();

  const [selectedType, setSelectedType] = useState<DecisionType>(presetType || "should_i_say_yes");
  const [rawInput, setRawInput] = useState("");
  const [draft, setDraft] = useState<DecisionDraft | null>(null);
  const [generatedDecisionId, setGeneratedDecisionId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isCompact, setIsCompact] = useState(() => (typeof window !== "undefined" ? window.innerWidth < 1040 : false));

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const onResize = () => setIsCompact(window.innerWidth < 1040);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    setGeneratedDecisionId(null);
    setCopied(false);
  }, [draft, selectedType]);

  const currentTemplate = useMemo(
    () => templates.find((item) => item.type === selectedType) || templates[0],
    [selectedType, templates]
  );

  const currentDecision = useMemo(
    () => decisions.find((item) => item.id === generatedDecisionId) || null,
    [decisions, generatedDecisionId]
  );

  const linkedCommitments = useMemo(() => {
    if (!draft) return commitments.slice(0, 3);
    return commitments.filter((item) => draft.affectedCommitmentIds.includes(item.id));
  }, [commitments, draft]);

  const commitmentImpactList = useMemo(
    () => buildImpactList(draft, linkedCommitments, lang),
    [draft, lang, linkedCommitments]
  );

  const statusSnapshot = useMemo(() => {
    const hardCommitments = commitments.slice(0, 3);
    return {
      timeLeft: currentDecision?.realitySnapshot.availableTimeTodayHours ?? 3.5,
      deepWorkBalance:
        currentDecision && currentDecision.type === "should_i_say_yes"
          ? Math.max(1, currentDecision.realitySnapshot.availableTimeTodayHours - 1)
          : 2.5,
      commitmentLoad: currentDecision?.realitySnapshot.commitmentLoad ?? "high",
      hardCommitmentCount: hardCommitments.length,
      hardCommitments,
      delayedItems:
        currentDecision?.realitySnapshot.delayedItems.length
          ? currentDecision.realitySnapshot.delayedItems
          : [lang === "zh" ? "Pitch demo ×2" : "Pitch demo delayed ×2"],
    };
  }, [commitments, currentDecision, lang]);

  async function copyReply(reply: string) {
    try {
      await navigator.clipboard.writeText(reply);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <DecisionGateShell
      current="decision-new"
      title={lang === "zh" ? "处理一个小决策" : "Handle one small decision"}
      subtitle={
        lang === "zh"
          ? "先说一句你现在卡住的事，系统会抽取关键信息，生成判决卡，并判断是否需要升级完整议会。"
          : "Say the stuck decision in one sentence. The system will extract the key facts, generate a verdict card, and decide whether this should be escalated to the full council."
      }
      onGoHome={onGoHome}
      onNavigate={onNavigate}
      onGoCouncil={onGoCouncil}
    >
      <div style={{ display: "grid", gap: 18, gridTemplateColumns: isCompact ? "1fr" : "repeat(12, minmax(0, 1fr))", alignItems: "start" }}>
        <div style={{ display: "grid", gap: 18, gridColumn: isCompact ? "span 1" : "span 7" }}>
          <section style={panelStyle}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#A97E8C" }}>
                  {lang === "zh" ? "页面标题区" : "Title zone"}
                </div>
                <h2 style={{ margin: "10px 0 8px", fontSize: 28, fontFamily: "'Lora', Georgia, serif" }}>
                  {lang === "zh" ? "先简单说一句" : "Start with one sentence"}
                </h2>
                <p style={{ margin: 0, color: "#7C5B67", lineHeight: 1.7, maxWidth: 620 }}>
                  {lang === "zh"
                    ? "当前最重要的不是把问题讲完整，而是先把系统拉进你的现实。系统会先帮你识别请求、时间成本、冲突事项，再给出一个足够可执行的主判决。"
                    : "The goal is not to fully narrate the problem yet; it is to bring the system into your reality quickly. It will first identify the ask, time cost, and conflicts, then return an actionable primary verdict."}
                </p>
              </div>
              <div style={{ ...metricCardStyle, minWidth: 220 }}>
                <div style={{ fontSize: 12, color: "#8E6B79", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 800 }}>
                  {lang === "zh" ? "当前要处理的决策" : "Decision in focus"}
                </div>
                <div style={{ marginTop: 8, fontWeight: 700, fontSize: 16 }}>
                  {lang === "zh" ? getTypeLabel(selectedType, "zh") : getTypeLabel(selectedType, "en")}
                </div>
              </div>
            </div>
          </section>

          <section style={panelStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#A97E8C" }}>
                  {lang === "zh" ? "决策类型区" : "Decision type"}
                </div>
                <h3 style={{ margin: "8px 0 0", fontSize: 22 }}>{lang === "zh" ? "选择决策类型" : "Choose a decision type"}</h3>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
              {templates.map((template) => {
                const active = template.type === selectedType;
                return (
                  <button
                    key={template.type}
                    onClick={() => {
                      setSelectedType(template.type);
                      setDraft(null);
                    }}
                    style={{
                      textAlign: "left",
                      borderRadius: 18,
                      border: active ? "1px solid #C98DA1" : "1px solid #F0DDE4",
                      background: active ? "linear-gradient(180deg, #FFF0F5 0%, #FFF9FB 100%)" : "#FFF9FB",
                      padding: 16,
                      cursor: "pointer",
                      boxShadow: active ? "0 10px 20px rgba(201,141,161,0.14)" : "none",
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: 16 }}>{lang === "zh" ? template.labelZh : template.labelEn}</div>
                    <div style={{ marginTop: 8, fontSize: 13, color: "#8E6B79", lineHeight: 1.6 }}>
                      {lang === "zh" ? template.shortPromptZh : template.shortPromptEn}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section style={panelStyle}>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#A97E8C" }}>
              {lang === "zh" ? "输入区" : "Input"}
            </div>
            <h3 style={{ margin: "8px 0 12px", fontSize: 22 }}>{lang === "zh" ? "先简单说一句" : "Say it simply first"}</h3>
            <textarea
              value={rawInput}
              onChange={(event) => {
                setRawInput(event.target.value);
                setDraft(null);
              }}
              placeholder={lang === "zh" ? currentTemplate.placeholderZh : currentTemplate.placeholderEn}
              rows={5}
              style={{ ...inputStyle, resize: "vertical", lineHeight: 1.7 }}
            />
            <div style={{ marginTop: 14, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              <button
                onClick={() => setDraft(createDraft(selectedType, rawInput))}
                disabled={!rawInput.trim()}
                style={{
                  ...solidButton,
                  opacity: rawInput.trim() ? 1 : 0.45,
                  cursor: rawInput.trim() ? "pointer" : "not-allowed",
                }}
              >
                {lang === "zh" ? "抽取关键信息" : "Extract key information"}
              </button>
              <span style={{ color: "#8E6B79", fontSize: 13 }}>
                {lang === "zh"
                  ? "保留纯前端 demo：当前抽取与判决都来自本地 mock / state。"
                  : "Still frontend-only: extraction and verdict generation come from local mock state."}
              </span>
            </div>
          </section>

          {draft && (
            <>
              <section style={panelStyle}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 16 }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#A97E8C" }}>
                      {lang === "zh" ? "抽取字段区" : "Extraction"}
                    </div>
                    <h3 style={{ margin: "8px 0 0", fontSize: 22 }}>{lang === "zh" ? "系统已识别到" : "The system identified"}</h3>
                  </div>
                  <div style={{ ...metricCardStyle, minWidth: 220 }}>
                    <div style={{ fontSize: 12, color: "#8E6B79", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 800 }}>
                      {lang === "zh" ? "决策类型" : "Decision type"}
                    </div>
                    <div style={{ marginTop: 8, fontWeight: 700 }}>{getTypeLabel(draft.type, lang)}</div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                  <Field label={lang === "zh" ? "请求方" : "Requester"}>
                    <input value={draft.requester} onChange={(event) => setDraft({ ...draft, requester: event.target.value })} style={inputStyle} />
                  </Field>
                  <Field label={lang === "zh" ? "请求内容" : "Request content"}>
                    <input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} style={inputStyle} />
                  </Field>
                  <Field label={lang === "zh" ? "时间成本" : "Time cost"}>
                    <input
                      type="number"
                      min={1}
                      max={24}
                      value={draft.estimatedTimeCostHours}
                      onChange={(event) => setDraft({ ...draft, estimatedTimeCostHours: Math.max(1, Number(event.target.value) || 1) })}
                      style={inputStyle}
                    />
                  </Field>
                  <Field label={lang === "zh" ? "最晚决定时间" : "Latest decision time"}>
                    <input
                      type="datetime-local"
                      value={toLocalDateTimeInput(draft.deadline)}
                      onChange={(event) => setDraft({ ...draft, deadline: fromLocalDateTimeInput(event.target.value) })}
                      style={inputStyle}
                    />
                  </Field>
                </div>

                <div style={{ marginTop: 18 }}>
                  <div style={{ fontSize: 12, color: "#8E6B79", fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 10 }}>
                    {lang === "zh" ? "冲突事项" : "Conflicting commitments"}
                  </div>
                  <div style={{ display: "grid", gap: 10 }}>
                    {commitments.slice(0, 3).map((item) => {
                      const checked = draft.affectedCommitmentIds.includes(item.id);
                      return (
                        <label key={item.id} style={{ ...metricCardStyle, display: "flex", alignItems: "flex-start", gap: 12 }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(event) =>
                              setDraft({
                                ...draft,
                                affectedCommitmentIds: event.target.checked
                                  ? [...draft.affectedCommitmentIds, item.id]
                                  : draft.affectedCommitmentIds.filter((id) => id !== item.id),
                              })
                            }
                            style={{ marginTop: 4 }}
                          />
                          <div>
                            <div style={{ fontWeight: 700 }}>{item.content}</div>
                            <div style={{ marginTop: 4, color: "#8E6B79", fontSize: 13 }}>
                              {lang === "zh" ? "对象：" : "Owner: "}
                              {item.person}
                              {" · "}
                              {lang === "zh" ? "预计投入：" : "Estimated effort: "}
                              {item.estimatedTimeCostHours}h
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div style={{ marginTop: 18, color: "#8E6B79", fontSize: 14 }}>
                  <div style={{ fontWeight: 700, marginBottom: 8 }}>{lang === "zh" ? "系统下一步会继续确认：" : "The system will still check:"}</div>
                  <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.8 }}>
                    {(lang === "zh" ? currentTemplate.supplementQuestionsZh : currentTemplate.supplementQuestionsEn).map((question) => (
                      <li key={question}>{question}</li>
                    ))}
                  </ul>
                </div>
              </section>

              <section style={panelStyle}>
                <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#A97E8C" }}>
                  {lang === "zh" ? "主按钮区" : "Primary action"}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginTop: 8 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: 22 }}>{lang === "zh" ? "生成判决卡" : "Generate verdict card"}</h3>
                    <p style={{ margin: "8px 0 0", color: "#8E6B79", lineHeight: 1.7, maxWidth: 620 }}>
                      {lang === "zh"
                        ? "系统会生成主判决、边界建议、回复草稿和下一步动作。"
                        : "The system will generate the primary verdict, boundary guidance, reply draft, and next action."}
                    </p>
                  </div>
                  <button onClick={() => setGeneratedDecisionId(createDecision(draft))} style={solidButton}>
                    {lang === "zh" ? "生成判决卡" : "Generate verdict card"}
                  </button>
                </div>
              </section>
            </>
          )}

          {currentDecision && (
            <section style={{ ...panelStyle, borderColor: "#DFC0CB", boxShadow: "0 20px 42px rgba(78,51,64,0.08)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#A97E8C" }}>
                    {lang === "zh" ? "结果区" : "Result"}
                  </div>
                  <h3 style={{ margin: "8px 0 0", fontSize: 22 }}>{lang === "zh" ? "系统主判决" : "System verdict"}</h3>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <div style={{ ...metricCardStyle, padding: "10px 14px" }}>{lang === "zh" ? "重力：" : "Gravity: "}{currentDecision.gravityScore}/10</div>
                  <div style={{ ...metricCardStyle, padding: "10px 14px" }}>{lang === "zh" ? "建议模式：" : "Recommended mode: "}{toModeLabel(currentDecision.recommendedMode, lang)}</div>
                </div>
              </div>

              <div style={{ marginTop: 18, padding: "18px 20px", borderRadius: 18, background: "linear-gradient(180deg, #FFF2F6 0%, #FFF9FB 100%)", border: "1px solid #EED6DF" }}>
                <div style={{ fontSize: 34, lineHeight: 1.1, fontWeight: 800, letterSpacing: "-0.02em" }}>{currentDecision.verdict}</div>
                <div style={{ marginTop: 8, color: "#7C5B67", lineHeight: 1.7 }}>{currentDecision.nextStep}</div>
              </div>

              <div style={{ marginTop: 18, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                <div style={metricCardStyle}>
                  <div style={{ fontWeight: 800, marginBottom: 10 }}>{lang === "zh" ? "理由" : "Reasons"}</div>
                  <ul style={{ margin: 0, paddingLeft: 18, color: "#7C5B67", lineHeight: 1.8 }}>
                    {currentDecision.reasons.map((reason) => <li key={reason}>{reason}</li>)}
                  </ul>
                </div>
                <div style={metricCardStyle}>
                  <div style={{ fontWeight: 800, marginBottom: 10 }}>{lang === "zh" ? "可以" : "Allowed"}</div>
                  <ul style={{ margin: 0, paddingLeft: 18, color: "#7C5B67", lineHeight: 1.8 }}>
                    {currentDecision.allowedActions.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
                <div style={metricCardStyle}>
                  <div style={{ fontWeight: 800, marginBottom: 10 }}>{lang === "zh" ? "不要" : "Avoid"}</div>
                  <ul style={{ margin: 0, paddingLeft: 18, color: "#7C5B67", lineHeight: 1.8 }}>
                    {currentDecision.forbiddenActions.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              </div>

              <div style={{ marginTop: 18, display: "grid", gap: 12 }}>
                <div style={{ fontWeight: 800 }}>{lang === "zh" ? "建议回复" : "Suggested reply"}</div>
                <div style={{ ...metricCardStyle, whiteSpace: "pre-wrap", lineHeight: 1.8 }}>{currentDecision.replyMessage}</div>
              </div>

              <div style={{ marginTop: 18, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                <button onClick={() => addCommitmentFromDecision(currentDecision.id)} style={solidButton}>
                  {lang === "zh" ? "创建承诺" : "Create commitment"}
                </button>
                <button onClick={() => copyReply(currentDecision.replyMessage)} style={softButton}>
                  {lang === "zh" ? "复制回复" : "Copy reply"}
                </button>
                <button onClick={() => scheduleReview(currentDecision.id)} style={softButton}>
                  {lang === "zh" ? "设复盘" : "Schedule review"}
                </button>
                <button
                  onClick={() => {
                    markDecisionUpgraded(currentDecision.id);
                    onGoCouncil();
                  }}
                  style={softButton}
                >
                  {lang === "zh" ? "升级完整议会" : "Upgrade to full council"}
                </button>
                <button onClick={() => onOpenDecision(currentDecision.id)} style={softButton}>
                  {lang === "zh" ? "打开完整判决卡" : "Open full verdict card"}
                </button>
                {copied && <span style={{ color: "#4A7C59", fontWeight: 700 }}>{lang === "zh" ? "已复制到剪贴板" : "Copied"}</span>}
              </div>
            </section>
          )}
        </div>

        <aside style={{ display: "grid", gap: 18, gridColumn: isCompact ? "span 1" : "span 5" }}>
          <section style={panelStyle}>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#A97E8C" }}>
              {lang === "zh" ? "右侧状态" : "Right rail status"}
            </div>
            <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
              <div style={metricCardStyle}>
                <div style={{ fontSize: 12, color: "#8E6B79", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 800 }}>
                  {lang === "zh" ? "今日剩余时间" : "Time left today"}
                </div>
                <div style={{ marginTop: 6, fontSize: 28, fontWeight: 800 }}>{statusSnapshot.timeLeft.toFixed(1)}h</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
                <div style={metricCardStyle}>
                  <div style={{ fontSize: 12, color: "#8E6B79", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 800 }}>
                    {lang === "zh" ? "当前承诺负荷" : "Commitment load"}
                  </div>
                  <div style={{ marginTop: 6, fontSize: 20, fontWeight: 800 }}>{toLoadLabel(statusSnapshot.commitmentLoad, lang)}</div>
                </div>
                <div style={metricCardStyle}>
                  <div style={{ fontSize: 12, color: "#8E6B79", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 800 }}>
                    {lang === "zh" ? "本周硬承诺" : "Hard commitments"}
                  </div>
                  <div style={{ marginTop: 6, fontSize: 20, fontWeight: 800 }}>{statusSnapshot.hardCommitmentCount}</div>
                </div>
              </div>
            </div>
          </section>

          <section style={panelStyle}>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#A97E8C" }}>
              {lang === "zh" ? "预判区" : "Forecast"}
            </div>
            <h3 style={{ margin: "8px 0 14px", fontSize: 22 }}>{lang === "zh" ? "现实快照" : "Reality snapshot"}</h3>
            <div style={{ display: "grid", gap: 12 }}>
              <div style={metricCardStyle}>
                <div style={{ fontWeight: 800, marginBottom: 8 }}>{lang === "zh" ? "本周硬承诺" : "Hard commitments this week"}</div>
                <ul style={{ margin: 0, paddingLeft: 18, color: "#7C5B67", lineHeight: 1.8 }}>
                  {statusSnapshot.hardCommitments.map((item) => <li key={item.id}>{item.content}</li>)}
                </ul>
              </div>
              <div style={metricCardStyle}>
                <div style={{ fontWeight: 800, marginBottom: 8 }}>{lang === "zh" ? "已延期事项" : "Delayed items"}</div>
                <ul style={{ margin: 0, paddingLeft: 18, color: "#7C5B67", lineHeight: 1.8 }}>
                  {statusSnapshot.delayedItems.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <div style={metricCardStyle}>
                <div style={{ fontWeight: 800, marginBottom: 8 }}>{lang === "zh" ? "今日深度工作余额" : "Deep work left today"}</div>
                <div style={{ color: "#7C5B67", lineHeight: 1.7, fontWeight: 700 }}>{statusSnapshot.deepWorkBalance.toFixed(1)}h</div>
              </div>
              {draft && (
                <div style={metricCardStyle}>
                  <div style={{ fontWeight: 800, marginBottom: 8 }}>{lang === "zh" ? "最晚决定时间" : "Latest decision time"}</div>
                  <div style={{ color: "#7C5B67", lineHeight: 1.7 }}>{formatDateTime(draft.deadline, lang)}</div>
                </div>
              )}
            </div>
          </section>

          <section style={panelStyle}>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#A97E8C" }}>
              {lang === "zh" ? "承诺影响" : "Commitment impact"}
            </div>
            <h3 style={{ margin: "8px 0 14px", fontSize: 22 }}>{lang === "zh" ? "如果答应这件事，可能会：" : "If you say yes, it may:"}</h3>
            <div style={{ display: "grid", gap: 10 }}>
              {(commitmentImpactList.length ? commitmentImpactList : [lang === "zh" ? "系统会在抽取后生成承诺影响预判。" : "The system will generate commitment impact once extraction is ready."]).map((item) => (
                <div key={item} style={metricCardStyle}>{item}</div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </DecisionGateShell>
  );
}
