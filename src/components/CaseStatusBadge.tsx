import { useLang } from "../lib/LanguageContext";
import type { CaseStatus } from "../lib/types";

interface StatusConfig {
  bg: string;
  text: string;
  border: string;
  dot: string;
  pulse?: boolean;
}

const STATUS_CONFIG: Record<CaseStatus, StatusConfig> = {
  submitted: {
    bg: "#F8ECF2",
    text: "#8E6B79",
    border: "#E7CEDD",
    dot: "#C9A0B0",
  },
  deliberating: {
    bg: "#FFF0D6",
    text: "#9A6B2E",
    border: "#F0CC88",
    dot: "#F6A623",
    pulse: true,
  },
  completed: {
    bg: "#E6F4EC",
    text: "#4A7C59",
    border: "#B8DFC4",
    dot: "#4A7C59",
  },
  error: {
    bg: "#FFF0F0",
    text: "#B03A3A",
    border: "#F0AAAA",
    dot: "#B03A3A",
  },
};

interface CaseStatusBadgeProps {
  status: CaseStatus;
  size?: "sm" | "md";
}

export function CaseStatusBadge({ status, size = "md" }: CaseStatusBadgeProps) {
  const { t } = useLang();
  const cfg = STATUS_CONFIG[status];

  const label =
    status === "submitted" ? t.status_submitted :
    status === "deliberating" ? t.status_deliberating :
    status === "completed" ? t.status_completed :
    t.status_error;

  const sizeClass = size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-semibold ${sizeClass}`}
      style={{
        background: cfg.bg,
        color: cfg.text,
        border: `1px solid ${cfg.border}`,
        borderRadius: "9999px",
        letterSpacing: "0.02em",
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.50), 0 1px 3px rgba(78,51,64,0.08)`,
      }}
    >
      <span
        className={`flex-shrink-0 rounded-full ${cfg.pulse ? "animate-pulse" : ""}`}
        style={{
          width: size === "sm" ? "5px" : "6px",
          height: size === "sm" ? "5px" : "6px",
          background: cfg.dot,
          boxShadow: `0 0 0 2px ${cfg.bg}`,
        }}
      />
      {label}
    </span>
  );
}
