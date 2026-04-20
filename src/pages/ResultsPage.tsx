import { ArrowLeft, Feather, RefreshCw, BookOpen } from "lucide-react";
import { useCouncil, useDecisionMemo } from "../lib/hooks";
import { useLang, LangToggle } from "../lib/LanguageContext";
import { CaseStatusBadge } from "../components/CaseStatusBadge";
import { DecisionMemoView } from "../components/DecisionMemoView";
import { AgentCard } from "../components/AgentCard";

const ENVOY_AGENT_NAMES = new Set([
  "pitch_war_room",
  "negotiation_envoy",
  "semester_rebuilder",
  "conflict_repair_envoy",
  "strategic_envoy",
]);

interface ResultsPageProps {
  caseId: string;
  onBack: () => void;
  onNewCouncil: () => void;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric", month: "long", day: "numeric",
  });
}

export function ResultsPage({ caseId, onBack, onNewCouncil }: ResultsPageProps) {
  const { councilCase, agents } = useCouncil(caseId);
  const { memo, loading: memoLoading } = useDecisionMemo(caseId);
  const { t, lang } = useLang();

  const residentAgents = agents.filter((a) => !ENVOY_AGENT_NAMES.has(a.agent_name));
  const envoy = agents.find((a) => ENVOY_AGENT_NAMES.has(a.agent_name));

  return (
    <div className="min-h-screen" style={{ background: "#FFF7FA" }}>
      <div className="max-w-2xl mx-auto px-4 pb-20">
        <div className="pt-8 pb-6 flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-8 h-8 rounded-xl border flex items-center justify-center transition-all"
            style={{ borderColor: "#F0DDE4", background: "white", color: "#8E6B79" }}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex-1 min-w-0">
            {councilCase ? (
              <>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-sm font-semibold truncate"
                    style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>
                    {councilCase.title}
                  </h1>
                  <CaseStatusBadge status={councilCase.status} size="sm" />
                </div>
                <p className="text-xs mt-0.5" style={{ color: "#C9A0B0" }}>{formatDate(councilCase.created_at)}</p>
              </>
            ) : (
              <div className="h-4 w-40 rounded animate-pulse" style={{ background: "#F0DDE4" }} />
            )}
          </div>
          <LangToggle />
        </div>

        <div className="mb-8 rounded-2xl border overflow-hidden" style={{ borderColor: "#F0DDE4", background: "white", boxShadow: "0 2px 12px rgba(78,51,64,0.05)" }}>
          <div className="flex items-center gap-3 px-5 py-4 border-b" style={{ borderColor: "#F8ECF0" }}>
            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: "#F6C8D4", border: "1px solid #E7A3B7" }}>
              <Feather className="w-4 h-4" style={{ color: "#4E3340" }} />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-sm font-semibold" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>{t.results_memoTitle}</h2>
              <p className="text-xs" style={{ color: "#C9A0B0" }}>{lang === "zh" ? "议会决策纪要" : "Council Decision Memo"}</p>
            </div>
          </div>
          <div className="px-5 py-4 grid grid-cols-3 gap-3">
            {councilCase && [
              { label: t.results_optionA, value: councilCase.option_a, key: "a" },
              { label: t.results_optionB, value: councilCase.option_b, key: "b" },
              { label: t.results_optionC, value: councilCase.option_c || "—", key: "c" },
            ].map((opt) => {
              const isChosen = memo?.recommendation?.chosen_option === opt.key;
              return (
                <div
                  key={opt.key}
                  className="rounded-xl p-2.5 border transition-all"
                  style={isChosen
                    ? { borderColor: "#C8E6D0", background: "#EFF7F2" }
                    : { borderColor: "#F0DDE4", background: "#FFF7FA" }}
                >
                  <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-1" style={{ color: "#C9A0B0" }}>{opt.label}</div>
                  <div className="text-xs leading-snug" style={{ color: "#4E3340" }}>{opt.value}</div>
                  {isChosen && (
                    <div className="mt-1.5 text-[10px] font-bold" style={{ color: "#4A7C59" }}>{t.results_verdict}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {memoLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-2xl animate-pulse" style={{ height: i === 1 ? "160px" : "120px", background: "#F8ECF0" }} />
            ))}
          </div>
        ) : memo ? (
          <DecisionMemoView
            memo={memo}
            caseData={councilCase ? {
              title: councilCase.title,
              option_a: councilCase.option_a,
              option_b: councilCase.option_b,
              option_c: councilCase.option_c,
            } : undefined}
          />
        ) : (
          <div className="rounded-2xl border p-10 text-center" style={{ borderColor: "#F0DDE4" }}>
            <div className="text-2xl mb-3">⏳</div>
            <p className="text-sm" style={{ color: "#8E6B79" }}>{t.results_memoLoading}</p>
          </div>
        )}

        {agents.length > 0 && (
          <div className="mt-8">
            <div className="text-[10px] font-semibold uppercase tracking-[0.15em] mb-3 flex items-center gap-2" style={{ color: "#C9A0B0" }}>
              <BookOpen className="w-3.5 h-3.5" />
              {t.results_opinions}
            </div>
            <div className="space-y-5">
              <div className="space-y-2.5">
                {residentAgents.map((agent) => (
                  <AgentCard key={agent.id} agent={agent} />
                ))}
              </div>
              {envoy && <AgentCard agent={envoy} isEnvoy />}
            </div>
          </div>
        )}

        <div className="mt-10 pt-6 border-t flex flex-col sm:flex-row gap-3" style={{ borderColor: "#F0DDE4" }}>
          <button
            onClick={onNewCouncil}
            className="flex-1 font-bold py-3 rounded-2xl transition-all text-sm flex items-center justify-center gap-2"
            style={{ background: "#4E3340", color: "#FFF7FA" }}
          >
            <Feather className="w-4 h-4" />
            {t.results_newCouncil}
          </button>
          <button
            onClick={onBack}
            className="flex-1 border font-medium py-3 rounded-2xl transition-all text-sm flex items-center justify-center gap-2"
            style={{ borderColor: "#F0DDE4", background: "white", color: "#8E6B79" }}
          >
            <RefreshCw className="w-4 h-4" />
            {t.results_returnHistory}
          </button>
        </div>
      </div>
    </div>
  );
}
