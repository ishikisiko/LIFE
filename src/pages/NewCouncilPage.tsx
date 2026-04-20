import { useState } from "react";
import { ArrowLeft, ArrowRight, Plus, Trash2, Feather, AlertCircle, Wand2 } from "lucide-react";
import { submitCase } from "../lib/hooks";
import { useLang, LangToggle } from "../lib/LanguageContext";
import type { CaseFormData, CommitmentFormItem, StressLevel, RiskLevel } from "../lib/types";

const MOCK_DATA: CaseFormData = {
  title: "是否暂停学习去创业",
  description: "我目前在读研二，手头有一个 SaaS 想法，已经验证了基本需求。导师的科研课题还有 3 个月结题，同时答应了两个同学帮忙做课程项目。现在有一个加速器项目向我抛出橄榄枝，要求全职投入 8 周。我在纠结要不要接受。",
  option_a: "暂停学业，全职参加加速器，专注创业",
  option_b: "拒绝加速器，完成当前所有承诺后再做决定",
  option_c: "以兼职方式参与加速器，同步推进学业",
  deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
  stress_level: "high",
  recent_behavior: "最近两周我连续熬夜做产品原型，白天在实验室撑着，周末在咖啡馆写代码。感觉精力分散但又停不下来，开始对导师布置的任务有拖延感，上周组会没有准备充分。",
  commitments: [
    {
      target_person: "导师",
      content: "科研课题结题报告初稿",
      deadline: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      risk_level: "high",
    },
    {
      target_person: "李明",
      content: "帮忙完成课程项目数据分析部分",
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      risk_level: "medium",
    },
    {
      target_person: "加速器团队",
      content: "回复是否接受入选通知",
      deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      risk_level: "critical",
    },
  ],
  evidence_texts: [
    "加速器提供 10 万种子资金和办公空间，历史成功率 40%。已有 2 个潜在付费客户意向。导师表示理解创业意愿但不建议现在放弃学业。上周精力测试自评 4/10。",
  ],
};

interface NewCouncilPageProps {
  onBack: () => void;
  onSubmitted: (caseId: string) => void;
}

function StepIndicator({ step, totalSteps }: { step: number; totalSteps: number }) {
  return (
    <div className="flex items-center gap-1.5 mb-8">
      {Array.from({ length: totalSteps }).map((_, i) => (
        <div
          key={i}
          className="h-0.5 rounded-full transition-all duration-300"
          style={{
            background: i < step ? "#4E3340" : i === step ? "#E7A3B7" : "#F0DDE4",
            flex: i === step ? "2" : "1",
          }}
        />
      ))}
    </div>
  );
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-xs font-semibold mb-1.5 uppercase tracking-[0.1em]" style={{ color: "#8E6B79" }}>
      {children}
      {required && <span className="ml-1" style={{ color: "#E7A3B7" }}>*</span>}
    </label>
  );
}

function TextInput({
  value, onChange, placeholder,
}: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl border px-4 py-2.5 text-sm transition-all focus:outline-none placeholder:opacity-40"
      style={{ background: "white", borderColor: "#F0DDE4", color: "#4E3340" }}
      onFocus={(e) => { e.target.style.borderColor = "#E7A3B7"; }}
      onBlur={(e) => { e.target.style.borderColor = "#F0DDE4"; }}
    />
  );
}

function TextArea({
  value, onChange, placeholder, rows = 3,
}: { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full rounded-xl border px-4 py-2.5 text-sm transition-all focus:outline-none resize-none leading-relaxed placeholder:opacity-40"
      style={{ background: "white", borderColor: "#F0DDE4", color: "#4E3340" }}
      onFocus={(e) => { e.target.style.borderColor = "#E7A3B7"; }}
      onBlur={(e) => { e.target.style.borderColor = "#F0DDE4"; }}
    />
  );
}

export function NewCouncilPage({ onBack, onSubmitted }: NewCouncilPageProps) {
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mockFilled, setMockFilled] = useState(false);
  const { t } = useLang();

  const STEPS = [t.new_step0, t.new_step1, t.new_step2, t.new_step3, t.new_step4];

  const STRESS_OPTIONS: { value: StressLevel; label: string; desc: string }[] = [
    { value: "low", label: t.stress_low, desc: t.stress_lowDesc },
    { value: "medium", label: t.stress_medium, desc: t.stress_mediumDesc },
    { value: "high", label: t.stress_high, desc: t.stress_highDesc },
    { value: "extreme", label: t.stress_extreme, desc: t.stress_extremeDesc },
  ];

  const RISK_OPTIONS: { value: RiskLevel; label: string }[] = [
    { value: "low", label: t.risk_low },
    { value: "medium", label: t.risk_medium },
    { value: "high", label: t.risk_high },
    { value: "critical", label: t.risk_critical },
  ];

  const riskActiveStyle: Record<RiskLevel, React.CSSProperties> = {
    low: { color: "#4A7C59", borderColor: "#C8E6D0", background: "#EFF7F2" },
    medium: { color: "#9A6B2E", borderColor: "#F6D9AA", background: "#FFF4E6" },
    high: { color: "#C25A3A", borderColor: "#F5C4B0", background: "#FFF0EA" },
    critical: { color: "#B03A3A", borderColor: "#F5B0B0", background: "#FFF0F0" },
  };

  const [form, setForm] = useState<CaseFormData>({
    title: "",
    description: "",
    option_a: "",
    option_b: "",
    option_c: "",
    deadline: "",
    stress_level: "medium",
    recent_behavior: "",
    commitments: [],
    evidence_texts: [],
  });

  const handleMockFill = () => {
    setForm(MOCK_DATA);
    setMockFilled(true);
    setTimeout(() => setMockFilled(false), 2000);
  };

  const updateField = <K extends keyof CaseFormData>(key: K, value: CaseFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const addCommitment = () => {
    updateField("commitments", [
      ...form.commitments,
      { target_person: "", content: "", deadline: "", risk_level: "medium" },
    ]);
  };

  const updateCommitment = (index: number, patch: Partial<CommitmentFormItem>) => {
    updateField("commitments", form.commitments.map((c, i) => (i === index ? { ...c, ...patch } : c)));
  };

  const removeCommitment = (index: number) => {
    updateField("commitments", form.commitments.filter((_, i) => i !== index));
  };

  const canProceed = () => {
    if (step === 0) return form.title.trim().length > 0 && form.description.trim().length > 0;
    if (step === 1) return form.option_a.trim().length > 0 && form.option_b.trim().length > 0;
    return true;
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const id = await submitCase(form);
      onSubmitted(id);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.new_s4ErrorFallback);
      setSubmitting(false);
    }
  };

  const currentStressLabel = STRESS_OPTIONS.find((s) => s.value === form.stress_level)?.label ?? "";

  return (
    <div className="min-h-screen" style={{ background: "#FFF7FA" }}>
      <div className="max-w-xl mx-auto px-4 pb-24">
        <div className="pt-8 pb-6 flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-8 h-8 rounded-xl border flex items-center justify-center transition-all"
            style={{ borderColor: "#F0DDE4", background: "white", color: "#8E6B79" }}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex-1">
            <h1 className="text-base font-bold" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>
              {t.new_pageTitle}
            </h1>
            <p className="text-xs mt-0.5" style={{ color: "#C9A0B0" }}>{STEPS[step]}</p>
          </div>
          <LangToggle />
          <button
            onClick={handleMockFill}
            title="填入演示数据"
            className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg border transition-all duration-200"
            style={{
              borderColor: mockFilled ? "#C8E6D0" : "#F0DDE4",
              background: mockFilled ? "#EFF7F2" : "white",
              color: mockFilled ? "#4A7C59" : "#8E6B79",
            }}
          >
            <Wand2 className="w-3 h-3" />
            {mockFilled ? "已填入" : "演示填充"}
          </button>
        </div>

        <StepIndicator step={step} totalSteps={STEPS.length} />

        {step === 0 && (
          <div className="space-y-5">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold mb-1" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>{t.new_s0Title}</h2>
              <p className="text-sm" style={{ color: "#8E6B79" }}>{t.new_s0Desc}</p>
            </div>
            <div>
              <FieldLabel required>{t.new_s0TitleLabel}</FieldLabel>
              <TextInput value={form.title} onChange={(v) => updateField("title", v)} placeholder={t.new_s0TitlePlaceholder} />
            </div>
            <div>
              <FieldLabel required>{t.new_s0DescLabel}</FieldLabel>
              <TextArea value={form.description} onChange={(v) => updateField("description", v)} placeholder={t.new_s0DescPlaceholder} rows={5} />
            </div>
            <div>
              <FieldLabel>{t.new_s0DeadlineLabel}</FieldLabel>
              <input
                type="datetime-local"
                value={form.deadline}
                onChange={(e) => updateField("deadline", e.target.value)}
                className="w-full rounded-xl border px-4 py-2.5 text-sm transition-all focus:outline-none"
                style={{ background: "white", borderColor: "#F0DDE4", color: "#4E3340" }}
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-5">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold mb-1" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>{t.new_s1Title}</h2>
              <p className="text-sm" style={{ color: "#8E6B79" }}>{t.new_s1Desc}</p>
            </div>
            {[
              { key: "option_a" as const, label: t.new_s1OptionA, placeholder: t.new_s1PlaceholderA, req: true },
              { key: "option_b" as const, label: t.new_s1OptionB, placeholder: t.new_s1PlaceholderB, req: true },
              { key: "option_c" as const, label: t.new_s1OptionC, placeholder: t.new_s1PlaceholderC, req: false },
            ].map(({ key, label, placeholder, req }) => (
              <div key={key}>
                <FieldLabel required={req}>{label}</FieldLabel>
                <TextInput value={form[key]} onChange={(v) => updateField(key, v)} placeholder={placeholder} />
              </div>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold mb-1" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>{t.new_s2Title}</h2>
              <p className="text-sm" style={{ color: "#8E6B79" }}>{t.new_s2Desc}</p>
            </div>

            {form.commitments.length === 0 ? (
              <div
                className="p-8 text-center"
                style={{
                  border: "1.5px dashed #E0CDD2",
                  borderRadius: "16px 4px 16px 16px",
                  background: "#FFF7FA",
                }}
              >
                <div
                  className="w-10 h-10 flex items-center justify-center mx-auto mb-3"
                  style={{
                    background: "white",
                    borderRadius: "10px 10px 10px 4px",
                    border: "1px solid #F0DDE4",
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.6), 0 1px 4px rgba(78,51,64,0.06)",
                  }}
                >
                  <span className="text-lg">⚖️</span>
                </div>
                <p className="text-sm mb-4" style={{ color: "#8E6B79" }}>{t.new_s2Empty}</p>
                <button
                  onClick={addCommitment}
                  className="inline-flex items-center gap-2 text-sm font-semibold transition-colors"
                  style={{ color: "#E7A3B7" }}
                >
                  <Plus className="w-4 h-4" />
                  {t.new_s2AddFirst}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {form.commitments.map((c, i) => (
                  <div
                    key={i}
                    className="space-y-3"
                    style={{
                      background: "white",
                      borderRadius: "14px 4px 14px 14px",
                      border: "1px solid rgba(78,51,64,0.08)",
                      borderTop: "3px solid #F6D9AA",
                      boxShadow: "0 1px 1px rgba(78,51,64,0.04), 0 3px 10px rgba(78,51,64,0.07), inset 0 1px 0 rgba(255,255,255,0.60)",
                      padding: "14px 16px 16px",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-[0.1em]" style={{ color: "#C9A0B0" }}>{t.new_s2Counter(i)}</span>
                      <button onClick={() => removeCommitment(i)} style={{ color: "#C9A0B0" }}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <FieldLabel>{t.new_s2TargetLabel}</FieldLabel>
                        <TextInput value={c.target_person} onChange={(v) => updateCommitment(i, { target_person: v })} placeholder={t.new_s2TargetPlaceholder} />
                      </div>
                      <div>
                        <FieldLabel>{t.new_s2DeadlineLabel}</FieldLabel>
                        <input
                          type="date"
                          value={c.deadline}
                          onChange={(e) => updateCommitment(i, { deadline: e.target.value })}
                          className="w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none"
                          style={{ background: "white", borderColor: "#F0DDE4", color: "#4E3340" }}
                        />
                      </div>
                    </div>
                    <div>
                      <FieldLabel>{t.new_s2ContentLabel}</FieldLabel>
                      <TextInput value={c.content} onChange={(v) => updateCommitment(i, { content: v })} placeholder={t.new_s2ContentPlaceholder} />
                    </div>
                    <div>
                      <FieldLabel>{t.new_s2RiskLabel}</FieldLabel>
                      <div className="flex gap-2 flex-wrap">
                        {RISK_OPTIONS.map((r) => (
                          <button
                            key={r.value}
                            onClick={() => updateCommitment(i, { risk_level: r.value })}
                            className="text-xs px-2.5 py-1 rounded-full border transition-all font-medium"
                            style={c.risk_level === r.value
                              ? riskActiveStyle[r.value]
                              : { color: "#8E6B79", borderColor: "#F0DDE4", background: "white" }}
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
                <button
                  onClick={addCommitment}
                  className="w-full py-3 text-sm flex items-center justify-center gap-2 transition-all"
                  style={{
                    border: "1.5px dashed #E0CDD2",
                    borderRadius: "12px 4px 12px 12px",
                    color: "#C9A0B0",
                    background: "#FFF7FA",
                  }}
                >
                  <Plus className="w-4 h-4" />
                  {t.new_s2Add}
                </button>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold mb-1" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>{t.new_s3Title}</h2>
              <p className="text-sm" style={{ color: "#8E6B79" }}>{t.new_s3Desc}</p>
            </div>
            <div>
              <FieldLabel>{t.new_s3BehaviorLabel}</FieldLabel>
              <TextArea value={form.recent_behavior} onChange={(v) => updateField("recent_behavior", v)} placeholder={t.new_s3BehaviorPlaceholder} rows={5} />
            </div>
            <div>
              <FieldLabel>{t.new_s3StressLabel}</FieldLabel>
              <div className="grid grid-cols-2 gap-2">
                {STRESS_OPTIONS.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => updateField("stress_level", s.value)}
                    className="rounded-xl border p-3 text-left transition-all"
                    style={form.stress_level === s.value
                      ? { borderColor: "#E7A3B7", background: "#FFF7FA", color: "#4E3340" }
                      : { borderColor: "#F0DDE4", background: "white", color: "#8E6B79" }}
                  >
                    <div className="font-semibold text-sm">{s.label}</div>
                    <div className="text-xs mt-0.5 opacity-70">{s.desc}</div>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <FieldLabel>{t.new_s3EvidenceLabel}</FieldLabel>
              <TextArea value={form.evidence_texts[0] || ""} onChange={(v) => updateField("evidence_texts", v ? [v] : [])} placeholder={t.new_s3EvidencePlaceholder} rows={4} />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: "#F6C8D4", border: "1px solid #E7A3B7" }}>
                <Feather className="w-7 h-7" style={{ color: "#4E3340" }} />
              </div>
              <h2 className="text-xl font-bold mb-1" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>{t.new_s4Title}</h2>
              <p className="text-sm" style={{ color: "#8E6B79" }}>{t.new_s4Desc}</p>
            </div>

            <div
              className="p-5 space-y-4"
              style={{
                background: "white",
                borderRadius: "16px 4px 16px 16px",
                border: "1px solid rgba(78,51,64,0.08)",
                borderTop: "3px solid #E7A3B7",
                boxShadow: "0 1px 2px rgba(78,51,64,0.04), 0 4px 16px rgba(78,51,64,0.07)",
              }}
            >
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-1" style={{ color: "#C9A0B0" }}>{t.new_s4TopicLabel}</div>
                <div className="font-semibold text-sm" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>{form.title}</div>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[
                  { label: t.new_s4OptionA, value: form.option_a },
                  { label: t.new_s4OptionB, value: form.option_b },
                  { label: t.new_s4OptionC, value: form.option_c || "—" },
                ].map((opt) => (
                  <div key={opt.label} className="rounded-xl border p-2.5" style={{ borderColor: "#F0DDE4", background: "#FFF7FA" }}>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-1" style={{ color: "#C9A0B0" }}>{opt.label}</div>
                    <div className="text-xs leading-snug line-clamp-2" style={{ color: "#4E3340" }}>{opt.value}</div>
                  </div>
                ))}
              </div>
              <div className="pt-1 border-t flex items-center justify-between text-xs" style={{ borderColor: "#F8ECF0", color: "#C9A0B0" }}>
                <span>{t.new_s4CommitmentCount(form.commitments.length)}</span>
                <span>{t.new_s4StressLabel(currentStressLabel)}</span>
              </div>
            </div>

            <div
              className="p-4"
              style={{
                background: "#FFF7FA",
                borderRadius: "16px 4px 16px 16px",
                border: "1px solid rgba(78,51,64,0.07)",
                boxShadow: "0 1px 1px rgba(78,51,64,0.03), 0 3px 10px rgba(78,51,64,0.05)",
              }}
            >
              <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-3" style={{ color: "#C9A0B0" }}>{t.new_s4SeatsLabel}</div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { icon: "🔎", name: t.seat_reality, color: "#4A7C59" },
                  { icon: "⚖️", name: t.seat_commitment, color: "#9A6B2E" },
                  { icon: "🔭", name: t.seat_future, color: "#3A5A96" },
                  { icon: "✦", name: t.new_s4EnvoyAuto, color: "#8E6B79" },
                ].map((seat) => (
                  <div key={seat.name} className="flex items-center gap-2 text-xs font-medium" style={{ color: seat.color }}>
                    <span>{seat.icon}</span>
                    {seat.name}
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border p-3" style={{ borderColor: "#F5B0B0", background: "#FFF0F0" }}>
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: "#B03A3A" }} />
                <p className="text-sm" style={{ color: "#B03A3A" }}>{error}</p>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full font-bold py-3.5 rounded-2xl transition-all duration-200 flex items-center justify-center gap-2.5 text-sm disabled:opacity-50"
              style={{ background: "#4E3340", color: "#FFF7FA" }}
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 rounded-full animate-spin"
                    style={{ borderColor: "rgba(255,247,250,0.3)", borderTopColor: "#FFF7FA" }} />
                  {t.new_s4Submitting}
                </>
              ) : (
                <>
                  <Feather className="w-4 h-4" />
                  {t.new_s4Submit}
                </>
              )}
            </button>
          </div>
        )}

        <div className="fixed bottom-0 left-0 right-0 backdrop-blur border-t px-4 py-4"
          style={{ background: "rgba(255,247,250,0.95)", borderColor: "#F0DDE4" }}>
          <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
            <button
              onClick={() => (step === 0 ? onBack() : setStep(step - 1))}
              className="flex items-center gap-1.5 text-sm px-3 py-2 transition-colors"
              style={{ color: "#8E6B79" }}
            >
              <ArrowLeft className="w-4 h-4" />
              {step === 0 ? t.nav_back : t.nav_prev}
            </button>

            {step < STEPS.length - 1 && (
              <button
                onClick={() => setStep(step + 1)}
                disabled={!canProceed()}
                className="flex items-center gap-1.5 font-semibold px-5 py-2 rounded-xl transition-all text-sm disabled:opacity-40"
                style={{ background: "#4E3340", color: "#FFF7FA" }}
              >
                {t.nav_next}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
