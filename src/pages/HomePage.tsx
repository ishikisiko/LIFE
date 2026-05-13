import { useState, useRef, useEffect } from "react";
import { ChevronRight, Clock, Upload, BookmarkPlus, MessageSquare, Inbox, History, ArrowRight, CheckCircle2, Feather, Archive, Image, File as FileEdit } from "lucide-react";
import { useCasesWithMemos } from "../lib/hooks";
import type { CaseWithMemo } from "../lib/hooks";
import { useLang, LangToggle } from "../lib/LanguageContext";
import { useLayout, LayoutToggle } from "../lib/LayoutContext";
import type { CaseType, CommitmentFormItem } from "../lib/types";
import { FloatingSeatBadges } from "../components/FloatingSeatBadges";

interface HomePageProps {
  onNewCouncil: () => void;
  onOpenDecisionGate: () => void;
  onViewCase: (id: string) => void;
}

function formatDate(iso: string, lang: string) {
  return new Date(iso).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US", {
    month: "short", day: "numeric",
  });
}

const SEAT_DATA = (t: ReturnType<typeof useLang>["t"], lang: string) => [
  {
    label: t.seat_reality,
    desc: t.seat_realityDesc,
    badge: lang === "zh" ? "事实席位" : "Facts",
    bg: "#EFF7F2",
    border: "#C8E6D0",
    badgeColor: "#4A7C59",
    badgeBg: "#D9E8DF",
    glowColor: "rgba(74,124,89,0.12)",
  },
  {
    label: t.seat_commitment,
    desc: t.seat_commitmentDesc,
    badge: lang === "zh" ? "承诺席位" : "Commitments",
    bg: "#FFF4E6",
    border: "#F6D9AA",
    badgeColor: "#9A6B2E",
    badgeBg: "#FAECD2",
    glowColor: "rgba(154,107,46,0.12)",
  },
  {
    label: t.seat_future,
    desc: t.seat_futureDesc,
    badge: lang === "zh" ? "未来席位" : "Future",
    bg: "#EFF3FB",
    border: "#C5D4EF",
    badgeColor: "#3A5A96",
    badgeBg: "#D6E0F5",
    glowColor: "rgba(58,90,150,0.12)",
  },
];

type QuickDraftPanelType = "evidence" | "commitment" | null;

const EMPTY_COMMITMENT_DRAFT: CommitmentFormItem = {
  target_person: "",
  content: "",
  deadline: "",
  risk_level: "medium",
};

function useQuickIntakeDrafts() {
  const [activePanel, setActivePanel] = useState<QuickDraftPanelType>(null);
  const [evidenceInput, setEvidenceInput] = useState("");
  const [evidenceDrafts, setEvidenceDrafts] = useState<string[]>([]);
  const [commitmentInput, setCommitmentInput] = useState<CommitmentFormItem>(EMPTY_COMMITMENT_DRAFT);
  const [commitmentDrafts, setCommitmentDrafts] = useState<CommitmentFormItem[]>([]);

  const togglePanel = (panel: Exclude<QuickDraftPanelType, null>) => {
    setActivePanel((current) => (current === panel ? null : panel));
  };

  const saveEvidenceDraft = () => {
    const trimmed = evidenceInput.trim();
    if (!trimmed) return;
    setEvidenceDrafts((prev) => [trimmed, ...prev]);
    setEvidenceInput("");
  };

  const updateCommitmentField = <K extends keyof CommitmentFormItem>(key: K, value: CommitmentFormItem[K]) => {
    setCommitmentInput((prev) => ({ ...prev, [key]: value }));
  };

  const saveCommitmentDraft = () => {
    if (!commitmentInput.target_person.trim() && !commitmentInput.content.trim()) return;
    setCommitmentDrafts((prev) => [{ ...commitmentInput }, ...prev]);
    setCommitmentInput(EMPTY_COMMITMENT_DRAFT);
  };

  return {
    activePanel,
    evidenceInput,
    evidenceDrafts,
    commitmentInput,
    commitmentDrafts,
    setEvidenceInput,
    togglePanel,
    setActivePanel,
    updateCommitmentField,
    saveEvidenceDraft,
    saveCommitmentDraft,
  };
}

function QuickIntakeDraftPanel({
  lang,
  activePanel,
  evidenceInput,
  evidenceDrafts,
  commitmentInput,
  commitmentDrafts,
  setEvidenceInput,
  setActivePanel,
  updateCommitmentField,
  saveEvidenceDraft,
  saveCommitmentDraft,
}: ReturnType<typeof useQuickIntakeDrafts> & { lang: string }) {
  if (!activePanel) return null;

  const isZh = lang === "zh";

  return (
    <div
      className="mt-3 rounded-2xl border"
      style={{
        background: "rgba(255,252,249,0.96)",
        borderColor: activePanel === "evidence" ? "#E8D0D8" : "#F0D8A8",
        boxShadow: "0 8px 24px rgba(78,51,64,0.08), inset 0 1px 0 rgba(255,255,255,0.65)",
        padding: "14px 14px 12px",
      }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-[0.16em]" style={{ color: "#C9A0B0" }}>
            {activePanel === "evidence"
              ? (isZh ? "证据草稿" : "Evidence draft")
              : (isZh ? "承诺草稿" : "Commitment draft")}
          </p>
          <p className="text-xs mt-1" style={{ color: "#8E6B79" }}>
            {isZh ? "临时前端草稿，仅用于交互演示，当前不会写入后端。" : "Temporary frontend-only draft for interaction preview. Nothing is saved to the backend yet."}
          </p>
        </div>
        <button
          onClick={() => setActivePanel(null)}
          className="text-[11px] font-medium px-2 py-1 rounded-lg transition-colors"
          style={{ color: "#8E6B79", background: "#FFF7FA", border: "1px solid #F0DDE4" }}
        >
          {isZh ? "关闭" : "Close"}
        </button>
      </div>

      {activePanel === "evidence" ? (
        <div className="space-y-3">
          <textarea
            value={evidenceInput}
            onChange={(e) => setEvidenceInput(e.target.value)}
            rows={4}
            placeholder={isZh ? "例如：导师今天确认可以延期一周；候选客户愿意试用两周……" : "Example: My advisor confirmed a one-week extension; a customer agreed to a two-week trial..."}
            className="w-full rounded-xl border px-3 py-2.5 text-sm resize-none focus:outline-none"
            style={{ background: "white", borderColor: "#F0DDE4", color: "#4E3340" }}
          />
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-[11px]" style={{ color: "#C9A0B0" }}>
              {isZh ? `已暂存 ${evidenceDrafts.length} 条证据草稿` : `${evidenceDrafts.length} evidence draft${evidenceDrafts.length === 1 ? "" : "s"} saved locally`}
            </span>
            <button
              onClick={saveEvidenceDraft}
              className="rounded-xl px-3 py-2 text-xs font-semibold transition-all"
              style={{ background: "#4E3340", color: "#FFF7FA", border: "none" }}
            >
              {isZh ? "暂存证据草稿" : "Save evidence draft"}
            </button>
          </div>
          {evidenceDrafts.length > 0 && (
            <div className="space-y-2">
              {evidenceDrafts.slice(0, 2).map((item, index) => (
                <div
                  key={`${item.slice(0, 12)}-${index}`}
                  className="rounded-xl border px-3 py-2 text-xs leading-relaxed"
                  style={{ background: "#FFF7FA", borderColor: "#F0DDE4", color: "#8E6B79" }}
                >
                  {item}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={commitmentInput.target_person}
              onChange={(e) => updateCommitmentField("target_person", e.target.value)}
              placeholder={isZh ? "承诺对象 / 对谁" : "Commitment to"}
              className="w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none"
              style={{ background: "white", borderColor: "#F0DDE4", color: "#4E3340" }}
            />
            <input
              type="date"
              value={commitmentInput.deadline}
              onChange={(e) => updateCommitmentField("deadline", e.target.value)}
              className="w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none"
              style={{ background: "white", borderColor: "#F0DDE4", color: "#4E3340" }}
            />
          </div>
          <textarea
            value={commitmentInput.content}
            onChange={(e) => updateCommitmentField("content", e.target.value)}
            rows={3}
            placeholder={isZh ? "例如：周五前给导师交初稿；下周一前完成同学的数据分析部分……" : "Example: Deliver the first draft to my advisor by Friday; finish a teammate's analysis by Monday..."}
            className="w-full rounded-xl border px-3 py-2.5 text-sm resize-none focus:outline-none"
            style={{ background: "white", borderColor: "#F0DDE4", color: "#4E3340" }}
          />
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="text-[11px]" style={{ color: "#C9A0B0" }}>
              {isZh ? `已暂存 ${commitmentDrafts.length} 条承诺草稿` : `${commitmentDrafts.length} commitment draft${commitmentDrafts.length === 1 ? "" : "s"} saved locally`}
            </span>
            <button
              onClick={saveCommitmentDraft}
              className="rounded-xl px-3 py-2 text-xs font-semibold transition-all"
              style={{ background: "#9A6B2E", color: "#FFF8EE", border: "none" }}
            >
              {isZh ? "暂存承诺草稿" : "Save commitment draft"}
            </button>
          </div>
          {commitmentDrafts.length > 0 && (
            <div className="space-y-2">
              {commitmentDrafts.slice(0, 2).map((item, index) => (
                <div
                  key={`${item.target_person}-${item.deadline}-${index}`}
                  className="rounded-xl border px-3 py-2 text-xs"
                  style={{ background: "#FFF8EE", borderColor: "#F6D9AA", color: "#8E6B79" }}
                >
                  <div className="font-semibold" style={{ color: "#9A6B2E" }}>
                    {item.target_person || (isZh ? "未填写对象" : "Untitled commitment")}
                  </div>
                  <div className="mt-1 leading-relaxed">{item.content || (isZh ? "未填写内容" : "No content yet")}</div>
                  {item.deadline && (
                    <div className="mt-1" style={{ color: "#C9A878" }}>
                      {isZh ? `截止：${item.deadline}` : `Due: ${item.deadline}`}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function RichCaseCard({ c, onClick, t, lang }: {
  c: CaseWithMemo;
  onClick: () => void;
  t: ReturnType<typeof useLang>["t"];
  lang: string;
}) {
  const caseTypeLabel: Record<CaseType, string> = {
    pitch: t.caseType_pitch,
    career: t.caseType_career,
    study: t.caseType_study,
    relationship: t.caseType_relationship,
    general: t.caseType_general,
  };

  const recommendation = c.memo?.recommendation;
  const firstAction = c.memo?.action_orders?.[0];

  const statusLabel =
    c.status === "deliberating" ? t.home_caseStatusOngoing :
    c.status === "completed" ? t.home_caseStatusDone :
    c.status === "submitted" ? t.home_caseStatusOngoing :
    t.home_caseStatusReview;

  const statusStyle =
    c.status === "deliberating" || c.status === "submitted"
      ? { bg: "#FFF4E6", text: "#9A6B2E", border: "#F6D9AA" }
      : c.status === "completed"
      ? { bg: "#EFF7F2", text: "#4A7C59", border: "#C8E6D0" }
      : { bg: "#FFF7FA", text: "#8E6B79", border: "#F0DDE4" };

  const archiveNum = `#${String((c.title?.charCodeAt(0) ?? 0) % 9000 + 1000)}`;

  return (
    <button
      onClick={onClick}
      className="w-full text-left transition-all duration-200 p-5 group relative overflow-hidden"
      style={{
        background: "white",
        borderRadius: "16px 4px 16px 16px",
        border: "1px solid rgba(78,51,64,0.08)",
        borderTop: "3px solid #E7CEDD",
        boxShadow: "0 1px 2px rgba(78,51,64,0.04), 0 4px 16px rgba(78,51,64,0.06), 0 12px 32px rgba(78,51,64,0.04), 0 28px 48px rgba(78,51,64,0.022)",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 2px 4px rgba(78,51,64,0.06), 0 8px 24px rgba(78,51,64,0.10), 0 16px 40px rgba(78,51,64,0.06), 0 32px 52px rgba(78,51,64,0.025)";
        (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 1px 2px rgba(78,51,64,0.04), 0 4px 16px rgba(78,51,64,0.06), 0 12px 32px rgba(78,51,64,0.04), 0 28px 48px rgba(78,51,64,0.022)";
        (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
      }}
    >
      <span className="session-tag absolute bottom-3 right-4">{archiveNum}</span>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold"
            style={{
              background: statusStyle.bg,
              color: statusStyle.text,
              border: `1px solid ${statusStyle.border}`,
              borderRadius: "9999px",
              padding: "2px 8px",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.5)",
            }}
          >
            {statusLabel}
          </span>
          <span
            className="text-[11px]"
            style={{
              background: "#FFF7FA",
              color: "#C9A0B0",
              padding: "2px 8px",
              borderRadius: "9999px",
              border: "1px solid #F0DDE4",
            }}
          >
            {caseTypeLabel[c.case_type] || t.caseType_general}
          </span>
        </div>
        <ChevronRight className="w-4 h-4 transition-colors flex-shrink-0 mt-0.5"
          style={{ color: "#E7CEDD" }} />
      </div>

      <h3 className="font-semibold text-sm leading-snug mb-3 line-clamp-2"
        style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>{c.title}</h3>

      {recommendation && (
        <div className="mb-2 flex items-start gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="text-xs mr-1.5" style={{ color: "#C9A0B0" }}>{t.home_caseRecommendLabel}</span>
            <span className="text-xs font-medium text-emerald-600">
              {recommendation.chosen_label || recommendation.core_reason}
            </span>
          </div>
        </div>
      )}

      {firstAction && (
        <div className="flex items-start gap-2">
          <ArrowRight className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="text-xs mr-1.5" style={{ color: "#C9A0B0" }}>{t.home_caseNextLabel}</span>
            <span className="text-xs line-clamp-1" style={{ color: "#4E3340" }}>{firstAction.action}</span>
          </div>
        </div>
      )}

      <div className="perf-line flex items-center gap-1 mt-3 pt-2.5 text-xs" style={{ color: "#C9A0B0" }}>
        <Clock className="w-3 h-3" />
        {formatDate(c.created_at, lang)}
      </div>
    </button>
  );
}

function IntakeModule({ t, onNewCouncil }: {
  t: ReturnType<typeof useLang>["t"];
  onNewCouncil: () => void;
}) {
  const mockItems = [
    { label: t.home_pendingItem1, sub: t.home_pendingItem1Sub, icon: MessageSquare, color: "#4A7C59", dotColor: "bg-emerald-400" },
    { label: t.home_pendingItem1b, sub: t.home_pendingItem1bSub, icon: MessageSquare, color: "#4A7C59", dotColor: "bg-emerald-300" },
    { label: t.home_pendingItem1c, sub: t.home_pendingItem1cSub, icon: MessageSquare, color: "#4A7C59", dotColor: "bg-emerald-300" },
    { label: t.home_pendingItem2, sub: t.home_pendingItem2Sub, icon: BookmarkPlus, color: "#9A6B2E", dotColor: "bg-amber-400 animate-pulse" },
    { label: t.home_pendingItem2b, sub: t.home_pendingItem2bSub, icon: BookmarkPlus, color: "#9A6B2E", dotColor: "bg-amber-300" },
    { label: t.home_pendingItem2c, sub: t.home_pendingItem2cSub, icon: BookmarkPlus, color: "#9A6B2E", dotColor: "bg-amber-200" },
    { label: t.home_pendingItem3, sub: t.home_pendingItem3Sub, icon: Archive, color: "#3A5A96", dotColor: "bg-sky-400" },
    { label: t.home_pendingItem3b, sub: t.home_pendingItem3bSub, icon: Archive, color: "#3A5A96", dotColor: "bg-sky-300" },
    { label: t.home_pendingItem3c, sub: t.home_pendingItem3cSub, icon: Archive, color: "#3A5A96", dotColor: "bg-sky-300" },
  ];

  return (
    <div
      className="relative overflow-hidden"
      style={{
        background: "white",
        borderRadius: "16px 4px 16px 16px",
        border: "1px solid rgba(78,51,64,0.08)",
        borderTop: "3px solid #E7A3B7",
        boxShadow: "0 1px 2px rgba(78,51,64,0.04), 0 4px 16px rgba(78,51,64,0.07), 0 12px 32px rgba(78,51,64,0.04)",
      }}
    >
      {/* Paper fiber on intake card */}
      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: [
          "repeating-linear-gradient(0deg, transparent, transparent 26px, rgba(78,51,64,0.013) 26px, rgba(78,51,64,0.013) 27px)",
          "repeating-linear-gradient(52deg, transparent, transparent 16px, rgba(78,51,64,0.004) 16px, rgba(78,51,64,0.004) 17px)",
        ].join(", "),
        pointerEvents: "none",
        zIndex: 0,
      }} />
      {/* Folded corner — bottom-left */}
      <div style={{
        position: "absolute", bottom: 0, left: 0,
        width: "16px", height: "16px",
        background: "linear-gradient(225deg, transparent 50%, rgba(78,51,64,0.06) 50%)",
        pointerEvents: "none",
        zIndex: 1,
      }} />
      <div className="relative z-10 flex items-center justify-between px-5 pt-4 pb-3 border-b" style={{ borderColor: "#F8ECF0" }}>
        <div>
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#E7A3B7", boxShadow: "0 0 0 2px rgba(231,163,183,0.25)" }} />
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em]" style={{ color: "#C9A0B0" }}>{t.home_intakeLabel}</p>
          </div>
          <p className="text-sm font-semibold" style={{ color: "#4E3340" }}>{t.home_intakeTitle}</p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-full border"
          style={{ background: "#FFF7FA", color: "#8E6B79", borderColor: "#F0DDE4" }}>
          {t.home_intakeCount}
        </span>
      </div>
      <div className="relative z-10 divide-y" style={{ borderColor: "#F8ECF0" }}>
        {mockItems.map((item, i) => (
          <div key={i} className="flex items-start gap-3 px-5 py-3.5">
            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 mt-2 ${item.dotColor}`} />
            <item.icon className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: item.color }} />
            <div className="min-w-0">
              <span className="text-sm font-medium block leading-snug" style={{ color: "#4E3340" }}>{item.label}</span>
              <span className="text-[11px] mt-0.5 block" style={{ color: "#C9A0B0" }}>{item.sub}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="relative z-10 px-5 py-4" style={{ background: "#FFF7FA" }}>
        <button
          onClick={onNewCouncil}
          className="w-full flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all duration-200 hover:opacity-90 active:scale-[0.98]"
          style={{ background: "#4E3340", color: "#FFF7FA" }}
        >
          <Feather className="w-4 h-4" />
          {t.home_pendingLaunch}
        </button>
      </div>
    </div>
  );
}

function ArchiveTab({ cases, loading, t, lang, onViewCase }: {
  cases: CaseWithMemo[];
  loading: boolean;
  t: ReturnType<typeof useLang>["t"];
  lang: string;
  onViewCase: (id: string) => void;
}) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((i) => (
          <div key={i} className="h-28 rounded-2xl animate-pulse" style={{ background: "#F8ECF0" }} />
        ))}
      </div>
    );
  }

  if (cases.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed relative overflow-hidden" style={{ borderColor: "#F0DDE4", background: "linear-gradient(160deg, #FFFCFA 0%, #FFF7F9 100%)" }}>
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 22px, rgba(78,51,64,0.010) 22px, rgba(78,51,64,0.010) 23px), repeating-linear-gradient(52deg, transparent, transparent 15px, rgba(78,51,64,0.004) 15px, rgba(78,51,64,0.004) 16px)",
          pointerEvents: "none",
        }} />
        <div className="relative px-6 pt-8 pb-6 text-center">
          {/* Three inline illustrations */}
          <div className="flex items-end justify-center gap-6 mb-5">
            {/* Quill */}
            <svg width="52" height="62" viewBox="0 0 72 80" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="8" y="18" width="48" height="58" rx="5" fill="#FFFBF5" stroke="#E7C9A0" strokeWidth="1.2"/>
              <line x1="16" y1="32" x2="48" y2="32" stroke="#EDD8BE" strokeWidth="1" strokeLinecap="round"/>
              <line x1="16" y1="40" x2="44" y2="40" stroke="#EDD8BE" strokeWidth="1" strokeLinecap="round"/>
              <line x1="16" y1="48" x2="40" y2="48" stroke="#EDD8BE" strokeWidth="1" strokeLinecap="round"/>
              <rect x="8" y="18" width="48" height="10" rx="5" fill="#F5E8D0" stroke="#E7C9A0" strokeWidth="1.2"/>
              <path d="M58 4 C48 10 38 22 34 66" stroke="#C9A0B0" strokeWidth="1.4" strokeLinecap="round" fill="none"/>
              <path d="M58 4 C64 8 62 18 52 24 C56 14 60 10 58 4Z" fill="#E7C8D5" stroke="#C9A0B0" strokeWidth="0.8"/>
              <circle cx="34" cy="67" r="1.5" fill="#C9A0B0" opacity="0.6"/>
            </svg>
            {/* Folder — center, slightly taller */}
            <svg width="60" height="70" viewBox="0 0 72 80" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="6" y="22" width="60" height="46" rx="5" fill="#F5F0FA" stroke="#C5D4EF" strokeWidth="1.2"/>
              <path d="M6 22 L6 14 C6 11.8 7.8 10 10 10 L28 10 C30 10 32 11.2 33 13 L36 18 L67 18 C67 18 66 22 66 22 Z" fill="#E0E8F8" stroke="#C5D4EF" strokeWidth="1.2"/>
              <rect x="12" y="30" width="48" height="6" rx="2" fill="white" stroke="#D8E2F5" strokeWidth="0.8" opacity="0.9"/>
              <rect x="12" y="40" width="42" height="6" rx="2" fill="white" stroke="#D8E2F5" strokeWidth="0.8" opacity="0.7"/>
              <rect x="12" y="50" width="36" height="6" rx="2" fill="white" stroke="#D8E2F5" strokeWidth="0.8" opacity="0.5"/>
              <circle cx="52" cy="56" r="8" fill="#EFF3FB" stroke="#3A5A96" strokeWidth="0.8" opacity="0.5"/>
              <text x="52" y="59" textAnchor="middle" fontSize="6" fontFamily="monospace" fill="#3A5A96" opacity="0.5">LC</text>
            </svg>
            {/* Council table */}
            <svg width="52" height="62" viewBox="0 0 72 80" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="36" cy="52" rx="28" ry="10" fill="#FFF4E6" stroke="#F6D9AA" strokeWidth="1.2"/>
              <ellipse cx="36" cy="50" rx="28" ry="10" fill="#FFF8EE" stroke="#F6D9AA" strokeWidth="1.2"/>
              <circle cx="36" cy="26" r="6" fill="#FAECD2" stroke="#F6D9AA" strokeWidth="1"/>
              <circle cx="15" cy="38" r="5" fill="#FAECD2" stroke="#F6D9AA" strokeWidth="1" opacity="0.8"/>
              <circle cx="57" cy="38" r="5" fill="#FAECD2" stroke="#F6D9AA" strokeWidth="1" opacity="0.8"/>
              <circle cx="36" cy="24" r="3" fill="#E8C88A"/>
              <circle cx="15" cy="36" r="2.5" fill="#E8C88A" opacity="0.8"/>
              <circle cx="57" cy="36" r="2.5" fill="#E8C88A" opacity="0.8"/>
              <rect x="32" y="47" width="8" height="3" rx="1.5" fill="#9A6B2E" opacity="0.4"/>
            </svg>
          </div>
          <p className="text-sm font-semibold mb-1" style={{ color: "#8E6B79" }}>{t.home_empty}</p>
          <p className="text-xs leading-relaxed" style={{ color: "#C9A0B0" }}>{t.home_emptyDesc}</p>
          <div style={{ marginTop: "14px", borderTop: "1px dashed rgba(78,51,64,0.08)", paddingTop: "10px" }}>
            <span className="text-[9px] font-mono tracking-[0.15em] uppercase" style={{ color: "#DCC9D0" }}>
              {lang === "zh" ? "议事台 · 第一届" : "LIFE COUNCIL · SESSION I"}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {cases.map((c) => (
        <RichCaseCard key={c.id} c={c} onClick={() => onViewCase(c.id)} t={t} lang={lang} />
      ))}
    </div>
  );
}

function PortraitLayout({ onNewCouncil, onOpenDecisionGate, onViewCase }: HomePageProps) {
  const { cases, loading } = useCasesWithMemos();
  const { t, lang } = useLang();
  const [activeTab, setActiveTab] = useState<"intake" | "archive">("intake");
  const [quickText, setQuickText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const quickDrafts = useQuickIntakeDrafts();

  const placeholders = [t.home_quickPlaceholder1, t.home_quickPlaceholder2];
  const [placeholderIdx] = useState(() => Math.floor(Math.random() * placeholders.length));

  const seats = SEAT_DATA(t, lang);
  const seatOffsets = [0, 10, -6];

  return (
    <div className="min-h-screen relative" style={{ background: "#FFF7FA" }}>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(ellipse 90% 55% at 50% 20%, rgba(255,252,249,0.7) 0%, transparent 70%)",
          zIndex: 0,
        }}
      />
      <div className="max-w-3xl mx-auto px-4 pb-24 relative" style={{ zIndex: 1 }}>
        <header className="pt-10 pb-2">
          <div className="flex items-center justify-between mb-8">
            <div className="inline-flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "#F6C8D4" }}>
                <Feather className="w-4 h-4" style={{ color: "#4E3340" }} />
              </div>
              <span className="text-base font-bold tracking-tight" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>
                {t.appName}
              </span>
              <span className="text-xs hidden sm:block" style={{ color: "#C9A0B0" }}>{t.appNameSub}</span>
              <span className="session-tag hidden sm:block">SESSION · 001</span>
            </div>
            <div className="flex items-center gap-2">
              <LayoutToggle />
              <LangToggle />
            </div>
          </div>
        </header>

        <div className="mt-2 mb-6">
          <div
            style={{
              background: "white",
              borderRadius: "18px 5px 18px 18px",
              border: "1px solid rgba(78,51,64,0.09)",
              borderTop: "3px solid #E2C8D2",
              boxShadow: "0 2px 4px rgba(78,51,64,0.04), 0 8px 28px rgba(78,51,64,0.08), 0 20px 48px rgba(78,51,64,0.05)",
              overflow: "hidden",
            }}
          >
            <div style={{ display: "flex", flexDirection: "row", alignItems: "stretch", minHeight: 0 }}>
              <div className="flex-1 p-6 sm:p-7" style={{ minWidth: 0 }}>
                <p className="text-[9px] font-mono tracking-[0.22em] uppercase mb-3" style={{ color: "#C9A0B0" }}>
                  {t.home_slogan1}
                </p>
                <h1
                  className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight mb-3"
                  style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}
                >
                  {t.home_heroTitle}
                </h1>
                <p className="text-xs leading-relaxed mb-5" style={{ color: "#8E6B79", maxWidth: "340px" }}>
                  {lang === "zh"
                    ? "输入一个关键决策，议会即将就位。"
                    : "State your decision. The council is assembling."}
                </p>

                <div
                  className="relative overflow-hidden transition-all duration-200 focus-within:shadow-md mb-3"
                  style={{
                    background: "#FEFAF6",
                    backgroundImage: [
                      "repeating-linear-gradient(0deg, transparent, transparent 22px, rgba(78,51,64,0.028) 22px, rgba(78,51,64,0.028) 23px)",
                      "repeating-linear-gradient(90deg, transparent, transparent 22px, rgba(78,51,64,0.014) 22px, rgba(78,51,64,0.014) 23px)",
                      "repeating-linear-gradient(47deg, transparent, transparent 9px, rgba(78,51,64,0.006) 9px, rgba(78,51,64,0.006) 10px)",
                      "repeating-linear-gradient(-47deg, transparent, transparent 11px, rgba(78,51,64,0.005) 11px, rgba(78,51,64,0.005) 12px)",
                    ].join(", "),
                    clipPath: "polygon(0 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%)",
                    borderRadius: "12px 10px 12px 12px",
                    border: "1px solid #E2CDD2",
                    boxShadow: "0 2px 12px rgba(78,51,64,0.06), inset 0 1px 0 rgba(255,255,255,0.7), inset 0 2px 3px rgba(78,51,64,0.04)",
                  }}
                >
                  <div className="px-4 pt-3 pb-0.5">
                    <span className="text-[8px] font-mono tracking-[0.22em] uppercase" style={{ color: "#C9A0B0" }}>
                      {lang === "zh" ? "议题描述" : "TOPIC"}
                    </span>
                  </div>
                  <textarea
                    ref={textareaRef}
                    value={quickText}
                    onChange={(e) => setQuickText(e.target.value)}
                    placeholder={placeholders[placeholderIdx]}
                    rows={3}
                    className="w-full bg-transparent px-4 pt-1 pb-4 text-sm resize-none focus:outline-none leading-relaxed placeholder:opacity-30"
                    style={{ color: "#4E3340" }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: 0,
                      right: 0,
                      width: "14px",
                      height: "14px",
                      background: "linear-gradient(135deg, #E2CDD2 50%, #D4BFC6 50%)",
                      clipPath: "polygon(100% 0, 100% 100%, 0 100%)",
                    }}
                  />
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Primary: stamp */}
                  <button
                    onClick={onNewCouncil}
                    className="flex items-center gap-2 font-semibold transition-all duration-200 active:scale-[0.97]"
                    style={{
                      background: "#5A3948",
                      color: "#FFF9FA",
                      padding: "0 28px",
                      height: "52px",
                      borderRadius: "20px",
                      fontSize: "14px",
                      border: "none",
                      boxShadow: "0 1px 3px rgba(42,18,26,0.18), 0 3px 8px rgba(42,18,26,0.10)",
                      cursor: "pointer",
                      letterSpacing: "0.01em",
                    }}
                  >
                    <Feather className="w-3.5 h-3.5" />
                    {lang === "zh" ? "提交议题" : "Submit"}
                  </button>

                  {/* Secondary: paper-edge note */}
                  <button
                    onClick={() => quickDrafts.togglePanel("evidence")}
                    className="flex items-center gap-1.5 transition-all duration-150 hover:opacity-80"
                    style={{
                      background: "rgba(255,249,250,0.72)",
                      color: "#9E7A88",
                      border: "1px solid #DCCAD0",
                      borderRadius: "12px",
                      padding: "0 14px",
                      height: "43px",
                      fontSize: "11.5px",
                      fontWeight: 500,
                      cursor: "pointer",
                      boxShadow: "0 1px 4px rgba(78,51,64,0.05)",
                    }}
                  >
                    <Upload className="w-3 h-3" style={{ strokeWidth: 1.5 }} />
                    {lang === "zh" ? "补充证据" : "Evidence"}
                  </button>

                  {/* Tertiary: inline text label */}
                  <button
                    onClick={() => quickDrafts.togglePanel("commitment")}
                    className="flex items-center gap-1 transition-all duration-150 rounded-md"
                    style={{
                      background: "transparent",
                      color: "#B08A5A",
                      border: "none",
                      padding: "4px 8px",
                      fontSize: "11px",
                      fontWeight: 500,
                      cursor: "pointer",
                      letterSpacing: "0.02em",
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,244,220,0.55)";
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                    }}
                  >
                    <BookmarkPlus className="w-3 h-3" style={{ strokeWidth: 1.5 }} />
                    {lang === "zh" ? "登记承诺" : "Commit"}
                  </button>
                </div>

                <QuickIntakeDraftPanel lang={lang} {...quickDrafts} />

                <p className="text-[10px] mt-2" style={{ color: "#C9A0B0" }}>{t.home_ctaHint}</p>
              </div>

              <div
                style={{
                  width: "40%",
                  flexShrink: 0,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  padding: "28px 20px",
                  borderLeft: "1px dashed rgba(78,51,64,0.10)",
                  background: "linear-gradient(160deg, rgba(255,247,250,0.6) 0%, rgba(254,250,246,0.8) 100%)",
                  position: "relative",
                }}
              >
                <p className="text-[8px] font-mono tracking-[0.22em] uppercase mb-5" style={{ color: "#C9A0B0" }}>
                  {lang === "zh" ? "本次将召集的席位" : "SEATS ASSEMBLING"}
                </p>
                <div className="relative" style={{ paddingBottom: "8px" }}>
                  {seats.map((seat, i) => (
                    <div
                      key={seat.label}
                      className="transition-all duration-200"
                      style={{
                        background: seat.bg,
                        borderRadius: "12px 12px 10px 10px",
                        border: `1px solid ${seat.border}`,
                        borderTop: `2px solid ${seat.badgeColor}55`,
                        boxShadow: `0 2px 8px ${seat.glowColor}, 0 6px 16px rgba(78,51,64,0.04), inset 0 1px 0 rgba(255,255,255,0.6)`,
                        padding: "10px 12px",
                        marginBottom: i < seats.length - 1 ? "8px" : "0",
                        transform: `translateY(${seatOffsets[i]}px)`,
                        cursor: "default",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLDivElement).style.transform = `translateY(${seatOffsets[i] - 2}px)`;
                        (e.currentTarget as HTMLDivElement).style.boxShadow = `0 6px 20px ${seat.glowColor}, 0 10px 28px rgba(78,51,64,0.07), inset 0 1px 0 rgba(255,255,255,0.6)`;
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLDivElement).style.transform = `translateY(${seatOffsets[i]}px)`;
                        (e.currentTarget as HTMLDivElement).style.boxShadow = `0 2px 8px ${seat.glowColor}, 0 6px 16px rgba(78,51,64,0.04), inset 0 1px 0 rgba(255,255,255,0.6)`;
                      }}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="text-[8px] font-bold tracking-[0.08em] px-1.5 py-0.5"
                          style={{
                            background: seat.badgeBg,
                            color: seat.badgeColor,
                            borderRadius: "9999px",
                            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.4)",
                          }}
                        >
                          {seat.badge}
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold leading-tight mb-0.5" style={{ color: "#4E3340" }}>
                        {seat.label}
                      </div>
                      <div className="text-[10px] leading-relaxed" style={{ color: "#8E6B79" }}>
                        {seat.desc}
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={onOpenDecisionGate}
                  className="w-full mt-4 transition-all duration-200 hover:opacity-92 active:scale-[0.98]"
                  style={{
                    borderRadius: "18px",
                    border: "1px solid #E7A3B7",
                    background: "#FFF7FA",
                    padding: "18px 16px 16px",
                    cursor: "pointer",
                    boxShadow: "0 8px 20px rgba(78,51,64,0.08), inset 0 1px 0 rgba(255,255,255,0.75)",
                  }}
                >
                  <img
                    src="/assets/door-icon-wikimedia.svg"
                    alt={lang === "zh" ? "Decision Gate 多方向路标图标" : "Decision Gate multi-direction signpost icon"}
                    style={{
                      width: "92px",
                      height: "92px",
                      objectFit: "contain",
                      margin: "0 auto 10px",
                      display: "block",
                      opacity: 0.92,
                    }}
                  />
                  <div
                    style={{
                      textAlign: "center",
                      color: "#4E3340",
                      fontWeight: 800,
                      fontSize: "18px",
                      letterSpacing: "0.02em",
                    }}
                  >
                    Decision Gate
                  </div>
                </button>
                <div className="absolute bottom-4 right-3" style={{ opacity: 0.7 }}>
                  <FloatingSeatBadges lang={lang} visible={true} />
                </div>
              </div>
            </div>

          </div>
        </div>

        <div
          className="mb-2 relative overflow-hidden"
          style={{
            background: "white",
            backgroundImage: [
              "repeating-linear-gradient(0deg, transparent, transparent 24px, rgba(78,51,64,0.011) 24px, rgba(78,51,64,0.011) 25px)",
              "repeating-linear-gradient(50deg, transparent, transparent 18px, rgba(78,51,64,0.004) 18px, rgba(78,51,64,0.004) 19px)",
            ].join(", "),
            borderRadius: "14px 14px 12px 12px",
            border: "1px solid rgba(78,51,64,0.07)",
            borderTop: "3px solid #B8DFC4",
            borderBottom: "1px dashed rgba(78,51,64,0.07)",
            boxShadow: "0 1px 2px rgba(78,51,64,0.03), 0 4px 12px rgba(78,51,64,0.05), inset 0 1px 0 rgba(255,255,255,0.8)",
          }}
        >
          {/* Folded corner — bottom-right */}
          <div style={{
            position: "absolute", bottom: 0, right: 0,
            width: "14px", height: "14px",
            background: "linear-gradient(135deg, transparent 50%, rgba(78,51,64,0.06) 50%)",
            pointerEvents: "none",
          }} />
          <div className="flex items-center justify-between px-5 py-3.5" style={{ borderBottom: "1px solid rgba(78,51,64,0.05)" }}>
            <span className="text-[10px] font-semibold uppercase tracking-[0.15em]" style={{ color: "#C9A0B0" }}>
              {lang === "zh" ? "外部信箱" : "External Inbox"}
            </span>
            <span className="flex items-center gap-1.5 text-xs font-medium">
              <span
                className="flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5"
                style={{
                  color: "#4A7C59",
                  background: "#E6F4EC",
                  border: "1px solid #B8DFC4",
                  borderRadius: "9999px",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.5)",
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#4A7C59" }} />
                {lang === "zh" ? "微信 已连接" : "WeChat Active"}
              </span>
            </span>
          </div>
          <div className="px-5 py-3.5">
            <p className="text-xs" style={{ color: "#8E6B79" }}>{t.home_channelsDesc}</p>
            <p className="text-xs mt-1.5 font-medium" style={{ color: "#C9A0B0" }}>
              {lang === "zh" ? "Telegram · 飞书 即将开放" : "Telegram · Feishu coming soon"}
            </p>
          </div>
        </div>

        <p className="text-xs text-center mb-8 mt-3" style={{ color: "#C9A0B0" }}>
          {lang === "zh" ? "已连接 1 个外部入口 · 最近收到 6 条待归档内容" : "1 channel connected · 6 items pending archive"}
        </p>

        <section className="relative">
          {/* Paper fiber across workbench section */}
          <div style={{
            position: "absolute",
            inset: 0,
            backgroundImage: [
              "repeating-linear-gradient(0deg, transparent, transparent 24px, rgba(78,51,64,0.011) 24px, rgba(78,51,64,0.011) 25px)",
              "repeating-linear-gradient(-50deg, transparent, transparent 18px, rgba(78,51,64,0.004) 18px, rgba(78,51,64,0.004) 19px)",
            ].join(", "),
            pointerEvents: "none",
            borderRadius: "8px",
          }} />
          {/* Archive crease above workbench */}
          <div style={{
            height: "1px",
            marginBottom: "16px",
            background: "linear-gradient(90deg, transparent 0%, rgba(78,51,64,0.06) 20%, rgba(78,51,64,0.09) 50%, rgba(78,51,64,0.06) 80%, transparent 100%)",
          }} />
          <div className="flex items-center justify-between mb-4 relative">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#C9A0B0", boxShadow: "0 0 0 2px rgba(201,160,176,0.18)" }} />
              <h2 className="text-sm font-semibold" style={{ color: "#4E3340" }}>{t.home_workbench}</h2>
            </div>
            <span className="text-xs" style={{ color: "#C9A0B0" }}>{t.home_historyCount(cases.length)}</span>
          </div>

          <div className="flex gap-1 mb-5 p-1 rounded-xl border" style={{ background: "#FFF7FA", borderColor: "#F0DDE4" }}>
            <button
              onClick={() => setActiveTab("intake")}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all duration-150"
              style={activeTab === "intake"
                ? { background: "white", color: "#4E3340", boxShadow: "0 1px 4px rgba(78,51,64,0.08)" }
                : { color: "#C9A0B0" }}
            >
              <Inbox className="w-3.5 h-3.5" />
              {t.home_tabPending}
            </button>
            <button
              onClick={() => setActiveTab("archive")}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all duration-150"
              style={activeTab === "archive"
                ? { background: "white", color: "#4E3340", boxShadow: "0 1px 4px rgba(78,51,64,0.08)" }
                : { color: "#C9A0B0" }}
            >
              <History className="w-3.5 h-3.5" />
              {t.home_tabHistory}
              {cases.length > 0 && (
                <span className="ml-0.5 text-[10px] px-1.5 py-0.5 rounded-full font-semibold"
                  style={{ background: "#F6C8D4", color: "#4E3340" }}>
                  {cases.length}
                </span>
              )}
            </button>
          </div>

          {/* Ticket perforation between tabs and content */}
          <div style={{
            height: "1px",
            marginBottom: "12px",
            background: "linear-gradient(90deg, transparent 0%, rgba(78,51,64,0.05) 20%, rgba(78,51,64,0.07) 50%, rgba(78,51,64,0.05) 80%, transparent 100%)",
            borderBottom: "1px dashed rgba(78,51,64,0.06)",
          }} />

          <div className="relative">
            {/* Folded corner — top-right of tab content */}
            <div style={{
              position: "absolute",
              top: 0, right: 0,
              width: "14px", height: "14px",
              background: "linear-gradient(135deg, transparent 50%, rgba(78,51,64,0.06) 50%)",
              pointerEvents: "none",
              zIndex: 1,
            }} />
            {activeTab === "intake" ? (
              <IntakeModule t={t} onNewCouncil={onNewCouncil} />
            ) : (
              <ArchiveTab cases={cases} loading={loading} t={t} lang={lang} onViewCase={onViewCase} />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function LandscapeLayout({ onNewCouncil, onOpenDecisionGate, onViewCase }: HomePageProps) {
  const { cases, loading } = useCasesWithMemos();
  const { t, lang } = useLang();
  const [activeTab, setActiveTab] = useState<"intake" | "archive">("intake");
  const [isLaunching, setIsLaunching] = useState(false);
  const [poolExpanded, setPoolExpanded] = useState(false);
  const seats = SEAT_DATA(t, lang);

  const handleLaunch = () => {
    setIsLaunching(true);
    setTimeout(() => {
      onNewCouncil();
      setIsLaunching(false);
    }, 420);
  };

  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: "#FFF7FA" }}>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(ellipse 70% 40% at 55% 25%, rgba(255,252,249,0.65) 0%, transparent 65%)",
          zIndex: 0,
        }}
      />
      <header
        className="flex-none border-b flex items-center justify-between px-8 h-14 relative"
        style={{
          borderColor: "#F0DDE4",
          background: "#FFFDFE",
          boxShadow: "0 1px 0 #F0DDE4",
          zIndex: 10,
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "#F6C8D4" }}>
            <Feather className="w-3.5 h-3.5" style={{ color: "#4E3340" }} />
          </div>
          <span className="text-sm font-bold tracking-tight" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>
            {t.appName}
          </span>
          <span className="hidden md:block text-[11px] font-mono tracking-[0.1em] px-2 py-0.5 rounded border"
            style={{ color: "#C9A0B0", borderColor: "#F0DDE4", background: "#FFF7FA" }}>
            {lang === "zh" ? "议事台 v1" : "COUNCIL · v1"}
          </span>
          <span className="session-tag hidden lg:block">SESSION · 001</span>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1.5 text-[11px] font-mono" style={{ color: "#4A7C59" }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "#4A7C59" }} />
            {lang === "zh" ? "系统运行中" : "SYSTEM ONLINE"}
          </div>
          <div className="flex items-center gap-2">
            <LayoutToggle />
            <LangToggle />
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative" style={{ minHeight: 0, zIndex: 1 }}>
        <aside
          className="flex-none w-[300px] border-r flex flex-col overflow-y-auto relative"
          style={{
            borderColor: "#F0DDE4",
            background: "#FFFDFE",
            backgroundImage: [
              "repeating-linear-gradient(0deg, transparent, transparent 28px, rgba(78,51,64,0.016) 28px, rgba(78,51,64,0.016) 29px)",
              "repeating-linear-gradient(90deg, transparent, transparent 28px, rgba(78,51,64,0.009) 28px, rgba(78,51,64,0.009) 29px)",
              "repeating-linear-gradient(52deg, transparent, transparent 14px, rgba(78,51,64,0.004) 14px, rgba(78,51,64,0.004) 15px)",
            ].join(", "),
          }}
        >
          {/* Folded corner — top-right of sidebar */}
          <div
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: 0,
              height: 0,
              borderStyle: "solid",
              borderWidth: "0 18px 18px 0",
              borderColor: `transparent #F0DDE4 transparent transparent`,
              zIndex: 2,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: "17px",
              height: "17px",
              background: "linear-gradient(135deg, transparent 50%, rgba(78,51,64,0.06) 50%)",
              zIndex: 3,
              pointerEvents: "none",
            }}
          />
          <div className="p-5 border-b relative" style={{
            borderColor: "#F0DDE4",
            boxShadow: "inset 0 -1px 0 rgba(78,51,64,0.04)",
          }}>
            {/* Archive crease line across top of section */}
            <div style={{
              position: "absolute",
              top: 0, left: 0, right: 0,
              height: "2px",
              background: "linear-gradient(90deg, transparent 0%, rgba(78,51,64,0.05) 20%, rgba(78,51,64,0.08) 50%, rgba(78,51,64,0.05) 80%, transparent 100%)",
              pointerEvents: "none",
            }} />
            <div className="flex items-center gap-1.5 mb-3">
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#E7A3B7", boxShadow: "0 0 0 2px rgba(231,163,183,0.22)" }} />
              <p className="text-[9px] font-mono tracking-[0.2em] uppercase" style={{ color: "#C9A0B0" }}>
                {t.pool_sectionLabel}
              </p>
            </div>

            {(() => {
              const poolItems = [
                {
                  icon: MessageSquare,
                  label: t.pool_card1,
                  source: t.pool_card1Source,
                  countBadge: "3",
                  badgeBg: "#E6F4EC",
                  badgeColor: "#4A7C59",
                  borderAccent: "#B8DFC4",
                  dotColor: "#4A7C59",
                  dotPulse: false,
                },
                {
                  icon: MessageSquare,
                  label: t.pool_card1b,
                  source: t.pool_card1bSource,
                  countBadge: "1",
                  badgeBg: "#E6F4EC",
                  badgeColor: "#4A7C59",
                  borderAccent: "#B8DFC4",
                  dotColor: "#4A7C59",
                  dotPulse: false,
                },
                {
                  icon: MessageSquare,
                  label: t.pool_card1c,
                  source: t.pool_card1cSource,
                  countBadge: "2",
                  badgeBg: "#E6F4EC",
                  badgeColor: "#4A7C59",
                  borderAccent: "#B8DFC4",
                  dotColor: "#4A7C59",
                  dotPulse: false,
                },
                {
                  icon: BookmarkPlus,
                  label: t.pool_card2,
                  source: t.pool_card2Source,
                  countBadge: "1",
                  badgeBg: "#FFF4E6",
                  badgeColor: "#9A6B2E",
                  borderAccent: "#F6D9AA",
                  dotColor: "#F59E0B",
                  dotPulse: true,
                },
                {
                  icon: BookmarkPlus,
                  label: t.pool_card2b,
                  source: t.pool_card2bSource,
                  countBadge: null,
                  badgeBg: "#FFF4E6",
                  badgeColor: "#9A6B2E",
                  borderAccent: "#F6D9AA",
                  dotColor: "#F59E0B",
                  dotPulse: false,
                },
                {
                  icon: BookmarkPlus,
                  label: t.pool_card2c,
                  source: t.pool_card2cSource,
                  countBadge: null,
                  badgeBg: "#FFF4E6",
                  badgeColor: "#9A6B2E",
                  borderAccent: "#F6D9AA",
                  dotColor: "#D97706",
                  dotPulse: true,
                },
                {
                  icon: FileEdit,
                  label: t.pool_card3,
                  source: t.pool_card3Source,
                  countBadge: null,
                  badgeBg: null,
                  badgeColor: null,
                  borderAccent: "#E0CDD2",
                  dotColor: "#C9A0B0",
                  dotPulse: false,
                },
                {
                  icon: Image,
                  label: t.pool_card4,
                  source: t.pool_card4Source,
                  countBadge: "2",
                  badgeBg: "#EFF3FB",
                  badgeColor: "#3A5A96",
                  borderAccent: "#C5D4EF",
                  dotColor: "#3A5A96",
                  dotPulse: false,
                },
                {
                  icon: Image,
                  label: t.pool_card4b,
                  source: t.pool_card4bSource,
                  countBadge: "1",
                  badgeBg: "#EFF3FB",
                  badgeColor: "#3A5A96",
                  borderAccent: "#C5D4EF",
                  dotColor: "#3A5A96",
                  dotPulse: false,
                },
                {
                  icon: Image,
                  label: t.pool_card4c,
                  source: t.pool_card4cSource,
                  countBadge: "3",
                  badgeBg: "#EFF3FB",
                  badgeColor: "#3A5A96",
                  borderAccent: "#C5D4EF",
                  dotColor: "#3A5A96",
                  dotPulse: false,
                },
              ];
              const VISIBLE = 5;
              const hiddenCount = poolItems.length - VISIBLE;
              const visibleItems = poolItems.slice(0, VISIBLE);
              const hiddenItems = poolItems.slice(VISIBLE);
              return (
                <div className="space-y-1.5">
                  {visibleItems.map((item, i) => (
                    <button
                      key={i}
                      onClick={onNewCouncil}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left group transition-all duration-150"
                      style={{
                        background: "#FEFAF6",
                        border: "1px solid #EEE0E4",
                        borderLeft: `3px solid ${item.borderAccent}`,
                        borderBottom: "1px dashed rgba(78,51,64,0.08)",
                        borderRadius: "8px",
                        boxShadow: "0 1px 3px rgba(78,51,64,0.05), inset 0 1px 0 rgba(255,255,255,0.7)",
                      }}
                      onMouseEnter={(e) => {
                        (e.currentTarget as HTMLButtonElement).style.background = "white";
                        (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 2px 8px rgba(78,51,64,0.09)";
                      }}
                      onMouseLeave={(e) => {
                        (e.currentTarget as HTMLButtonElement).style.background = "#FEFAF6";
                        (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 1px 3px rgba(78,51,64,0.05)";
                      }}
                    >
                      <item.icon className="w-3.5 h-3.5 flex-shrink-0" style={{ color: item.badgeColor || "#C9A0B0" }} />
                      <div className="flex-1 min-w-0">
                        <span className="block text-[11px] font-medium leading-snug line-clamp-1" style={{ color: "#4E3340" }}>
                          {item.label}
                        </span>
                        <span className="block text-[10px] mt-0.5 leading-none" style={{ color: "#C9A0B0" }}>
                          {item.source}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {item.countBadge && (
                          <span
                            className="text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full"
                            style={{ background: item.badgeBg!, color: item.badgeColor! }}
                          >
                            {item.countBadge}
                          </span>
                        )}
                        <ChevronRight className="w-3 h-3 opacity-30 group-hover:opacity-60 transition-opacity" style={{ color: "#4E3340" }} />
                      </div>
                    </button>
                  ))}
                  {/* Collapsible overflow */}
                  <div
                    style={{
                      overflow: "hidden",
                      maxHeight: poolExpanded ? `${hiddenCount * 56}px` : "0px",
                      opacity: poolExpanded ? 1 : 0,
                      transition: "max-height 0.35s cubic-bezier(0.23,1,0.32,1), opacity 0.25s ease",
                    }}
                  >
                    <div className="space-y-1.5 pt-1.5">
                      {hiddenItems.map((item, i) => (
                        <button
                          key={i}
                          onClick={onNewCouncil}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left group transition-all duration-150"
                          style={{
                            background: "#FEFAF6",
                            border: "1px solid #EEE0E4",
                            borderLeft: `3px solid ${item.borderAccent}`,
                            borderBottom: "1px dashed rgba(78,51,64,0.08)",
                            borderRadius: "8px",
                            boxShadow: "0 1px 3px rgba(78,51,64,0.05), inset 0 1px 0 rgba(255,255,255,0.7)",
                          }}
                          onMouseEnter={(e) => {
                            (e.currentTarget as HTMLButtonElement).style.background = "white";
                            (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 2px 8px rgba(78,51,64,0.09)";
                          }}
                          onMouseLeave={(e) => {
                            (e.currentTarget as HTMLButtonElement).style.background = "#FEFAF6";
                            (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 1px 3px rgba(78,51,64,0.05)";
                          }}
                        >
                          <item.icon className="w-3.5 h-3.5 flex-shrink-0" style={{ color: item.badgeColor || "#C9A0B0" }} />
                          <div className="flex-1 min-w-0">
                            <span className="block text-[11px] font-medium leading-snug line-clamp-1" style={{ color: "#4E3340" }}>
                              {item.label}
                            </span>
                            <span className="block text-[10px] mt-0.5 leading-none" style={{ color: "#C9A0B0" }}>
                              {item.source}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            {item.countBadge && (
                              <span
                                className="text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full"
                                style={{ background: item.badgeBg!, color: item.badgeColor! }}
                              >
                                {item.countBadge}
                              </span>
                            )}
                            <ChevronRight className="w-3 h-3 opacity-30 group-hover:opacity-60 transition-opacity" style={{ color: "#4E3340" }} />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                  {/* Expand / collapse toggle */}
                  <button
                    onClick={() => setPoolExpanded((v) => !v)}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 transition-all duration-150"
                    style={{
                      background: "transparent",
                      border: "1px dashed rgba(78,51,64,0.12)",
                      borderRadius: "8px",
                      cursor: "pointer",
                    }}
                    onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = "rgba(78,51,64,0.03)")}
                    onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = "transparent")}
                  >
                    <ChevronRight
                      className="w-3 h-3 transition-transform duration-300"
                      style={{
                        color: "#C9A0B0",
                        transform: poolExpanded ? "rotate(-90deg)" : "rotate(90deg)",
                      }}
                    />
                    <span className="text-[9px] font-mono tracking-[0.12em]" style={{ color: "#C9A0B0" }}>
                      {poolExpanded
                        ? (lang === "zh" ? "收起" : "COLLAPSE")
                        : (lang === "zh" ? `还有 ${hiddenCount} 条` : `+${hiddenCount} MORE`)}
                    </span>
                  </button>
                </div>
              );
            })()}
          </div>

          <div className="p-5 relative">
            {/* Archive crease on seats section top */}
            <div style={{
              position: "absolute",
              top: 0, left: "20px", right: "20px",
              height: "1px",
              background: "linear-gradient(90deg, transparent 0%, rgba(78,51,64,0.07) 30%, rgba(78,51,64,0.10) 50%, rgba(78,51,64,0.07) 70%, transparent 100%)",
              pointerEvents: "none",
            }} />
            <div className="flex items-center gap-1.5 mb-3">
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#4A7C59", boxShadow: "0 0 0 2px rgba(74,124,89,0.22)" }} />
              <p className="text-[9px] font-mono tracking-[0.2em] uppercase" style={{ color: "#C9A0B0" }}>
                {lang === "zh" ? "常驻席位" : "RESIDENT SEATS"}
              </p>
            </div>
            <div className="space-y-2">
              {seats.map((seat, i) => (
                <div
                  key={seat.label}
                  className="flex items-start gap-3 p-3 transition-all duration-200"
                  style={{
                    background: seat.bg,
                    borderRadius: "12px 12px 10px 10px",
                    border: `1px solid ${seat.border}`,
                    borderTop: `3px solid ${seat.badgeColor}44`,
                    boxShadow: "0 2px 8px rgba(78,51,64,0.06), 0 6px 16px rgba(78,51,64,0.04), inset 0 1px 0 rgba(255,255,255,0.5)",
                  }}
                >
                  <div
                    className="w-5 h-5 flex items-center justify-center flex-shrink-0 mt-0.5 font-mono text-[10px] font-bold"
                    style={{
                      background: seat.badgeBg,
                      color: seat.badgeColor,
                      borderRadius: "6px 6px 6px 2px",
                      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.4)",
                    }}
                  >
                    {String.fromCharCode(65 + i)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold leading-tight" style={{ color: "#4E3340" }}>{seat.label}</div>
                    <div className="text-[10px] mt-0.5 leading-relaxed" style={{ color: "#8E6B79" }}>{seat.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={onOpenDecisionGate}
              className="w-full mt-4 transition-all duration-200 hover:opacity-92 active:scale-[0.98]"
              style={{
                borderRadius: "18px",
                border: "1px solid #E7A3B7",
                background: "#FFF7FA",
                padding: "18px 14px 14px",
                cursor: "pointer",
                boxShadow: "0 8px 20px rgba(78,51,64,0.08), inset 0 1px 0 rgba(255,255,255,0.75)",
              }}
            >
              <img
                src="/assets/door-icon-wikimedia.svg"
                alt={lang === "zh" ? "Decision Gate 多方向路标图标" : "Decision Gate multi-direction signpost icon"}
                style={{
                  width: "86px",
                  height: "86px",
                  objectFit: "contain",
                  margin: "0 auto 10px",
                  display: "block",
                  opacity: 0.92,
                }}
              />
              <div
                style={{
                  textAlign: "center",
                  color: "#4E3340",
                  fontWeight: 800,
                  fontSize: "17px",
                  letterSpacing: "0.02em",
                }}
              >
                Decision Gate
              </div>
            </button>
          </div>

          {/* Council seal — bottom-center of sidebar */}
          <div style={{
            position: "absolute",
            bottom: "72px",
            left: "50%",
            transform: "translateX(-50%)",
            opacity: 0.18,
            pointerEvents: "none",
            zIndex: 0,
          }}>
            <svg width="100" height="100" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="40" cy="40" r="36" fill="none" stroke="#C9A0B0" strokeWidth="0.8" strokeDasharray="3 2.5"/>
              <circle cx="40" cy="40" r="29" fill="#FFFBF5" stroke="#C9A0B0" strokeWidth="1"/>
              <circle cx="40" cy="40" r="22" fill="none" stroke="#C9A0B0" strokeWidth="0.6" strokeDasharray="2 2"/>
              {[0,45,90,135,180,225,270,315].map((deg, i) => {
                const rad = (deg * Math.PI) / 180;
                const x1 = 40 + 24 * Math.cos(rad);
                const y1 = 40 + 24 * Math.sin(rad);
                const x2 = 40 + 29 * Math.cos(rad);
                const y2 = 40 + 29 * Math.sin(rad);
                return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#C9A0B0" strokeWidth="0.7"/>;
              })}
              <text x="40" y="37" textAnchor="middle" fontSize="8" fontFamily="Georgia, serif" fill="#4E3340">生活</text>
              <text x="40" y="48" textAnchor="middle" fontSize="6" fontFamily="monospace" fill="#4E3340" letterSpacing="2">COUNCIL</text>
              <circle cx="40" cy="40" r="3" fill="#C9A0B0" opacity="0.4"/>
            </svg>
          </div>

          <div className="mt-auto p-5 border-t relative overflow-hidden" style={{
            borderColor: "#F0DDE4",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.7), inset 0 2px 3px rgba(78,51,64,0.04)",
          }}>
            {/* Ticket perforation along top */}
            <div style={{
              position: "absolute",
              top: "-1px", left: "16px", right: "16px",
              borderTop: "1px dashed rgba(78,51,64,0.10)",
              pointerEvents: "none",
            }} />
            {/* Folded corner — bottom-right */}
            <div style={{
              position: "absolute",
              bottom: 0, right: 0,
              width: "14px", height: "14px",
              background: "linear-gradient(135deg, transparent 50%, rgba(78,51,64,0.07) 50%)",
              pointerEvents: "none",
            }} />
            <div className="flex items-center justify-between mb-2">
              <span className="text-[9px] font-mono tracking-[0.15em] uppercase" style={{ color: "#C9A0B0" }}>
                {lang === "zh" ? "外部信箱" : "EXTERNAL INBOX"}
              </span>
              <span className="flex items-center gap-1 text-[10px] font-mono" style={{ color: "#4A7C59" }}>
                <span className="w-1 h-1 rounded-full" style={{ background: "#4A7C59" }} />
                {lang === "zh" ? "1 已连接" : "1 ACTIVE"}
              </span>
            </div>
            <p className="text-[10px] leading-relaxed" style={{ color: "#C9A0B0" }}>
              {lang === "zh" ? "微信 Bot 已连接 · Telegram / 飞书 即将开放" : "WeChat connected · Telegram / Feishu soon"}
            </p>
          </div>
        </aside>

        <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto p-6 relative">
          <div
            className="pointer-events-none sticky top-0"
            style={{
              position: "absolute",
              inset: 0,
              background: "radial-gradient(ellipse 85% 50% at 50% 10%, rgba(255,252,249,0.4) 0%, transparent 60%)",
              zIndex: 0,
            }}
          />
          <div className="relative" style={{ zIndex: 1 }}>
          <IrregularPaperStage
            t={t}
            lang={lang}
            onNewCouncil={onNewCouncil}
          />

          <div className="relative">
            {/* Paper fiber for workbench area */}
            <div style={{
              position: "absolute",
              inset: 0,
              backgroundImage: [
                "repeating-linear-gradient(0deg, transparent, transparent 24px, rgba(78,51,64,0.012) 24px, rgba(78,51,64,0.012) 25px)",
                "repeating-linear-gradient(-52deg, transparent, transparent 16px, rgba(78,51,64,0.004) 16px, rgba(78,51,64,0.004) 17px)",
              ].join(", "),
              pointerEvents: "none",
              borderRadius: "8px",
            }} />
            <div className="flex items-center justify-between mb-4 relative">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#C9A0B0", boxShadow: "0 0 0 2px rgba(201,160,176,0.2)" }} />
                  <span className="text-[10px] font-mono tracking-[0.15em] uppercase" style={{ color: "#C9A0B0" }}>
                    {t.home_workbench}
                  </span>
                </div>
                <span
                  className="text-[10px] font-mono px-2 py-0.5 rounded border"
                  style={{ color: "#8E6B79", borderColor: "#F0DDE4", background: "#FFF7FA" }}
                >
                  {t.home_historyCount(cases.length)}
                </span>
                <span className="session-tag">ARCHIVE</span>
              </div>

              <div className="flex gap-0.5 p-0.5 rounded-lg border" style={{ background: "#FFF7FA", borderColor: "#F0DDE4" }}>
                <button
                  onClick={() => setActiveTab("intake")}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-medium transition-all duration-150"
                  style={activeTab === "intake"
                    ? { background: "white", color: "#4E3340", boxShadow: "0 1px 4px rgba(78,51,64,0.08)" }
                    : { color: "#C9A0B0" }}
                >
                  <Inbox className="w-3 h-3" />
                  {t.home_tabPending}
                </button>
                <button
                  onClick={() => setActiveTab("archive")}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[11px] font-medium transition-all duration-150"
                  style={activeTab === "archive"
                    ? { background: "white", color: "#4E3340", boxShadow: "0 1px 4px rgba(78,51,64,0.08)" }
                    : { color: "#C9A0B0" }}
                >
                  <History className="w-3 h-3" />
                  {t.home_tabHistory}
                  {cases.length > 0 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold"
                      style={{ background: "#F6C8D4", color: "#4E3340" }}>
                      {cases.length}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Archive crease + ticket perforation between tabs and content */}
            <div style={{
              height: "1px",
              marginBottom: "16px",
              background: "linear-gradient(90deg, transparent 0%, rgba(78,51,64,0.06) 15%, rgba(78,51,64,0.08) 50%, rgba(78,51,64,0.06) 85%, transparent 100%)",
              borderBottom: "1px dashed rgba(78,51,64,0.06)",
            }} />

            <div className="relative">
              {/* Folded corner — top-right of content area */}
              <div style={{
                position: "absolute",
                top: 0, right: 0,
                width: "16px", height: "16px",
                background: "linear-gradient(135deg, transparent 50%, rgba(78,51,64,0.06) 50%)",
                pointerEvents: "none",
                zIndex: 1,
              }} />
              {activeTab === "intake" ? (
                <LandscapeIntakeGrid t={t} lang={lang} isLaunching={isLaunching} />
              ) : (
                <LandscapeArchiveGrid cases={cases} loading={loading} t={t} lang={lang} onViewCase={onViewCase} />
              )}
            </div>
          </div>

          {/* Bottom-right papers + quill — flow element, right-aligned */}
          <div style={{
            display: "flex",
            justifyContent: "flex-end",
            marginTop: "40px",
            paddingBottom: "8px",
            opacity: 0.55,
            pointerEvents: "none",
          }}>
            <svg width="130" height="100" viewBox="0 0 140 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="4" y="30" width="52" height="66" rx="4" fill="#FFFBF5" stroke="#EDD8BE" strokeWidth="1"/>
              <rect x="10" y="22" width="52" height="66" rx="4" fill="#FEFCF8" stroke="#EDD8BE" strokeWidth="1" transform="rotate(-5 10 22)"/>
              <rect x="18" y="26" width="52" height="66" rx="4" fill="#FFFDF9" stroke="#E7C9A0" strokeWidth="1" transform="rotate(4 18 26)"/>
              <line x1="18" y1="44" x2="46" y2="44" stroke="#EDD8BE" strokeWidth="0.8" strokeLinecap="round"/>
              <line x1="18" y1="51" x2="42" y2="51" stroke="#EDD8BE" strokeWidth="0.8" strokeLinecap="round"/>
              <line x1="18" y1="58" x2="40" y2="58" stroke="#EDD8BE" strokeWidth="0.8" strokeLinecap="round"/>
              <line x1="18" y1="65" x2="36" y2="65" stroke="#EDD8BE" strokeWidth="0.8" strokeLinecap="round"/>
              <path d="M108 2 C94 14 76 36 68 98" stroke="#C9A0B0" strokeWidth="1.3" strokeLinecap="round" fill="none"/>
              <path d="M108 2 C116 7 114 22 100 32 C104 17 110 10 108 2Z" fill="#E7C8D5" stroke="#C9A0B0" strokeWidth="0.8"/>
              <path d="M100 32 C97 24 101 16 108 2 C99 20 89 38 76 72" stroke="#D4A8B8" strokeWidth="0.6" strokeLinecap="round" fill="none"/>
              <circle cx="68" cy="99" r="1.5" fill="#C9A0B0" opacity="0.7"/>
              <ellipse cx="66" cy="96" rx="3" ry="1.5" fill="#C9A0B0" opacity="0.15" transform="rotate(-10 66 96)"/>
            </svg>
          </div>
          </div>
        </main>

        {activeTab === "intake" && (
          <div
            className="flex-none border-t px-6 py-4"
            style={{
              borderColor: "#F0DDE4",
              background: "linear-gradient(to bottom, rgba(255,252,249,0.95) 0%, #FFF7FA 100%)",
            }}
          >
            <button
              onClick={handleLaunch}
              disabled={isLaunching}
              className="w-full flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all duration-200 hover:opacity-90 active:scale-[0.99]"
              style={{
                background: "#4E3340",
                color: "#FFF7FA",
                opacity: isLaunching ? 0.7 : 1,
                transform: isLaunching ? "scale(0.98)" : "scale(1)",
                transition: "all 0.2s cubic-bezier(0.23, 1, 0.32, 1)",
              }}
            >
              <Feather className="w-4 h-4" style={{ transform: isLaunching ? "rotate(15deg)" : "rotate(0deg)", transition: "transform 0.3s ease" }} />
              {isLaunching ? (t.home_pendingLaunch.includes("发") ? "召集中…" : "Convening…") : t.home_pendingLaunch}
            </button>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

function IrregularPaperStage({ t, lang, onNewCouncil }: {
  t: ReturnType<typeof useLang>["t"];
  lang: string;
  onNewCouncil: () => void;
}) {
  const clipId = "paper-stage-clip";
  const [stageReady, setStageReady] = useState(false);
  const quickDrafts = useQuickIntakeDrafts();
  useEffect(() => {
    const id = setTimeout(() => setStageReady(true), 300);
    return () => clearTimeout(id);
  }, []);
  return (
    <div className="relative mb-6" style={{ isolation: "isolate" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d="M0.01,0.04 Q0.005,0 0.03,0.005 L0.97,0 Q0.995,0.005 0.99,0.03 L0.985,0.88 Q0.98,0.915 0.96,0.92 L0.82,0.935 Q0.80,0.98 0.78,1 L0.75,0.965 L0.04,0.97 Q0.01,0.965 0.01,0.94 Z" />
          </clipPath>
        </defs>
      </svg>

      <div
        style={{
          clipPath: `url(#${clipId})`,
          background: "#FEFAF6",
          backgroundImage: [
            "repeating-linear-gradient(0deg, transparent, transparent 22px, rgba(78,51,64,0.028) 22px, rgba(78,51,64,0.028) 23px)",
            "repeating-linear-gradient(90deg, transparent, transparent 22px, rgba(78,51,64,0.016) 22px, rgba(78,51,64,0.016) 23px)",
            "repeating-linear-gradient(47deg, transparent, transparent 9px, rgba(78,51,64,0.007) 9px, rgba(78,51,64,0.007) 10px)",
            "repeating-linear-gradient(-47deg, transparent, transparent 11px, rgba(78,51,64,0.005) 11px, rgba(78,51,64,0.005) 12px)",
          ].join(", "),
          boxShadow: "0 4px 24px rgba(78,51,64,0.10), 0 1px 4px rgba(78,51,64,0.06), 0 28px 48px rgba(78,51,64,0.05)",
          padding: "32px 44px 52px 36px",
          minHeight: "180px",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)' opacity='0.025'/%3E%3C/svg%3E\")",
            backgroundRepeat: "repeat",
            backgroundSize: "300px 300px",
            pointerEvents: "none",
            opacity: 0.6,
          }}
        />

        <div className="relative" style={{ maxWidth: "68%" }}>
          <p
            className="text-[9px] font-mono tracking-[0.25em] uppercase mb-2"
            style={{ color: "#C9A0B0", letterSpacing: "0.22em" }}
          >
            {t.home_slogan1}
          </p>
          <h1
            className="text-2xl font-bold leading-tight tracking-tight mb-3"
            style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}
          >
            {t.home_heroTitle}
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: "#8E6B79", maxWidth: "420px" }}>
            {t.home_heroSubtitle}
          </p>
        </div>

        <div
          style={{
            position: "absolute",
            top: "24px",
            right: "60px",
            zIndex: 2,
            opacity: 0.82,
          }}
        >
          <FloatingSeatBadges lang={lang} visible={stageReady} />
        </div>

        <div
          style={{
            position: "absolute",
            bottom: "28px",
            right: "52px",
            width: "28px",
            height: "28px",
            background: "linear-gradient(135deg, #EDD8CE 50%, #E0C4BA 50%)",
            boxShadow: "-2px -2px 5px rgba(78,51,64,0.12)",
            clipPath: "polygon(100% 0, 100% 100%, 0 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "28px",
            right: "52px",
            width: "28px",
            height: "28px",
            background: "linear-gradient(135deg, transparent 50%, #F7EDE8 50%)",
            clipPath: "polygon(100% 0, 100% 100%, 0 100%)",
            zIndex: 1,
          }}
        />
      </div>

      <button
        onClick={onNewCouncil}
        className="absolute transition-all duration-200 hover:opacity-90 active:scale-[0.97]"
        style={{
          bottom: "-14px",
          left: "36px",
          background: "#4E3340",
          color: "#FFF7FA",
          borderRadius: "10px",
          padding: "9px 22px",
          fontSize: "12px",
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          gap: "6px",
          boxShadow: "0 4px 16px rgba(78,51,64,0.22)",
          zIndex: 10,
          border: "none",
          cursor: "pointer",
          letterSpacing: "0.01em",
        }}
      >
        <Feather style={{ width: "13px", height: "13px" }} />
        {t.home_quickLaunch}
      </button>

      <button
        onClick={() => quickDrafts.togglePanel("evidence")}
        className="absolute transition-all duration-150 hover:opacity-80"
        style={{
          bottom: "-12px",
          left: "calc(36px + 160px)",
          background: "#FEFAF6",
          color: "#8E6B79",
          border: "1px solid #E8D0D8",
          borderRadius: "8px",
          padding: "7px 14px",
          fontSize: "11px",
          fontWeight: 600,
          display: "flex",
          alignItems: "center",
          gap: "5px",
          boxShadow: "0 2px 8px rgba(78,51,64,0.08)",
          zIndex: 10,
          cursor: "pointer",
          transform: "rotate(-0.5deg)",
        }}
      >
        <Upload style={{ width: "11px", height: "11px" }} />
        {lang === "zh" ? "补充证据" : "Add Evidence"}
      </button>

      <button
        onClick={() => quickDrafts.togglePanel("commitment")}
        className="absolute transition-all duration-150 hover:opacity-80"
        style={{
          bottom: "-12px",
          left: "calc(36px + 296px)",
          background: "#FFF8EE",
          color: "#9A6B2E",
          border: "1px solid #F0D8A8",
          borderRadius: "8px",
          padding: "7px 14px",
          fontSize: "11px",
          fontWeight: 600,
          display: "flex",
          alignItems: "center",
          gap: "5px",
          boxShadow: "0 2px 8px rgba(154,107,46,0.10)",
          zIndex: 10,
          cursor: "pointer",
          transform: "rotate(0.4deg)",
        }}
      >
        <BookmarkPlus style={{ width: "11px", height: "11px" }} />
        {lang === "zh" ? "登记承诺" : "Log Commitment"}
      </button>

      <div style={{ padding: "0 20px", marginTop: "18px" }}>
        <QuickIntakeDraftPanel lang={lang} {...quickDrafts} />
      </div>
    </div>
  );
}

function LandscapeIntakeGrid({ t, lang, isLaunching }: {
  t: ReturnType<typeof useLang>["t"];
  lang: string;
  isLaunching: boolean;
}) {
  const [hoveredCard, setHoveredCard] = useState<null | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8>(null);
  const [entered, setEntered] = useState(false);
  const [grouped, setGrouped] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEntered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const easing = "cubic-bezier(0.23, 1, 0.32, 1)";

  const getCard0Style = (): React.CSSProperties => {
    if (!entered) return { opacity: 0 };
    if (isLaunching) {
      return {
        transform: "translateX(30px) translateY(40px) scale(0.82)",
        opacity: 0,
        transition: `all 0.3s ${easing}`,
        zIndex: 2,
      };
    }
    if (hoveredCard === 0) {
      return {
        transform: "translateY(-2px) scale(1.02)",
        boxShadow: "0 14px 36px rgba(74,124,89,0.18)",
        zIndex: 10,
        transition: `all 0.32s ${easing}`,
        animation: "none",
      };
    }
    if (hoveredCard !== null) {
      return {
        transform: "translateY(12px) translateX(-10px) rotate(-0.3deg)",
        opacity: 0.84,
        zIndex: 2,
        transition: `all 0.32s ${easing}`,
        animation: "none",
      };
    }
    return {
      animation: "float-wechat 7s ease-in-out infinite",
      zIndex: 2,
      transition: `opacity 0.3s ${easing}`,
    };
  };

  const getCard1Style = (): React.CSSProperties => {
    if (!entered) return { opacity: 0 };
    if (isLaunching) {
      return {
        transform: "translateX(10px) translateY(30px) scale(0.82) rotate(1.2deg)",
        opacity: 0,
        transition: `all 0.3s 0.07s ${easing}`,
        zIndex: 3,
      };
    }
    if (hoveredCard === 1) {
      return {
        transform: "rotate(0deg) translateY(-12px) scale(1.02)",
        boxShadow: "0 16px 40px rgba(154,107,46,0.20)",
        zIndex: 10,
        transition: `all 0.32s ${easing}`,
        animation: "none",
      };
    }
    if (hoveredCard !== null) {
      return {
        transform: "rotate(1.8deg) translateY(-1px) translateX(8px)",
        opacity: 0.84,
        zIndex: 3,
        transition: `all 0.32s ${easing}`,
        animation: "none",
      };
    }
    return {
      animation: "float-commit 9s ease-in-out infinite",
      zIndex: 3,
      transition: `opacity 0.3s ${easing}`,
    };
  };

  const getCard2Style = (): React.CSSProperties => {
    if (!entered) return { opacity: 0 };
    if (isLaunching) {
      return {
        transform: "translateX(-10px) translateY(30px) scale(0.82) rotate(-1.5deg)",
        opacity: 0,
        transition: `all 0.3s 0.14s ${easing}`,
        zIndex: 1,
      };
    }
    if (hoveredCard === 2) {
      return {
        transform: "rotate(-0.5deg) translateY(-8px) scale(1.02)",
        boxShadow: "0 14px 36px rgba(58,90,150,0.18)",
        zIndex: 10,
        transition: `all 0.32s ${easing}`,
        animation: "none",
      };
    }
    if (hoveredCard !== null) {
      return {
        transform: "rotate(-2deg) translateY(18px) translateX(6px)",
        opacity: 0.84,
        zIndex: 1,
        transition: `all 0.32s ${easing}`,
        animation: "none",
      };
    }
    return {
      animation: "float-media 6s ease-in-out infinite",
      zIndex: 1,
      transition: `opacity 0.3s ${easing}`,
    };
  };

  const getCard3Style = (): React.CSSProperties => {
    if (!entered) return { opacity: 0 };
    if (isLaunching) return { transform: "translateX(20px) translateY(30px) scale(0.82)", opacity: 0, transition: `all 0.3s ${easing}`, zIndex: 4 };
    if (hoveredCard === 3) return { transform: "translateY(6px) rotate(0.3deg) scale(1.02)", boxShadow: "0 14px 36px rgba(74,124,89,0.18)", zIndex: 10, transition: `all 0.32s ${easing}`, animation: "none" };
    if (hoveredCard !== null) return { transform: "translateY(10px) translateX(-8px) rotate(1.2deg)", opacity: 0.82, zIndex: 4, transition: `all 0.32s ${easing}`, animation: "none" };
    return { animation: "float-msg2 8s ease-in-out infinite", zIndex: 4, transition: `opacity 0.3s ${easing}` };
  };

  const getCard4Style = (): React.CSSProperties => {
    if (!entered) return { opacity: 0 };
    if (isLaunching) return { transform: "translateX(-12px) translateY(28px) scale(0.82) rotate(-1deg)", opacity: 0, transition: `all 0.3s 0.05s ${easing}`, zIndex: 5 };
    if (hoveredCard === 4) return { transform: "rotate(-0.8deg) translateY(-4px) scale(1.02)", boxShadow: "0 14px 36px rgba(74,124,89,0.18)", zIndex: 10, transition: `all 0.32s ${easing}`, animation: "none" };
    if (hoveredCard !== null) return { transform: "rotate(-1.5deg) translateY(-8px) translateX(6px)", opacity: 0.82, zIndex: 5, transition: `all 0.32s ${easing}`, animation: "none" };
    return { animation: "float-msg3 10s ease-in-out infinite", zIndex: 5, transition: `opacity 0.3s ${easing}` };
  };

  const getCard5Style = (): React.CSSProperties => {
    if (!entered) return { opacity: 0 };
    if (isLaunching) return { transform: "translateX(8px) translateY(32px) scale(0.82) rotate(1.5deg)", opacity: 0, transition: `all 0.3s 0.10s ${easing}`, zIndex: 6 };
    if (hoveredCard === 5) return { transform: "rotate(1.5deg) translateY(-6px) scale(1.02)", boxShadow: "0 16px 40px rgba(154,107,46,0.20)", zIndex: 10, transition: `all 0.32s ${easing}`, animation: "none" };
    if (hoveredCard !== null) return { transform: "rotate(2.5deg) translateY(6px) translateX(-4px)", opacity: 0.82, zIndex: 6, transition: `all 0.32s ${easing}`, animation: "none" };
    return { animation: "float-commit2 11s ease-in-out infinite", zIndex: 6, transition: `opacity 0.3s ${easing}` };
  };

  const getCard6Style = (): React.CSSProperties => {
    if (!entered) return { opacity: 0 };
    if (isLaunching) return { transform: "translateX(14px) translateY(26px) scale(0.82) rotate(-0.8deg)", opacity: 0, transition: `all 0.3s 0.15s ${easing}`, zIndex: 5 };
    if (hoveredCard === 6) return { transform: "rotate(-0.2deg) translateY(-4px) scale(1.02)", boxShadow: "0 16px 40px rgba(154,107,46,0.20)", zIndex: 10, transition: `all 0.32s ${easing}`, animation: "none" };
    if (hoveredCard !== null) return { transform: "rotate(-0.8deg) translateY(12px) translateX(8px)", opacity: 0.82, zIndex: 5, transition: `all 0.32s ${easing}`, animation: "none" };
    return { animation: "float-commit3 9s ease-in-out infinite", zIndex: 5, transition: `opacity 0.3s ${easing}` };
  };

  const getCard7Style = (): React.CSSProperties => {
    if (!entered) return { opacity: 0 };
    if (isLaunching) return { transform: "translateX(-8px) translateY(28px) scale(0.82) rotate(2deg)", opacity: 0, transition: `all 0.3s 0.19s ${easing}`, zIndex: 4 };
    if (hoveredCard === 7) return { transform: "rotate(1.5deg) translateY(-6px) scale(1.02)", boxShadow: "0 14px 36px rgba(58,90,150,0.18)", zIndex: 10, transition: `all 0.32s ${easing}`, animation: "none" };
    if (hoveredCard !== null) return { transform: "rotate(2.2deg) translateY(-3px) translateX(-6px)", opacity: 0.82, zIndex: 4, transition: `all 0.32s ${easing}`, animation: "none" };
    return { animation: "float-media2 7.5s ease-in-out infinite", zIndex: 4, transition: `opacity 0.3s ${easing}` };
  };

  const getCard8Style = (): React.CSSProperties => {
    if (!entered) return { opacity: 0 };
    if (isLaunching) return { transform: "translateX(18px) translateY(24px) scale(0.82) rotate(-2.2deg)", opacity: 0, transition: `all 0.3s 0.23s ${easing}`, zIndex: 3 };
    if (hoveredCard === 8) return { transform: "rotate(-2deg) translateY(-4px) scale(1.02)", boxShadow: "0 14px 36px rgba(58,90,150,0.18)", zIndex: 10, transition: `all 0.32s ${easing}`, animation: "none" };
    if (hoveredCard !== null) return { transform: "rotate(-2.8deg) translateY(8px) translateX(4px)", opacity: 0.82, zIndex: 3, transition: `all 0.32s ${easing}`, animation: "none" };
    return { animation: "float-media3 8.5s ease-in-out infinite", zIndex: 3, transition: `opacity 0.3s ${easing}` };
  };

  const enterAnimCard0: React.CSSProperties = entered
    ? { animation: "card-enter-left 0.65s cubic-bezier(0.23, 1, 0.32, 1) forwards" }
    : { opacity: 0 };

  const enterAnimCard1: React.CSSProperties = entered
    ? { animation: "card-enter-center 0.70s 0.12s cubic-bezier(0.23, 1, 0.32, 1) forwards" }
    : { opacity: 0 };

  const enterAnimCard2: React.CSSProperties = entered
    ? { animation: "card-enter-right 0.65s 0.22s cubic-bezier(0.23, 1, 0.32, 1) forwards" }
    : { opacity: 0 };

  const [hasEntered, setHasEntered] = useState(false);
  useEffect(() => {
    if (entered) {
      const t = setTimeout(() => setHasEntered(true), 900);
      return () => clearTimeout(t);
    }
  }, [entered]);

  const card0Style: React.CSSProperties = hasEntered ? getCard0Style() : (entered ? enterAnimCard0 : { opacity: 0 });
  const card1Style: React.CSSProperties = hasEntered ? getCard1Style() : (entered ? enterAnimCard1 : { opacity: 0 });
  const card2Style: React.CSSProperties = hasEntered ? getCard2Style() : (entered ? enterAnimCard2 : { opacity: 0 });

  const enterAnimCard3: React.CSSProperties = entered ? { animation: "card2-enter-a 0.68s 0.30s cubic-bezier(0.23,1,0.32,1) forwards" } : { opacity: 0 };
  const enterAnimCard4: React.CSSProperties = entered ? { animation: "card2-enter-b 0.68s 0.38s cubic-bezier(0.23,1,0.32,1) forwards" } : { opacity: 0 };
  const enterAnimCard5: React.CSSProperties = entered ? { animation: "card2-enter-c 0.70s 0.44s cubic-bezier(0.23,1,0.32,1) forwards" } : { opacity: 0 };
  const enterAnimCard6: React.CSSProperties = entered ? { animation: "card2-enter-d 0.68s 0.50s cubic-bezier(0.23,1,0.32,1) forwards" } : { opacity: 0 };
  const enterAnimCard7: React.CSSProperties = entered ? { animation: "card2-enter-e 0.66s 0.56s cubic-bezier(0.23,1,0.32,1) forwards" } : { opacity: 0 };
  const enterAnimCard8: React.CSSProperties = entered ? { animation: "card2-enter-f 0.66s 0.62s cubic-bezier(0.23,1,0.32,1) forwards" } : { opacity: 0 };

  const card3Style: React.CSSProperties = hasEntered ? getCard3Style() : (entered ? enterAnimCard3 : { opacity: 0 });
  const card4Style: React.CSSProperties = hasEntered ? getCard4Style() : (entered ? enterAnimCard4 : { opacity: 0 });
  const card5Style: React.CSSProperties = hasEntered ? getCard5Style() : (entered ? enterAnimCard5 : { opacity: 0 });
  const card6Style: React.CSSProperties = hasEntered ? getCard6Style() : (entered ? enterAnimCard6 : { opacity: 0 });
  const card7Style: React.CSSProperties = hasEntered ? getCard7Style() : (entered ? enterAnimCard7 : { opacity: 0 });
  const card8Style: React.CSSProperties = hasEntered ? getCard8Style() : (entered ? enterAnimCard8 : { opacity: 0 });

  return (
    <div ref={containerRef}>
      {/* Toggle switch */}
      <div className="flex justify-end mb-3">
        <button
          onClick={() => setGrouped((g) => !g)}
          className="flex items-center gap-2 select-none"
          style={{
            background: "rgba(78,51,64,0.04)",
            border: "1px solid rgba(78,51,64,0.10)",
            borderRadius: "9999px",
            padding: "3px 10px 3px 5px",
            cursor: "pointer",
            transition: "background 0.2s ease",
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = "rgba(78,51,64,0.07)")}
          onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = "rgba(78,51,64,0.04)")}
        >
          <span
            style={{
              display: "inline-flex",
              width: "28px",
              height: "16px",
              borderRadius: "9999px",
              background: grouped ? "#9A6B2E" : "rgba(78,51,64,0.15)",
              transition: "background 0.25s ease",
              position: "relative",
              flexShrink: 0,
            }}
          >
            <span
              style={{
                position: "absolute",
                top: "2px",
                left: grouped ? "14px" : "2px",
                width: "12px",
                height: "12px",
                borderRadius: "9999px",
                background: "white",
                boxShadow: "0 1px 3px rgba(0,0,0,0.18)",
                transition: "left 0.25s cubic-bezier(0.23,1,0.32,1)",
              }}
            />
          </span>
          <span
            className="text-[9px] font-mono tracking-[0.10em]"
            style={{ color: grouped ? "#9A6B2E" : "#C9A0B0", transition: "color 0.2s ease" }}
          >
            {lang === "zh" ? (grouped ? "分类汇总" : "详细列表") : (grouped ? "Grouped" : "Detailed")}
          </span>
        </button>
      </div>
      <div
        className="relative mb-5"
        style={{
          minHeight: "200px",
          transition: "transform 0.38s cubic-bezier(0.23,1,0.32,1)",
          transform: grouped ? "scale(1.018)" : "scale(1)",
          transformOrigin: "top center",
        }}
      >

        {/* Card 1 — Messages */}
        <div
          onMouseEnter={() => setHoveredCard(0)}
          onMouseLeave={() => setHoveredCard(null)}
          className="absolute flex flex-col cursor-pointer"
          style={{
            left: 0,
            top: "18px",
            width: "46%",
            background: "#EFF7F2",
            borderLeft: "3px solid #4A7C59",
            borderTop: "1px solid #C8E6D0",
            borderRight: "1px solid #C8E6D0",
            borderBottom: "1px solid #C8E6D0",
            borderRadius: "14px 14px 14px 6px",
            padding: "12px 13px 10px",
            boxShadow: "0 3px 16px rgba(74,124,89,0.12), 0 1px 3px rgba(74,124,89,0.06)",
            ...card0Style,
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <div
                className="relative w-6 h-6 flex items-center justify-center"
                style={{
                  background: "white",
                  border: "1px solid #C8E6D0",
                  borderRadius: "7px 7px 7px 3px",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.8)",
                }}
              >
                <MessageSquare className="w-3 h-3" style={{ color: "#4A7C59" }} />
                <span
                  className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400"
                  style={{
                    animationName: hasEntered ? "pulse-dot" : "none",
                    animationDuration: "1.8s",
                    animationTimingFunction: "ease-in-out",
                    animationIterationCount: 3,
                    animationDelay: "0.5s",
                  }}
                />
              </div>
              <span
                className="text-[9px] font-mono tracking-[0.12em] font-bold px-1.5 py-0.5"
                style={{
                  color: "#4A7C59",
                  background: "#D9E8DF",
                  borderRadius: "9999px",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -1px 0 rgba(74,124,89,0.12)",
                }}
              >
                MSG · 3
              </span>
            </div>
            <span className="text-[9px] font-mono" style={{ color: "#B0C9B8" }}>−2h</span>
          </div>
          <p className="text-sm font-semibold leading-snug mb-1" style={{ color: "#4E3340" }}>{t.home_pendingItem1}</p>
          <p className="text-[11px] leading-relaxed" style={{ color: "#6A9C7A", fontStyle: "italic" }}>{t.home_pendingItem1Sub}</p>
          <div className="mt-2 space-y-0.5">
            {[{ label: t.home_pendingItem1b, time: "昨晚" }, { label: t.home_pendingItem1c, time: "09:15" }].map((it, i) => (
              <div key={i} className="flex items-center gap-1.5 pt-1" style={{ borderTop: "1px dashed #A8C8B4" }}>
                <span className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: "#A8C8B4" }} />
                <span className="text-[10px] leading-snug truncate" style={{ color: "#6A9C7A" }}>{it.label}</span>
                <span className="text-[9px] font-mono ml-auto flex-shrink-0" style={{ color: "#B0C9B8" }}>{it.time}</span>
              </div>
            ))}
          </div>
          <div
            className="mt-2 pt-1.5 flex items-center gap-1.5"
            style={{
              borderTop: "1px dashed #A8C8B4",
              opacity: hoveredCard === 0 ? 1 : 0.45,
              transition: "opacity 0.25s ease",
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#A8C8B4" }} />
            <span className="text-[9px] font-mono" style={{ color: "#A8C8B4" }}>{lang === "zh" ? "3 条 · 待审查" : "3 items · pending"}</span>
          </div>
        </div>

        {/* Card 2 — Commitments */}
        <div
          onMouseEnter={() => setHoveredCard(1)}
          onMouseLeave={() => setHoveredCard(null)}
          className="absolute flex flex-col cursor-pointer"
          style={{
            right: "16%",
            top: 0,
            width: "34%",
            background: "#FFF4E6",
            border: "1px solid #F6D9AA",
            borderTop: "none",
            borderRadius: "10px",
            padding: "20px 12px 12px",
            boxShadow: "0 4px 18px rgba(154,107,46,0.14), 0 1px 4px rgba(154,107,46,0.08), inset 0 1px 0 rgba(255,255,255,0.5)",
            ...card1Style,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: "-1px",
              left: "-1px",
              right: "-1px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 10px",
              height: "20px",
              background: "#9A6B2E",
              borderRadius: "10px 10px 0 0",
              animation: hasEntered ? "stamp-drop 0.4s 0.55s cubic-bezier(0.23,1,0.32,1) both" : "none",
            }}
          >
            <BookmarkPlus style={{ width: "9px", height: "9px", color: "rgba(255,255,255,0.75)" }} />
            <span
              className="text-[8px] font-mono tracking-[0.18em] font-black"
              style={{
                color: "rgba(255,255,255,0.95)",
                letterSpacing: "0.15em",
                textShadow: "0 1px 0 rgba(0,0,0,0.12)",
              }}
            >
              COMMIT · 3
            </span>
            <span className="text-[8px] font-mono" style={{ color: "rgba(255,255,255,0.5)" }}>✦</span>
          </div>
          <p className="text-xs font-semibold leading-snug mb-1" style={{ color: "#4E3340" }}>{t.home_pendingItem2}</p>
          <p className="text-[10px] leading-relaxed" style={{ color: "#B8894A" }}>{t.home_pendingItem2Sub}</p>
          <div className="mt-2 space-y-0.5">
            {[{ label: t.home_pendingItem2b }, { label: t.home_pendingItem2c }].map((it, i) => (
              <div key={i} className="flex items-center gap-1 pt-1" style={{ borderTop: "1px dashed #F0CC88" }}>
                <span className="w-1 h-1 rounded-full flex-shrink-0 bg-amber-300" />
                <span className="text-[10px] leading-snug truncate" style={{ color: "#B8894A" }}>{it.label}</span>
              </div>
            ))}
          </div>
          <div
            className="mt-2 pt-1.5 flex items-center gap-1"
            style={{ borderTop: "1px dashed #F0CC88" }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            <span className="text-[9px] font-mono" style={{ color: "#C9A878" }}>{lang === "zh" ? "3 项承诺" : "3 commitments"}</span>
          </div>
        </div>

        {/* Card 3 — Media/Files */}
        <div
          onMouseEnter={() => setHoveredCard(2)}
          onMouseLeave={() => setHoveredCard(null)}
          className="absolute flex flex-col cursor-pointer"
          style={{
            right: 0,
            top: "28px",
            width: "28%",
            background: "#EFF3FB",
            border: "1px solid #C5D4EF",
            borderRadius: "10px 4px 10px 10px",
            padding: "10px 11px 11px",
            boxShadow: "0 3px 14px rgba(58,90,150,0.12), 0 1px 3px rgba(58,90,150,0.06)",
            ...card2Style,
          }}
        >
          <div className="mb-2">
            <div
              className="w-full rounded-md mb-2 flex items-center justify-center overflow-hidden"
              style={{
                height: hoveredCard === 2 ? "50px" : "36px",
                background: "#C5D4EF",
                border: "1px solid #C5D4EF",
                borderRadius: "6px",
                transition: `height 0.32s ${easing}`,
                position: "relative",
              }}
            >
              <Archive
                className="w-4 h-4"
                style={{
                  color: "#3A5A96",
                  opacity: 0.7,
                  transform: hoveredCard === 2 ? "translateY(-4px)" : "translateY(0)",
                  transition: `transform 0.32s ${easing}`,
                }}
              />
              {hoveredCard === 2 && (
                <div
                  className="absolute bottom-0 left-0 right-0 flex items-center justify-center"
                  style={{
                    height: "16px",
                    background: "rgba(58,90,150,0.12)",
                    animation: "row-fade-in 0.2s ease forwards",
                  }}
                >
                  <span className="text-[7px] font-mono" style={{ color: "#3A5A96", opacity: 0.8 }}>6 items</span>
                </div>
              )}
            </div>
            <span
              className="text-[8px] font-mono tracking-[0.12em] font-bold px-1.5 py-0.5"
              style={{
                background: "#3A5A96",
                color: "white",
                borderRadius: "4px",
                boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -1px 0 rgba(0,0,0,0.15), 0 1px 3px rgba(58,90,150,0.25)",
                letterSpacing: "0.12em",
              }}
            >
              MEDIA · 3
            </span>
          </div>
          <p className="text-[11px] font-semibold leading-snug mb-1" style={{ color: "#4E3340" }}>{t.home_pendingItem3}</p>
          <div className="space-y-0.5">
            {[{ label: t.home_pendingItem3b }, { label: t.home_pendingItem3c }].map((it, i) => (
              <div key={i} className="flex items-center gap-1" style={{ borderTop: "1px dashed #B8CCE8" }}>
                <span className="w-1 h-1 rounded-full flex-shrink-0 bg-sky-300 mt-0.5" />
                <span className="text-[9px] leading-snug truncate" style={{ color: "#6A8CC8" }}>{it.label}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1 mt-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
            <span className="text-[9px] font-mono" style={{ color: "#9AB4D8" }}>{lang === "zh" ? "3 个文件" : "3 files"}</span>
          </div>
        </div>
      </div>

      {/* Second row — 6 overlapping sticky cards */}
      <div
        style={{
          overflow: "hidden",
          maxHeight: grouped ? "0px" : "260px",
          opacity: grouped ? 0 : 1,
          transition: "max-height 0.38s cubic-bezier(0.23,1,0.32,1), opacity 0.30s ease",
          pointerEvents: grouped ? "none" : "auto",
        }}
      >
      <div className="relative" style={{ minHeight: "200px", marginTop: "-12px" }}>

        {/* ── Green group (MSG) ──────────────────────────────────────── */}

        {/* Card 3 — MSG 2nd: Telegram forward  [left: 0%, w: 28%] */}
        <div
          onMouseEnter={() => setHoveredCard(3)}
          onMouseLeave={() => setHoveredCard(null)}
          className="absolute flex flex-col cursor-pointer"
          style={{
            left: "0%",
            top: "24px",
            width: "28%",
            background: "#EFF7F2",
            borderLeft: "3px solid #4A7C59",
            borderTop: "1px solid #C8E6D0",
            borderRight: "1px solid #C8E6D0",
            borderBottom: "1px solid #C8E6D0",
            borderRadius: "6px 12px 12px 6px",
            padding: "9px 11px 8px",
            boxShadow: "0 3px 14px rgba(74,124,89,0.10), 0 1px 3px rgba(74,124,89,0.05)",
            ...card3Style,
          }}
        >
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1">
              <div className="w-4 h-4 flex items-center justify-center" style={{ background: "white", border: "1px solid #C8E6D0", borderRadius: "4px" }}>
                <MessageSquare className="w-2 h-2" style={{ color: "#4A7C59" }} />
              </div>
              <span className="text-[7px] font-mono tracking-[0.10em] font-bold px-1 py-0.5" style={{ color: "#4A7C59", background: "#D9E8DF", borderRadius: "9999px" }}>MSG · TG</span>
            </div>
            <span className="text-[7px] font-mono" style={{ color: "#B0C9B8" }}>昨晚</span>
          </div>
          <p className="text-[10px] font-semibold leading-snug mb-0.5" style={{ color: "#4E3340" }}>{t.home_pendingItem1b}</p>
          <p className="text-[9px] leading-relaxed" style={{ color: "#6A9C7A", fontStyle: "italic" }}>{t.home_pendingItem1bSub}</p>
          <div className="mt-1 pt-1 flex items-center gap-1" style={{ borderTop: "1px dashed #A8C8B4", opacity: hoveredCard === 3 ? 1 : 0.5, transition: "opacity 0.25s ease" }}>
            <span className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: "#A8C8B4" }} />
            <span className="text-[7px] font-mono" style={{ color: "#A8C8B4" }}>{lang === "zh" ? "待审查" : "pending"}</span>
          </div>
        </div>

        {/* Card 4 — MSG 3rd: Feishu messages */}
        <div
          onMouseEnter={() => setHoveredCard(4)}
          onMouseLeave={() => setHoveredCard(null)}
          className="absolute flex flex-col cursor-pointer"
          style={{
            left: "14%",
            top: "6px",
            width: "28%",
            background: "#F3FAF5",
            borderLeft: "2px solid #6DAA82",
            borderTop: "1px solid #C8E6D0",
            borderRight: "1px solid #C8E6D0",
            borderBottom: "1px solid #C8E6D0",
            borderRadius: "10px 10px 10px 4px",
            padding: "9px 10px 8px",
            boxShadow: "0 2px 10px rgba(74,124,89,0.08), 0 1px 2px rgba(74,124,89,0.04)",
            ...card4Style,
          }}
        >
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 flex-shrink-0" />
              <span className="text-[7px] font-mono tracking-[0.10em] font-bold" style={{ color: "#6DAA82" }}>MSG · FS</span>
            </div>
            <span className="text-[7px] font-mono" style={{ color: "#B0C9B8" }}>09:15</span>
          </div>
          <p className="text-[10px] font-semibold leading-snug mb-0.5" style={{ color: "#4E3340" }}>{t.home_pendingItem1c}</p>
          <p className="text-[9px] leading-relaxed" style={{ color: "#6A9C7A", fontStyle: "italic" }}>{t.home_pendingItem1cSub}</p>
        </div>

        {/* ── Amber group (COMMIT) ───────────────────────────────────── */}

        {/* Card 5 — COMMIT 2nd: advisor feedback  [left: 36%, w: 28%] */}
        <div
          onMouseEnter={() => setHoveredCard(5)}
          onMouseLeave={() => setHoveredCard(null)}
          className="absolute flex flex-col cursor-pointer"
          style={{
            left: "36%",
            top: "18px",
            width: "28%",
            background: "#FFF4E6",
            border: "1px solid #F6D9AA",
            borderTop: "none",
            borderRadius: "8px",
            padding: "17px 10px 9px",
            boxShadow: "0 3px 16px rgba(154,107,46,0.12), 0 1px 4px rgba(154,107,46,0.06)",
            ...card5Style,
          }}
        >
          <div style={{ position: "absolute", top: "-1px", left: "-1px", right: "-1px", height: "16px", background: "#B8894A", borderRadius: "8px 8px 0 0", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 8px" }}>
            <BookmarkPlus style={{ width: "7px", height: "7px", color: "rgba(255,255,255,0.75)" }} />
            <span className="text-[6px] font-mono tracking-[0.16em] font-black" style={{ color: "rgba(255,255,255,0.92)" }}>COMMIT · 2</span>
            <span className="text-[6px] font-mono" style={{ color: "rgba(255,255,255,0.45)" }}>✦</span>
          </div>
          <p className="text-[10px] font-semibold leading-snug mb-0.5" style={{ color: "#4E3340" }}>{t.home_pendingItem2b}</p>
          <p className="text-[9px] leading-relaxed" style={{ color: "#B8894A" }}>{t.home_pendingItem2bSub}</p>
          <div className="mt-1 pt-1 flex items-center gap-1" style={{ borderTop: "1px dashed #F0CC88" }}>
            <span className="w-1 h-1 rounded-full bg-amber-300 flex-shrink-0" />
            <span className="text-[7px] font-mono" style={{ color: "#C9A878" }}>{lang === "zh" ? "待确认" : "to confirm"}</span>
          </div>
        </div>

        {/* Card 6 — COMMIT 3rd: verbal promise  [left: 50%, w: 28%] */}
        <div
          onMouseEnter={() => setHoveredCard(6)}
          onMouseLeave={() => setHoveredCard(null)}
          className="absolute flex flex-col cursor-pointer"
          style={{
            left: "50%",
            top: "38px",
            width: "26%",
            background: "#FFFAF0",
            border: "1px solid #EDD8AA",
            borderRadius: "10px 6px 10px 10px",
            padding: "8px 9px 8px",
            boxShadow: "0 2px 12px rgba(154,107,46,0.10), 0 1px 3px rgba(154,107,46,0.05)",
            ...card6Style,
          }}
        >
          <div className="flex items-center gap-1 mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
            <span className="text-[7px] font-mono tracking-[0.10em] font-bold" style={{ color: "#C9A050" }}>COMMIT · 3</span>
          </div>
          <p className="text-[9px] font-semibold leading-snug mb-0.5" style={{ color: "#4E3340" }}>{t.home_pendingItem2c}</p>
          <p className="text-[8px] leading-relaxed" style={{ color: "#C9A878", fontStyle: "italic" }}>{t.home_pendingItem2cSub}</p>
        </div>

        {/* ── Blue group (MEDIA) ─────────────────────────────────────── */}

        {/* Card 7 — MEDIA 2nd: PDF document  [left: 68%, w: 28%] */}
        <div
          onMouseEnter={() => setHoveredCard(7)}
          onMouseLeave={() => setHoveredCard(null)}
          className="absolute flex flex-col cursor-pointer"
          style={{
            left: "68%",
            top: "10px",
            width: "28%",
            background: "#EFF3FB",
            border: "1px solid #C5D4EF",
            borderRadius: "4px 12px 10px 10px",
            padding: "8px 10px 8px",
            boxShadow: "0 3px 12px rgba(58,90,150,0.10), 0 1px 3px rgba(58,90,150,0.05)",
            ...card7Style,
          }}
        >
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-1">
              <div className="w-4 h-4 flex items-center justify-center" style={{ background: "#C5D4EF", borderRadius: "3px" }}>
                <Archive className="w-2 h-2" style={{ color: "#3A5A96", opacity: 0.8 }} />
              </div>
              <span className="text-[7px] font-mono tracking-[0.08em] font-bold px-1 py-0.5" style={{ background: "#3A5A96", color: "white", borderRadius: "3px" }}>PDF</span>
            </div>
            <span className="text-[7px] font-mono" style={{ color: "#9AB4D8" }}>10:30</span>
          </div>
          <p className="text-[9px] font-semibold leading-snug mb-0.5" style={{ color: "#4E3340" }}>{t.home_pendingItem3b}</p>
          <p className="text-[8px] leading-relaxed" style={{ color: "#6A8CC8", fontStyle: "italic" }}>{t.home_pendingItem3bSub}</p>
        </div>

        {/* Card 8 — MEDIA 3rd: screenshots  [left: 82%, w: 18%] — right edge at 100% */}
        <div
          onMouseEnter={() => setHoveredCard(8)}
          onMouseLeave={() => setHoveredCard(null)}
          className="absolute flex flex-col cursor-pointer"
          style={{
            left: "82%",
            top: "30px",
            width: "18%",
            background: "#F0F4FC",
            border: "1px solid #B8CAE8",
            borderRadius: "10px 4px 10px 10px",
            padding: "8px 8px 7px",
            boxShadow: "0 2px 10px rgba(58,90,150,0.08), 0 1px 2px rgba(58,90,150,0.04)",
            ...card8Style,
          }}
        >
          <div className="flex items-center gap-1 mb-1">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 flex-shrink-0" />
            <span className="text-[7px] font-mono tracking-[0.08em] font-bold" style={{ color: "#4A72B0" }}>IMG · 3</span>
          </div>
          <p className="text-[9px] font-semibold leading-snug mb-0.5" style={{ color: "#4E3340" }}>{t.home_pendingItem3c}</p>
          <p className="text-[8px] leading-relaxed" style={{ color: "#6A8CC8", fontStyle: "italic" }}>{t.home_pendingItem3cSub}</p>
          <div className="mt-1 flex items-center gap-1" style={{ opacity: hoveredCard === 8 ? 1 : 0.4, transition: "opacity 0.25s ease" }}>
            <span className="w-1 h-1 rounded-full bg-sky-300 flex-shrink-0" />
            <span className="text-[7px] font-mono" style={{ color: "#9AB4D8" }}>{lang === "zh" ? "昨天" : "ytd"}</span>
          </div>
        </div>

      </div>
      </div>

    </div>
  );
}

function LandscapeArchiveGrid({ cases, loading, t, lang, onViewCase }: {
  cases: CaseWithMemo[];
  loading: boolean;
  t: ReturnType<typeof useLang>["t"];
  lang: string;
  onViewCase: (id: string) => void;
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-32 rounded-2xl animate-pulse" style={{ background: "#F8ECF0" }} />
        ))}
      </div>
    );
  }

  if (cases.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed relative overflow-hidden" style={{ borderColor: "#F0DDE4", background: "linear-gradient(155deg, #FFFCFA 0%, #FFF7F9 100%)" }}>
        {/* Paper fiber overlay */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 22px, rgba(78,51,64,0.010) 22px, rgba(78,51,64,0.010) 23px), repeating-linear-gradient(52deg, transparent, transparent 15px, rgba(78,51,64,0.004) 15px, rgba(78,51,64,0.004) 16px)",
          pointerEvents: "none",
        }} />

        <div className="relative flex items-start gap-10 px-10 py-10">
          {/* Illustration 1 — Quill & parchment */}
          <div className="flex-none flex flex-col items-center gap-3">
            <svg width="72" height="80" viewBox="0 0 72 80" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="8" y="18" width="48" height="58" rx="5" fill="#FFFBF5" stroke="#E7C9A0" strokeWidth="1.2"/>
              <line x1="16" y1="32" x2="48" y2="32" stroke="#EDD8BE" strokeWidth="1" strokeLinecap="round"/>
              <line x1="16" y1="40" x2="44" y2="40" stroke="#EDD8BE" strokeWidth="1" strokeLinecap="round"/>
              <line x1="16" y1="48" x2="40" y2="48" stroke="#EDD8BE" strokeWidth="1" strokeLinecap="round"/>
              <line x1="16" y1="56" x2="36" y2="56" stroke="#EDD8BE" strokeWidth="1" strokeLinecap="round"/>
              <rect x="8" y="18" width="48" height="10" rx="5" fill="#F5E8D0" stroke="#E7C9A0" strokeWidth="1.2"/>
              {/* quill */}
              <path d="M58 4 C48 10 38 22 34 66" stroke="#C9A0B0" strokeWidth="1.4" strokeLinecap="round" fill="none"/>
              <path d="M58 4 C64 8 62 18 52 24 C56 14 60 10 58 4Z" fill="#E7C8D5" stroke="#C9A0B0" strokeWidth="0.8"/>
              <path d="M52 24 C50 20 54 16 58 4 C52 16 46 26 38 50" stroke="#D4A8B8" strokeWidth="0.7" strokeLinecap="round" fill="none"/>
              <circle cx="34" cy="67" r="1.5" fill="#C9A0B0" opacity="0.6"/>
            </svg>
            <span className="text-[9px] font-mono tracking-[0.12em] uppercase" style={{ color: "#D4A8B8" }}>
              {lang === "zh" ? "待记录" : "PENDING"}
            </span>
          </div>

          {/* Illustration 2 — Archive folder with seal */}
          <div className="flex-none flex flex-col items-center gap-3">
            <svg width="72" height="80" viewBox="0 0 72 80" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* folder body */}
              <rect x="6" y="22" width="60" height="46" rx="5" fill="#F5F0FA" stroke="#C5D4EF" strokeWidth="1.2"/>
              {/* folder tab */}
              <path d="M6 22 L6 14 C6 11.8 7.8 10 10 10 L28 10 C30 10 32 11.2 33 13 L36 18 L67 18 C67 18 66 22 66 22 Z" fill="#E0E8F8" stroke="#C5D4EF" strokeWidth="1.2"/>
              {/* papers inside */}
              <rect x="12" y="30" width="48" height="6" rx="2" fill="white" stroke="#D8E2F5" strokeWidth="0.8" opacity="0.9"/>
              <rect x="12" y="40" width="42" height="6" rx="2" fill="white" stroke="#D8E2F5" strokeWidth="0.8" opacity="0.7"/>
              <rect x="12" y="50" width="36" height="6" rx="2" fill="white" stroke="#D8E2F5" strokeWidth="0.8" opacity="0.5"/>
              {/* seal */}
              <circle cx="52" cy="56" r="10" fill="#EFF3FB" stroke="#3A5A96" strokeWidth="1" opacity="0.5"/>
              <circle cx="52" cy="56" r="7" fill="none" stroke="#3A5A96" strokeWidth="0.6" strokeDasharray="2 1.5" opacity="0.4"/>
              <text x="52" y="59" textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#3A5A96" opacity="0.5">LC</text>
            </svg>
            <span className="text-[9px] font-mono tracking-[0.12em] uppercase" style={{ color: "#B0C0DC" }}>
              {lang === "zh" ? "档案库" : "ARCHIVE"}
            </span>
          </div>

          {/* Illustration 3 — Council circle */}
          <div className="flex-none flex flex-col items-center gap-3">
            <svg width="72" height="80" viewBox="0 0 72 80" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* round table */}
              <ellipse cx="36" cy="52" rx="28" ry="10" fill="#FFF4E6" stroke="#F6D9AA" strokeWidth="1.2"/>
              <ellipse cx="36" cy="50" rx="28" ry="10" fill="#FFF8EE" stroke="#F6D9AA" strokeWidth="1.2"/>
              {/* seats around */}
              <circle cx="36" cy="26" r="6" fill="#FAECD2" stroke="#F6D9AA" strokeWidth="1"/>
              <circle cx="15" cy="38" r="5" fill="#FAECD2" stroke="#F6D9AA" strokeWidth="1" opacity="0.8"/>
              <circle cx="57" cy="38" r="5" fill="#FAECD2" stroke="#F6D9AA" strokeWidth="1" opacity="0.8"/>
              <circle cx="20" cy="60" r="4" fill="#FAECD2" stroke="#F6D9AA" strokeWidth="1" opacity="0.5"/>
              <circle cx="52" cy="60" r="4" fill="#FAECD2" stroke="#F6D9AA" strokeWidth="1" opacity="0.5"/>
              {/* heads */}
              <circle cx="36" cy="24" r="3" fill="#E8C88A"/>
              <circle cx="15" cy="36" r="2.5" fill="#E8C88A" opacity="0.8"/>
              <circle cx="57" cy="36" r="2.5" fill="#E8C88A" opacity="0.8"/>
              {/* center gavel */}
              <rect x="32" y="47" width="8" height="3" rx="1.5" fill="#9A6B2E" opacity="0.4"/>
              <rect x="30" y="45" width="4" height="7" rx="1" fill="#9A6B2E" opacity="0.3" transform="rotate(-30 30 45)"/>
            </svg>
            <span className="text-[9px] font-mono tracking-[0.12em] uppercase" style={{ color: "#C9B080" }}>
              {lang === "zh" ? "未召集" : "NO COUNCIL"}
            </span>
          </div>

          {/* Text block */}
          <div className="flex-1 flex flex-col justify-center pt-4">
            <p className="text-base font-semibold mb-1.5" style={{ color: "#8E6B79" }}>{t.home_empty}</p>
            <p className="text-xs leading-relaxed" style={{ color: "#C9A0B0" }}>{t.home_emptyDesc}</p>
            <div style={{
              marginTop: "16px",
              paddingTop: "12px",
              borderTop: "1px dashed rgba(78,51,64,0.08)",
            }}>
              <span className="text-[9px] font-mono tracking-[0.15em] uppercase" style={{ color: "#DCC9D0" }}>
                {lang === "zh" ? "议事台 · 第一届" : "LIFE COUNCIL · SESSION I"}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      {cases.map((c) => (
        <RichCaseCard key={c.id} c={c} onClick={() => onViewCase(c.id)} t={t} lang={lang} />
      ))}
    </div>
  );
}

export function HomePage({ onNewCouncil, onOpenDecisionGate, onViewCase }: HomePageProps) {
  const { layout } = useLayout();
  return layout === "landscape"
    ? <LandscapeLayout onNewCouncil={onNewCouncil} onOpenDecisionGate={onOpenDecisionGate} onViewCase={onViewCase} />
    : <PortraitLayout onNewCouncil={onNewCouncil} onOpenDecisionGate={onOpenDecisionGate} onViewCase={onViewCase} />;
}
