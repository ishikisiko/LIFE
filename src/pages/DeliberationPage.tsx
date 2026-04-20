import { useEffect } from "react";
import { ArrowLeft, CheckCircle2, Feather } from "lucide-react";
import { useCouncil } from "../lib/hooks";
import { useLang, LangToggle } from "../lib/LanguageContext";
import { AgentCard } from "../components/AgentCard";
import { CaseStatusBadge } from "../components/CaseStatusBadge";
import type { AgentOpinion } from "../lib/types";

const ENVOY_AGENT_NAMES = new Set([
  "pitch_war_room",
  "negotiation_envoy",
  "semester_rebuilder",
  "conflict_repair_envoy",
  "strategic_envoy",
]);

interface DeliberationPageProps {
  caseId: string;
  onBack: () => void;
  onCompleted: (caseId: string) => void;
}

export function DeliberationPage({ caseId, onBack, onCompleted }: DeliberationPageProps) {
  const { councilCase, agents, loading } = useCouncil(caseId);
  const { t, lang } = useLang();

  const DELIBERATION_MESSAGES = [
    t.deliberation_msg0,
    t.deliberation_msg1,
    t.deliberation_msg2,
    t.deliberation_msg3,
    t.deliberation_msg4,
    t.deliberation_msg5,
  ];

  useEffect(() => {
    if (councilCase?.status === "completed") {
      const timer = setTimeout(() => onCompleted(caseId), 1200);
      return () => clearTimeout(timer);
    }
  }, [councilCase?.status, caseId, onCompleted]);

  const residentAgents = agents.filter((a) => !ENVOY_AGENT_NAMES.has(a.agent_name));
  const envoy = agents.find((a) => ENVOY_AGENT_NAMES.has(a.agent_name));

  const doneCount = agents.filter((a) => a.status === "done").length;
  const totalCount = agents.length;
  const progressPct = totalCount > 0 ? (doneCount / totalCount) * 100 : 0;

  const messageIndex = Math.min(doneCount, DELIBERATION_MESSAGES.length - 1);
  const currentMessage = DELIBERATION_MESSAGES[messageIndex];

  const isCompleted = councilCase?.status === "completed";
  const isError = councilCase?.status === "error";

  return (
    <div className="min-h-screen" style={{ background: "#FFF7FA" }}>
      <div className="max-w-xl mx-auto px-4 pb-20">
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
                <div className="flex items-center gap-2">
                  <h1 className="text-sm font-semibold truncate" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>{councilCase.title}</h1>
                  <CaseStatusBadge status={councilCase.status} size="sm" />
                </div>
                <p className="text-xs mt-0.5" style={{ color: "#C9A0B0" }}>{t.deliberation_title}</p>
              </>
            ) : (
              <div className="h-4 w-40 rounded animate-pulse" style={{ background: "#F0DDE4" }} />
            )}
          </div>
          <LangToggle />
        </div>

        <div className="mb-8">
          {isCompleted ? (
            <div className="rounded-2xl border p-6 text-center" style={{ borderColor: "#C8E6D0", background: "#EFF7F2" }}>
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: "#D9E8DF", border: "1px solid #C8E6D0" }}>
                <CheckCircle2 className="w-7 h-7" style={{ color: "#4A7C59" }} />
              </div>
              <h2 className="text-lg font-bold mb-1" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>{t.deliberation_completed}</h2>
              <p className="text-sm" style={{ color: "#4A7C59" }}>{t.deliberation_completedDesc}</p>
            </div>
          ) : isError ? (
            <div className="rounded-2xl border p-6 text-center" style={{ borderColor: "#F5B0B0", background: "#FFF0F0" }}>
              <div className="text-3xl mb-3">⚠️</div>
              <h2 className="text-lg font-bold mb-1" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>{t.deliberation_error}</h2>
              <p className="text-sm mb-4" style={{ color: "#8E6B79" }}>{t.deliberation_errorDesc}</p>
              <button
                onClick={onBack}
                className="text-sm font-medium transition-colors"
                style={{ color: "#E7A3B7" }}
              >
                {t.deliberation_returnHome}
              </button>
            </div>
          ) : (
            <div
              className="p-6"
              style={{
                background: "white",
                borderRadius: "16px 4px 16px 16px",
                border: "1px solid rgba(78,51,64,0.08)",
                borderTop: "3px solid #E7A3B7",
                boxShadow: "0 1px 2px rgba(78,51,64,0.04), 0 4px 16px rgba(78,51,64,0.07)",
              }}
            >
              <div className="flex items-center gap-3 mb-5">
                <div
                  className="w-10 h-10 flex items-center justify-center flex-shrink-0"
                  style={{
                    background: "#F6C8D4",
                    border: "1px solid #E7A3B7",
                    borderRadius: "10px 10px 10px 4px",
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.5)",
                  }}
                >
                  <Feather className="w-5 h-5" style={{ color: "#4E3340" }} />
                </div>
                <div>
                  <h2 className="text-base font-bold" style={{ color: "#4E3340", fontFamily: "'Lora', Georgia, serif" }}>{t.deliberation_heading}</h2>
                  <p className="text-xs mt-0.5" style={{ color: "#E7A3B7" }}>{currentMessage}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs mb-1" style={{ color: "#C9A0B0" }}>
                  <span>{t.deliberation_progress}</span>
                  <span>{t.deliberation_progressCount(doneCount, totalCount)}</span>
                </div>
                <div className="h-1 rounded-full overflow-hidden" style={{ background: "#F0DDE4" }}>
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${loading ? 5 : progressPct}%`,
                      background: "linear-gradient(to right, #E7A3B7, #F6C8D4)",
                    }}
                  />
                </div>
              </div>

              <div className="mt-5 pt-4 border-t grid grid-cols-3 gap-2.5" style={{ borderColor: "#F0DDE4" }}>
                {[
                  { label: lang === "zh" ? "事实席位" : "Facts", color: "#4A7C59", bg: "#EFF7F2", badgeBg: "#D9E8DF", border: "#C8E6D0", icon: "🔎", status: residentAgents.find(a => a.agent_name === "reality_mirror")?.status },
                  { label: lang === "zh" ? "承诺席位" : "Commitments", color: "#9A6B2E", bg: "#FFF4E6", badgeBg: "#FAECD2", border: "#F6D9AA", icon: "⚖️", status: residentAgents.find(a => a.agent_name === "commitment_officer")?.status },
                  { label: lang === "zh" ? "未来席位" : "Future", color: "#3A5A96", bg: "#EFF3FB", badgeBg: "#D6E0F5", border: "#C5D4EF", icon: "🔭", status: residentAgents.find(a => a.agent_name === "future_proxy")?.status },
                ].map((seat) => (
                  <div
                    key={seat.label}
                    className="p-2.5 text-center"
                    style={{
                      background: seat.bg,
                      borderRadius: "12px 12px 10px 10px",
                      border: `1px solid ${seat.border}`,
                      borderTop: `3px solid ${seat.color}44`,
                      boxShadow: "0 2px 8px rgba(78,51,64,0.06), 0 6px 20px rgba(78,51,64,0.04), inset 0 1px 0 rgba(255,255,255,0.5)",
                    }}
                  >
                    <div
                      className="w-7 h-7 flex items-center justify-center text-base mx-auto mb-1.5"
                      style={{
                        background: seat.badgeBg,
                        borderRadius: "8px 8px 8px 3px",
                        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.5)`,
                      }}
                    >
                      {seat.icon}
                    </div>
                    <div className="text-[10px] font-semibold leading-tight" style={{ color: seat.color }}>{seat.label}</div>
                    {seat.status && (
                      <div
                        className="mt-1 text-[9px] font-medium px-1.5 py-0.5 mx-auto w-fit"
                        style={{
                          color: seat.color,
                          background: seat.badgeBg,
                          borderRadius: "9999px",
                          opacity: seat.status === "done" ? 1 : 0.75,
                        }}
                      >
                        {seat.status === "done" ? (lang === "zh" ? "完成" : "Done") :
                         seat.status === "running" ? (lang === "zh" ? "审议中" : "Active") :
                         (lang === "zh" ? "等待" : "Pending")}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {!loading && agents.length === 0 && !isCompleted && (
          <div className="space-y-2.5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-16 rounded-2xl animate-pulse" style={{ background: "#F8ECF0" }} />
            ))}
          </div>
        )}

        {agents.length > 0 && (
          <div className="space-y-5">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.15em] mb-3" style={{ color: "#C9A0B0" }}>{t.deliberation_residentSeats}</div>
              <div className="space-y-2.5">
                {residentAgents.map((agent: AgentOpinion) => (
                  <AgentCard key={agent.id} agent={agent} />
                ))}
              </div>
            </div>

            {envoy && (
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.15em] mb-3" style={{ color: "#C9A0B0" }}>{t.deliberation_envoySection}</div>
                <AgentCard agent={envoy} isEnvoy />
              </div>
            )}
          </div>
        )}

        {isCompleted && (
          <div className="mt-6">
            <button
              onClick={() => onCompleted(caseId)}
              className="w-full font-bold py-3.5 rounded-2xl transition-all text-sm flex items-center justify-center gap-2"
              style={{ background: "#4E3340", color: "#FFF7FA" }}
            >
              <CheckCircle2 className="w-4 h-4" />
              {t.deliberation_viewMemo}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
