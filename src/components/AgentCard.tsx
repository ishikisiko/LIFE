import { useState } from "react";
import { ChevronDown, ChevronUp, Loader2, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { useLang } from "../lib/LanguageContext";
import type { AgentOpinion, AgentStatus } from "../lib/types";

const AGENT_ICONS: Record<string, string> = {
  reality_mirror: "🔎",
  commitment_officer: "⚖️",
  future_proxy: "🔭",
  pitch_war_room: "⚡",
  negotiation_envoy: "🤝",
  semester_rebuilder: "📚",
  conflict_repair_envoy: "🕊️",
  strategic_envoy: "♟️",
};

interface AgentColorSet {
  bg: string;
  border: string;
  badgeBg: string;
  badgeText: string;
  accentStripe: string;
  glowAnim: string;
}

const AGENT_COLORS: Record<string, AgentColorSet> = {
  reality_mirror: {
    bg: "#EFF7F2",
    border: "#C8E6D0",
    badgeBg: "#D9E8DF",
    badgeText: "#4A7C59",
    accentStripe: "#4A7C59",
    glowAnim: "seat-glow-green 2.2s ease-in-out infinite",
  },
  commitment_officer: {
    bg: "#FFF4E6",
    border: "#F6D9AA",
    badgeBg: "#FAECD2",
    badgeText: "#9A6B2E",
    accentStripe: "#9A6B2E",
    glowAnim: "seat-glow-amber 2.2s ease-in-out infinite",
  },
  future_proxy: {
    bg: "#EFF3FB",
    border: "#C5D4EF",
    badgeBg: "#D6E0F5",
    badgeText: "#3A5A96",
    accentStripe: "#3A5A96",
    glowAnim: "seat-glow-blue 2.2s ease-in-out infinite",
  },
};

const DEFAULT_ENVOY_COLORS: AgentColorSet = {
  bg: "#FFF4E6",
  border: "#F6D9AA",
  badgeBg: "#FAECD2",
  badgeText: "#9A6B2E",
  accentStripe: "#9A6B2E",
  glowAnim: "seat-glow-amber 2.2s ease-in-out infinite",
};

const DEFAULT_COLORS: AgentColorSet = {
  bg: "white",
  border: "#F0DDE4",
  badgeBg: "#F0DDE4",
  badgeText: "#8E6B79",
  accentStripe: "#E7A3B7",
  glowAnim: "seat-glow-pink 2.2s ease-in-out infinite",
};

interface AgentCardProps {
  agent: AgentOpinion;
  isEnvoy?: boolean;
}

export function AgentCard({ agent, isEnvoy = false }: AgentCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { t } = useLang();
  const icon = AGENT_ICONS[agent.agent_name] || "✦";

  const agentStyle = AGENT_COLORS[agent.agent_name] || (isEnvoy ? DEFAULT_ENVOY_COLORS : DEFAULT_COLORS);

  const isRunning = agent.status === "running";

  const statusColor: Record<AgentStatus, string> = {
    pending: "#C9A0B0",
    running: agentStyle.badgeText,
    done: "#4A7C59",
    error: "#B03A3A",
  };

  const statusLabel =
    agent.status === "pending" ? t.agentStatus_pending :
    agent.status === "running" ? t.agentStatus_running :
    agent.status === "done" ? t.agentStatus_done :
    t.agentStatus_error;

  const StatusIcon = agent.status === "pending" ? Clock :
    agent.status === "running" ? Loader2 :
    agent.status === "done" ? CheckCircle2 :
    AlertCircle;

  const [labelCn, labelEn] = agent.agent_label.split(" / ");

  return (
    <div
      className="overflow-hidden transition-all duration-300"
      style={{
        background: agentStyle.bg,
        borderRadius: "14px 14px 12px 12px",
        border: `1px solid ${agentStyle.border}`,
        animation: isRunning ? agentStyle.glowAnim : undefined,
        boxShadow: isRunning
          ? undefined
          : "0 1px 3px rgba(78,51,64,0.04), 0 4px 14px rgba(78,51,64,0.06)",
      }}
    >
      <div
        style={{
          height: "3px",
          background: isRunning
            ? `linear-gradient(to right, ${agentStyle.accentStripe}, ${agentStyle.badgeBg}, ${agentStyle.accentStripe})`
            : agentStyle.accentStripe,
          opacity: isRunning ? 1 : 0.55,
          backgroundSize: isRunning ? "200% 100%" : undefined,
          animation: isRunning ? "shimmer 1.8s ease-in-out infinite" : undefined,
        }}
      />

      <div className="flex items-center gap-3 px-4 py-3.5">
        <div
          className="w-9 h-9 flex items-center justify-center text-base flex-shrink-0"
          style={{
            background: agentStyle.badgeBg,
            borderRadius: "10px 10px 10px 4px",
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.5), 0 1px 3px rgba(78,51,64,0.08)`,
          }}
        >
          {icon}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm" style={{ color: "#4E3340" }}>{labelCn}</span>
            {isEnvoy && (
              <span
                className="text-[10px] px-1.5 py-0.5 font-semibold chip-cut-br"
                style={{ background: agentStyle.badgeBg, color: agentStyle.badgeText }}
              >
                {t.envoyBadge}
              </span>
            )}
          </div>
          <div className="text-[11px] mt-0.5" style={{ color: "#C9A0B0" }}>{labelEn}</div>
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0" style={{ color: statusColor[agent.status] }}>
          <StatusIcon className={`w-4 h-4 ${isRunning ? "animate-spin" : ""}`} />
          <span className="text-xs font-medium">{statusLabel}</span>
        </div>

        {agent.status === "done" && agent.output_json && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="ml-1 flex-shrink-0 transition-colors"
            style={{ color: "#C9A0B0" }}
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        )}
      </div>

      {isRunning && (
        <div className="px-4 pb-3.5">
          <div className="h-px overflow-hidden" style={{ background: agentStyle.border }}>
            <div
              className="h-full animate-pulse"
              style={{
                width: "70%",
                background: `linear-gradient(to right, transparent, ${agentStyle.accentStripe}, transparent)`,
              }}
            />
          </div>
        </div>
      )}

      {expanded && agent.output_json && (
        <div
          className="px-4 pb-4 pt-3"
          style={{
            borderTop: `1px solid ${agentStyle.border}`,
            background: `linear-gradient(to bottom, ${agentStyle.bg}, white)`,
          }}
        >
          <AgentOutputDetail output={agent.output_json} agentName={agent.agent_name} />
        </div>
      )}
    </div>
  );
}

function AgentOutputDetail({ output, agentName }: { output: AgentOpinion["output_json"]; agentName: string }) {
  const { t } = useLang();
  if (!output) return null;

  if (agentName === "reality_mirror") {
    const o = output as import("../lib/types").RealityMirrorOutput;
    return (
      <div className="space-y-3 text-sm">
        <p className="text-sm leading-relaxed italic" style={{ color: "#8E6B79" }}>{o.summary}</p>
        {o.confirmed_facts?.length > 0 && (
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-1.5" style={{ color: "#C9A0B0" }}>{t.agent_confirmedFacts}</div>
            <ul className="space-y-1">
              {o.confirmed_facts.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-sm" style={{ color: "#4E3340" }}>
                  <span className="flex-shrink-0 mt-0.5 font-bold" style={{ color: "#4A7C59" }}>✓</span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        )}
        {o.risk_signals?.length > 0 && (
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-1.5" style={{ color: "#C9A0B0" }}>{t.agent_riskSignals}</div>
            <ul className="space-y-1">
              {o.risk_signals.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-sm" style={{ color: "#9A6B2E" }}>
                  <span className="flex-shrink-0 mt-0.5">⚠</span>
                  {r}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  if (agentName === "commitment_officer") {
    const o = output as import("../lib/types").CommitmentOfficerOutput;
    return (
      <div className="space-y-3 text-sm">
        <p className="text-sm leading-relaxed italic" style={{ color: "#8E6B79" }}>{o.summary}</p>
        {o.low_value_to_cut?.length > 0 && (
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-1.5" style={{ color: "#C9A0B0" }}>{t.agent_cutRecommendation}</div>
            <ul className="space-y-1">
              {o.low_value_to_cut.map((c, i) => (
                <li key={i} className="flex items-start gap-2 text-sm" style={{ color: "#B03A3A" }}>
                  <span className="flex-shrink-0 mt-0.5">✕</span>
                  {c}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  if (agentName === "future_proxy") {
    const o = output as import("../lib/types").FutureProxyOutput;
    return (
      <div className="space-y-3 text-sm">
        <p className="text-sm leading-relaxed italic" style={{ color: "#8E6B79" }}>{o.summary}</p>
        <div className="text-xs" style={{ color: "#C9A0B0" }}>
          {t.agent_recommendedPath}:{" "}
          <span className="font-semibold" style={{ color: "#4A7C59" }}>
            {t.agent_pathLabel(o.dominant_path?.toUpperCase() ?? "")}
          </span>
        </div>
      </div>
    );
  }

  const o = output as import("../lib/types").EnvoyOutput;
  return (
    <div className="space-y-3 text-sm">
      <p className="text-sm leading-relaxed italic" style={{ color: "#8E6B79" }}>{o.summary}</p>
      {o.minimum_winning_move && (
        <div
          className="p-3"
          style={{
            borderRadius: "8px 8px 8px 3px",
            borderLeft: "3px solid #F6D9AA",
            background: "#FFF4E6",
          }}
        >
          <div className="text-[10px] font-semibold uppercase tracking-[0.1em] mb-1" style={{ color: "#9A6B2E" }}>{t.agent_minWin}</div>
          <p className="text-sm" style={{ color: "#4E3340" }}>{o.minimum_winning_move}</p>
        </div>
      )}
    </div>
  );
}
