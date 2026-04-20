import { useEffect, useRef } from "react";
import type { SeatData, SeatId, SeatStatus } from "./types";

interface SeatPanelProps {
  data: SeatData;
  visible: boolean;
  isActive: boolean;
  isDelegate?: boolean;
  enterDelay?: number;
  lang: "zh" | "en";
}

const SEAT_THEME = {
  reality: {
    accentColor: "#9FB6AA",
    accentBg: "rgba(159,182,170,0.08)",
    accentBorder: "rgba(159,182,170,0.18)",
    topBorder: "rgba(159,182,170,0.5)",
    dotColor: "#9FB6AA",
    labelColor: "rgba(159,182,170,0.65)",
    highlightBg: "rgba(159,182,170,0.06)",
  },
  commitment: {
    accentColor: "#C49252",
    accentBg: "rgba(196,146,82,0.09)",
    accentBorder: "rgba(196,146,82,0.22)",
    topBorder: "rgba(196,146,82,0.55)",
    dotColor: "#C49252",
    labelColor: "rgba(196,146,82,0.65)",
    highlightBg: "rgba(196,146,82,0.07)",
  },
  future: {
    accentColor: "#B7B2D9",
    accentBg: "rgba(183,178,217,0.07)",
    accentBorder: "rgba(183,178,217,0.15)",
    topBorder: "rgba(183,178,217,0.4)",
    dotColor: "#B7B2D9",
    labelColor: "rgba(183,178,217,0.6)",
    highlightBg: "rgba(183,178,217,0.06)",
  },
  delegate: {
    accentColor: "#C4A96B",
    accentBg: "rgba(196,169,107,0.08)",
    accentBorder: "rgba(196,169,107,0.2)",
    topBorder: "rgba(196,169,107,0.45)",
    dotColor: "#C4A96B",
    labelColor: "rgba(196,169,107,0.65)",
    highlightBg: "rgba(196,169,107,0.07)",
  },
};

const STATUS_LABELS = {
  zh: {
    idle: "等待发言",
    analyzing: "陈述中",
    done: "意见已归档",
  },
  en: {
    idle: "awaiting floor",
    analyzing: "speaking",
    done: "archived",
  },
} as const satisfies Record<"zh" | "en", Record<SeatStatus, string>>;

const SEAT_TILT: Record<SeatId, string> = {
  reality: "perspective(800px) rotateY(4deg) rotateX(1deg)",
  commitment: "perspective(800px) rotateY(-5deg) rotateX(1.5deg)",
  future: "perspective(1000px) rotateY(-2.5deg) rotateX(0.5deg)",
  delegate: "perspective(900px) rotateY(-2deg) rotateX(1deg)",
};

const SEAT_TILT_ORIGIN: Record<SeatId, string> = {
  reality: "100% 30%",
  commitment: "0% 30%",
  future: "0% 40%",
  delegate: "0% 30%",
};

export function SeatPanel({
  data,
  visible,
  isActive,
  isDelegate = false,
  enterDelay = 0,
  lang,
}: SeatPanelProps) {
  const theme = SEAT_THEME[data.id];
  const panelRef = useRef<HTMLDivElement>(null);
  const tilt = SEAT_TILT[data.id];
  const tiltOrigin = SEAT_TILT_ORIGIN[data.id];

  const activeTilt = tilt;
  const idleTilt = tilt;
  const statusLabels = STATUS_LABELS[lang];
  const delegateBadge = lang === "zh" ? "外部函件" : "external memo";
  const delegateTitle = lang === "zh" ? "临时特派员" : "temporary envoy";

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const timeout = setTimeout(() => {
      const baseOpacity = isActive ? "1" : "0.65";
      el.style.opacity = visible ? baseOpacity : "0";
      el.style.transform = visible
        ? idleTilt
        : `${idleTilt} translateY(18px) scale(0.97)`;
    }, enterDelay);
    return () => clearTimeout(timeout);
  }, [visible, isActive, enterDelay, idleTilt]);

  useEffect(() => {
    const el = panelRef.current;
    if (!el || !visible) return;
    el.style.opacity = isActive ? "1" : data.status === "done" ? "0.75" : "0.55";
    el.style.transform = isActive ? activeTilt : idleTilt;
  }, [isActive, data.status, visible, activeTilt, idleTilt]);

  const showInsights = data.status === "analyzing" || data.status === "done";

  if (isDelegate) {
    return (
      <div
        ref={panelRef}
        style={{
          transition: "opacity 0.65s ease, transform 0.65s cubic-bezier(0.22,1,0.36,1)",
          opacity: 0,
          transform: `${idleTilt} translateY(18px) scale(0.97)`,
          transformOrigin: tiltOrigin,
        }}
      >
        <div
          style={{
            background: "#3A2D34",
            border: `1px solid ${theme.accentBorder}`,
            borderLeft: `3px solid ${theme.topBorder}`,
            borderRadius: "4px 6px 6px 4px",
            padding: "16px 18px",
            position: "relative",
            overflow: "hidden",
            clipPath: "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)",
            boxShadow: "0 2px 24px rgba(0,0,0,0.3)",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: "14px",
              height: "14px",
              background: `linear-gradient(225deg, ${theme.accentBorder} 50%, transparent 50%)`,
            }}
          />

          <div
            style={{
              fontSize: "8px",
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: theme.labelColor,
              marginBottom: "10px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <span
              style={{
                display: "inline-block",
                padding: "2px 6px",
                background: theme.accentBg,
                border: `1px solid ${theme.accentBorder}`,
                borderRadius: "2px",
                fontSize: "7.5px",
                letterSpacing: "0.1em",
              }}
            >
              {delegateBadge}
            </span>
            {delegateTitle}
          </div>

          <div style={{ marginBottom: "10px" }}>
            <div
              style={{
                fontSize: "13px",
                fontWeight: 600,
                color: "#F0EAE8",
                marginBottom: "3px",
                fontFamily: "'Lora', Georgia, serif",
              }}
            >
              {data.title}
            </div>
            <div style={{ fontSize: "10.5px", color: "rgba(203,188,193,0.45)" }}>
              {data.subtitle}
            </div>
          </div>

          <StatusBadge status={data.status} theme={theme} statusLabels={statusLabels} />

          {showInsights && (
            <div style={{ marginTop: "12px" }}>
              {data.insights.map((insight, i) => (
                <InsightRow
                  key={insight.id}
                  text={insight.text}
                  theme={theme}
                  delay={i * 220}
                  visible={showInsights}
                />
              ))}
              {data.highlight && (
                <div
                  style={{
                    marginTop: "10px",
                    padding: "9px 11px",
                    background: theme.highlightBg,
                    border: `1px solid ${theme.accentBorder}`,
                    borderRadius: "3px",
                    fontSize: "11px",
                    color: theme.accentColor,
                    lineHeight: "1.6",
                    fontStyle: "italic",
                  }}
                >
                  {data.highlight}
                </div>
              )}
            </div>
          )}

          {data.footer && data.status === "done" && (
            <div
              style={{
                marginTop: "10px",
                paddingTop: "8px",
                borderTop: "1px solid rgba(255,255,255,0.05)",
                fontSize: "9px",
                color: "rgba(203,188,193,0.3)",
                letterSpacing: "0.03em",
              }}
            >
              {data.footer}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (data.id === "reality") {
    return (
      <RealitySeatPanel
        data={data}
        theme={theme}
        panelRef={panelRef}
        tilt={tilt}
        tiltOrigin={tiltOrigin}
        isActive={isActive}
        showInsights={showInsights}
        lang={lang}
      />
    );
  }

  if (data.id === "commitment") {
    return (
      <CommitmentSeatPanel
        data={data}
        theme={theme}
        panelRef={panelRef}
        tilt={tilt}
        tiltOrigin={tiltOrigin}
        isActive={isActive}
        showInsights={showInsights}
        lang={lang}
      />
    );
  }

  if (data.id === "future") {
    return (
      <FutureSeatPanel
        data={data}
        theme={theme}
        panelRef={panelRef}
        tilt={tilt}
        tiltOrigin={tiltOrigin}
        isActive={isActive}
        showInsights={showInsights}
        lang={lang}
      />
    );
  }

  return (
    <DefaultSeatPanel
      data={data}
      theme={theme}
      panelRef={panelRef}
      tilt={tilt}
      tiltOrigin={tiltOrigin}
      isActive={isActive}
      showInsights={showInsights}
      lang={lang}
    />
  );
}

const REALITY_FACTS = {
  zh: [
    { key: "已确认承诺", val: "3 项" },
    { key: "最近截止窗口", val: "7 天内" },
    { key: "30 天未完结启动", val: "2 个" },
    { key: "当前精力状态", val: "中低" },
    { key: "新项目周投入预估", val: "18–22h" },
  ],
  en: [
    { key: "confirmed commitments", val: "3" },
    { key: "nearest deadline window", val: "within 7d" },
    { key: "unfinished starts in 30d", val: "2" },
    { key: "current energy state", val: "med-low" },
    { key: "weekly demand estimate", val: "18–22h" },
  ],
} as const;

function RealitySeatPanel({
  data,
  theme,
  panelRef,
  tilt,
  tiltOrigin,
  isActive,
  showInsights,
  lang,
}: SeatPanelInnerProps) {
  const statusLabels = STATUS_LABELS[lang];
  const facts = REALITY_FACTS[lang];
  const resultLabel = lang === "zh" ? "核算结果" : "calculation";
  const resultText =
    lang === "zh"
      ? <>可用时段 <span style={{ fontWeight: 700, color: "#B8D0C9" }}>14h</span>{" · "}承诺已占 <span style={{ fontWeight: 700, color: "#B8D0C9" }}>22h</span>{" · "}缺口 <span style={{ fontWeight: 700, color: "#E8A87C", fontSize: "12.5px" }}>8h</span> 未解决</>
      : <>Available <span style={{ fontWeight: 700, color: "#B8D0C9" }}>14h</span>{" · "}Committed <span style={{ fontWeight: 700, color: "#B8D0C9" }}>22h</span>{" · "}Gap <span style={{ fontWeight: 700, color: "#E8A87C", fontSize: "12.5px" }}>8h</span> unresolved</>;
  return (
    <div
      ref={panelRef}
      style={{
        transition: "opacity 0.65s ease, transform 0.65s cubic-bezier(0.22,1,0.36,1)",
        opacity: 0,
        transform: `${tilt} translateY(18px) scale(0.97)`,
        transformOrigin: tiltOrigin,
      }}
    >
      <div
        style={{
          background: "#3A2D34",
          border: "1px solid rgba(255,255,255,0.06)",
          borderTop: `2px solid ${theme.topBorder}`,
          borderRadius: "5px",
          padding: "16px 18px 14px",
          boxShadow: isActive
            ? `0 0 0 1px ${theme.accentBorder}, 0 6px 28px rgba(0,0,0,0.3), -4px 4px 20px rgba(0,0,0,0.15)`
            : "0 2px 16px rgba(0,0,0,0.2), -2px 2px 10px rgba(0,0,0,0.1)",
          transition: "box-shadow 0.4s ease",
          position: "relative",
        }}
      >
        {isActive && <ActiveTopBar color={theme.accentColor} />}

        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "14px" }}>
          <div>
            <div style={{ fontSize: "12.5px", fontWeight: 600, color: "#EDE6E8", marginBottom: "3px", fontFamily: "'Lora', Georgia, serif" }}>
              {data.title}
            </div>
            <div style={{ fontSize: "10px", color: "rgba(203,188,193,0.45)" }}>{data.subtitle}</div>
          </div>
          <StatusBadge status={data.status} theme={theme} statusLabels={statusLabels} />
        </div>

        {showInsights && (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: "1px", marginBottom: "12px" }}>
              {facts.map((fact, i) => (
                <EvidenceRow key={fact.key} label={fact.key} value={fact.val} theme={theme} delay={i * 160} visible={showInsights} />
              ))}
            </div>

            <div
              style={{
                background: "rgba(159,182,170,0.06)",
                border: "1px solid rgba(159,182,170,0.15)",
                borderRadius: "3px",
                padding: "9px 11px",
                display: "flex",
                flexDirection: "column",
                gap: "4px",
              }}
            >
              <div style={{ fontSize: "8.5px", fontWeight: 600, letterSpacing: "0.12em", color: "rgba(159,182,170,0.45)", textTransform: "uppercase", marginBottom: "2px" }}>
                {resultLabel}
              </div>
              <div style={{ fontSize: "11.5px", color: "#9FB6AA", lineHeight: "1.5" }}>
                {resultText}
              </div>
            </div>
          </>
        )}

        {data.footer && data.status === "done" && (
          <div style={{ marginTop: "10px", paddingTop: "8px", borderTop: "1px solid rgba(255,255,255,0.05)", fontSize: "9px", color: "rgba(203,188,193,0.28)", letterSpacing: "0.03em" }}>
            {data.footer}
          </div>
        )}
      </div>
    </div>
  );
}

const COMMITMENT_COSTS = {
  zh: [
    { label: "冲突等级", value: "高危", level: 3 },
    { label: "信誉代价", value: "中高", level: 2 },
    { label: "精力挤压", value: "高", level: 3 },
    { label: "时间代价", value: "3 周", level: 2 },
  ],
  en: [
    { label: "conflict level", value: "high", level: 3 },
    { label: "reputation cost", value: "mid-high", level: 2 },
    { label: "energy squeeze", value: "high", level: 3 },
    { label: "time cost", value: "3 weeks", level: 2 },
  ],
} as const;

function CommitmentSeatPanel({
  data,
  theme,
  panelRef,
  tilt,
  tiltOrigin,
  isActive,
  showInsights,
  lang,
}: SeatPanelInnerProps) {
  const statusLabels = STATUS_LABELS[lang];
  const costs = COMMITMENT_COSTS[lang];
  const verdictLabel = lang === "zh" ? "承诺官判词" : "officer verdict";
  return (
    <div
      ref={panelRef}
      style={{
        transition: "opacity 0.65s ease, transform 0.65s cubic-bezier(0.22,1,0.36,1)",
        opacity: 0,
        transform: `${tilt} translateY(18px) scale(0.97)`,
        transformOrigin: tiltOrigin,
      }}
    >
      <div
        style={{
          background: "#3D2E32",
          border: "1px solid rgba(255,255,255,0.06)",
          borderTop: `2px solid ${theme.topBorder}`,
          borderRadius: "5px",
          padding: "16px 18px 14px",
          boxShadow: isActive
            ? `0 0 0 1px ${theme.accentBorder}, 0 6px 32px rgba(0,0,0,0.35), 4px 4px 20px rgba(0,0,0,0.15)`
            : "0 2px 16px rgba(0,0,0,0.2), 2px 2px 10px rgba(0,0,0,0.1)",
          transition: "box-shadow 0.4s ease",
          position: "relative",
        }}
      >
        {isActive && <ActiveTopBar color={theme.accentColor} />}

        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "14px" }}>
          <div>
            <div style={{ fontSize: "12.5px", fontWeight: 600, color: "#EDE6E8", marginBottom: "3px", fontFamily: "'Lora', Georgia, serif" }}>
              {data.title}
            </div>
            <div style={{ fontSize: "10px", color: "rgba(203,188,193,0.45)" }}>{data.subtitle}</div>
          </div>
          <StatusBadge status={data.status} theme={theme} statusLabels={statusLabels} />
        </div>

        {showInsights && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "5px",
                marginBottom: "12px",
              }}
            >
              {costs.map((cost, i) => (
                <CostCell key={cost.label} label={cost.label} value={cost.value} level={cost.level} theme={theme} delay={i * 150} visible={showInsights} />
              ))}
            </div>

            <div
              style={{
                padding: "11px 13px",
                background: "rgba(196,146,82,0.08)",
                border: "1px solid rgba(196,146,82,0.22)",
                borderLeft: "3px solid rgba(196,146,82,0.5)",
                borderRadius: "3px",
                marginBottom: "0",
              }}
            >
              <div style={{ fontSize: "8.5px", fontWeight: 700, letterSpacing: "0.14em", color: "rgba(196,146,82,0.5)", textTransform: "uppercase", marginBottom: "6px" }}>
                {verdictLabel}
              </div>
              <div
                style={{
                  fontSize: "12px",
                  color: "#D4AA78",
                  lineHeight: "1.65",
                  fontWeight: 500,
                }}
              >
                {data.highlight}
              </div>
            </div>
          </>
        )}

        {data.footer && data.status === "done" && (
          <div style={{ marginTop: "10px", paddingTop: "8px", borderTop: "1px solid rgba(255,255,255,0.05)", fontSize: "9px", color: "rgba(203,188,193,0.28)", letterSpacing: "0.03em" }}>
            {data.footer}
          </div>
        )}
      </div>
    </div>
  );
}

function FutureSeatPanel({
  data,
  theme,
  panelRef,
  tilt,
  tiltOrigin,
  isActive,
  showInsights,
  lang,
}: SeatPanelInnerProps) {
  const statusLabels = STATUS_LABELS[lang];
  const pathLabels = lang === "zh" ? ["路径 A", "路径 B", "路径 C"] : ["Path A", "Path B", "Path C"];
  const coreLabel = lang === "zh" ? "核心" : "core";
  const closingNote =
    lang === "zh"
      ? "未来不会责怪你开始晚，只会记录你再次同时启动过多。"
      : "Your future self will not blame a later start. It will remember that you opened too many fronts again.";
  return (
    <div
      ref={panelRef}
      style={{
        transition: "opacity 0.65s ease, transform 0.65s cubic-bezier(0.22,1,0.36,1)",
        opacity: 0,
        transform: `${tilt} translateY(18px) scale(0.97)`,
        transformOrigin: tiltOrigin,
      }}
    >
      <div
        style={{
          background: "#383048",
          border: "1px solid rgba(183,178,217,0.08)",
          borderTop: `2px solid ${theme.topBorder}`,
          borderRadius: "5px",
          padding: "16px 18px 14px",
          boxShadow: isActive
            ? `0 0 0 1px ${theme.accentBorder}, 0 6px 28px rgba(0,0,0,0.3), 4px 2px 20px rgba(0,0,0,0.12)`
            : "0 2px 16px rgba(0,0,0,0.2)",
          transition: "box-shadow 0.4s ease",
          position: "relative",
        }}
      >
        {isActive && <ActiveTopBar color={theme.accentColor} />}

        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "14px" }}>
          <div>
            <div style={{ fontSize: "12px", fontWeight: 500, color: "#D8D4EC", marginBottom: "3px", fontFamily: "'Lora', Georgia, serif" }}>
              {data.title}
            </div>
            <div style={{ fontSize: "10px", color: "rgba(183,178,217,0.4)" }}>{data.subtitle}</div>
          </div>
          <StatusBadge status={data.status} theme={theme} statusLabels={statusLabels} />
        </div>

        {showInsights && (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "12px" }}>
              {data.insights.slice(0, 3).map((insight, i) => (
                <FuturePathRow
                  key={insight.id}
                  text={insight.text}
                  pathLabel={pathLabels[i]}
                  isPrimary={i < 2}
                  theme={theme}
                  delay={i * 240}
                  visible={showInsights}
                />
              ))}
              {data.insights[3] && (
                <LongTermNote text={data.insights[3].text} label={coreLabel} theme={theme} delay={720} visible={showInsights} />
              )}
            </div>

            <div
              style={{
                padding: "9px 12px",
                background: "rgba(183,178,217,0.06)",
                border: "1px solid rgba(183,178,217,0.12)",
                borderRadius: "3px",
              }}
            >
              <div style={{ fontSize: "10.5px", color: "rgba(183,178,217,0.6)", lineHeight: "1.65", fontStyle: "italic" }}>
                {closingNote}
              </div>
            </div>
          </>
        )}

        {data.footer && data.status === "done" && (
          <div style={{ marginTop: "10px", paddingTop: "8px", borderTop: "1px solid rgba(183,178,217,0.08)", fontSize: "9px", color: "rgba(183,178,217,0.25)", letterSpacing: "0.03em" }}>
            {data.footer}
          </div>
        )}
      </div>
    </div>
  );
}

function DefaultSeatPanel({
  data,
  theme,
  panelRef,
  tilt,
  tiltOrigin,
  isActive,
  showInsights,
  lang,
}: SeatPanelInnerProps) {
  const statusLabels = STATUS_LABELS[lang];
  return (
    <div
      ref={panelRef}
      style={{
        transition: "opacity 0.65s ease, transform 0.65s cubic-bezier(0.22,1,0.36,1)",
        opacity: 0,
        transform: `${tilt} translateY(18px) scale(0.97)`,
        transformOrigin: tiltOrigin,
      }}
    >
      <div
        style={{
          background: "#3A2D34",
          border: "1px solid rgba(255,255,255,0.06)",
          borderTop: `2px solid ${theme.topBorder}`,
          borderRadius: "5px",
          padding: "16px 18px 14px",
          boxShadow: isActive ? `0 0 0 1px ${theme.accentBorder}, 0 4px 24px rgba(0,0,0,0.25)` : "0 2px 12px rgba(0,0,0,0.2)",
          position: "relative",
        }}
      >
        {isActive && <ActiveTopBar color={theme.accentColor} />}

        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "12px" }}>
          <div>
            <div style={{ fontSize: "12.5px", fontWeight: 600, color: "#EDE6E8", marginBottom: "3px", fontFamily: "'Lora', Georgia, serif" }}>
              {data.title}
            </div>
            <div style={{ fontSize: "10px", color: "rgba(203,188,193,0.45)" }}>{data.subtitle}</div>
          </div>
          <StatusBadge status={data.status} theme={theme} statusLabels={statusLabels} />
        </div>

        {showInsights && (
          <div style={{ marginBottom: "10px" }}>
            {data.insights.map((insight, i) => (
              <InsightRow key={insight.id} text={insight.text} theme={theme} delay={i * 200} visible={showInsights} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface SeatPanelInnerProps {
  data: SeatData;
  theme: typeof SEAT_THEME.reality;
  panelRef: React.RefObject<HTMLDivElement>;
  tilt: string;
  tiltOrigin: string;
  isActive: boolean;
  showInsights: boolean;
  lang: "zh" | "en";
}

function ActiveTopBar({ color }: { color: string }) {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: "2px",
        background: color,
        opacity: 0.65,
      }}
    />
  );
}

function StatusBadge({
  status,
  theme,
  statusLabels,
}: {
  status: SeatStatus;
  theme: typeof SEAT_THEME.reality;
  statusLabels: Record<SeatStatus, string>;
}) {
  const isDone = status === "done";
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        padding: "3px 8px",
        borderRadius: "2px",
        background: isDone ? theme.accentBg : status === "analyzing" ? theme.accentBg : "rgba(255,255,255,0.03)",
        border: `1px solid ${isDone || status === "analyzing" ? theme.accentBorder : "rgba(255,255,255,0.07)"}`,
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: "5px",
          height: "5px",
          borderRadius: "50%",
          background: status === "idle" ? "rgba(203,188,193,0.25)" : theme.dotColor,
          animation: status === "analyzing" ? "sealBreath 1.8s ease-in-out infinite" : "none",
        }}
      />
      <span
        style={{
          fontSize: "9px",
          fontWeight: 600,
          letterSpacing: "0.08em",
          color: status === "idle" ? "rgba(203,188,193,0.35)" : theme.accentColor,
        }}
      >
        {statusLabels[status]}
      </span>
    </div>
  );
}

function EvidenceRow({
  label,
  value,
  theme,
  delay,
  visible,
}: {
  label: string;
  value: string;
  theme: typeof SEAT_THEME.reality;
  delay: number;
  visible: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (visible) {
      const t = setTimeout(() => {
        el.style.opacity = "1";
        el.style.transform = "translateX(0)";
      }, delay);
      return () => clearTimeout(t);
    } else {
      el.style.opacity = "0";
      el.style.transform = "translateX(-5px)";
    }
  }, [visible, delay]);

  return (
    <div
      ref={ref}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "5px 8px",
        borderBottom: "1px solid rgba(255,255,255,0.04)",
        opacity: 0,
        transform: "translateX(-5px)",
        transition: "opacity 0.4s ease, transform 0.4s cubic-bezier(0.22,1,0.36,1)",
      }}
    >
      <span style={{ fontSize: "10.5px", color: "rgba(203,188,193,0.5)", letterSpacing: "0.02em" }}>
        {label}
      </span>
      <span
        style={{
          fontSize: "11.5px",
          fontWeight: 600,
          color: theme.accentColor,
          fontFeatureSettings: '"tnum"',
        }}
      >
        {value}
      </span>
    </div>
  );
}

function CostCell({
  label,
  value,
  level,
  theme,
  delay,
  visible,
}: {
  label: string;
  value: string;
  level: number;
  theme: typeof SEAT_THEME.commitment;
  delay: number;
  visible: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (visible) {
      const t = setTimeout(() => {
        el.style.opacity = "1";
        el.style.transform = "translateY(0)";
      }, delay);
      return () => clearTimeout(t);
    } else {
      el.style.opacity = "0";
      el.style.transform = "translateY(4px)";
    }
  }, [visible, delay]);

  return (
    <div
      ref={ref}
      style={{
        padding: "7px 9px",
        background: "rgba(196,146,82,0.05)",
        border: "1px solid rgba(196,146,82,0.12)",
        borderRadius: "3px",
        opacity: 0,
        transform: "translateY(4px)",
        transition: "opacity 0.4s ease, transform 0.4s ease",
      }}
    >
      <div style={{ fontSize: "8.5px", color: "rgba(196,146,82,0.45)", letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "5px" }}>
        {label}
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: "12px", fontWeight: 600, color: level === 3 ? "#E8A87C" : theme.accentColor }}>
          {value}
        </span>
        <div style={{ display: "flex", gap: "2px" }}>
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                width: "8px",
                height: "3px",
                borderRadius: "1px",
                background: i <= level ? (level === 3 ? "#E8A87C" : theme.accentColor) : "rgba(255,255,255,0.08)",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function FuturePathRow({
  text,
  pathLabel,
  isPrimary,
  theme,
  delay,
  visible,
}: {
  text: string;
  pathLabel: string;
  isPrimary: boolean;
  theme: typeof SEAT_THEME.future;
  delay: number;
  visible: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (visible) {
      const t = setTimeout(() => {
        el.style.opacity = isPrimary ? "1" : "0.45";
        el.style.transform = "translateX(0)";
      }, delay);
      return () => clearTimeout(t);
    } else {
      el.style.opacity = "0";
      el.style.transform = "translateX(5px)";
    }
  }, [visible, delay, isPrimary]);

  return (
    <div
      ref={ref}
      style={{
        display: "flex",
        gap: "8px",
        opacity: 0,
        transform: "translateX(5px)",
        transition: "opacity 0.45s ease, transform 0.45s ease",
      }}
    >
      <span
        style={{
          fontSize: "9.5px",
          fontWeight: 700,
          letterSpacing: "0.06em",
          color: isPrimary ? theme.accentColor : "rgba(183,178,217,0.3)",
          flexShrink: 0,
          paddingTop: "1px",
          minWidth: "36px",
        }}
      >
        {pathLabel}
      </span>
      <span
        style={{
          fontSize: "11px",
          color: isPrimary ? "rgba(183,178,217,0.7)" : "rgba(183,178,217,0.35)",
          lineHeight: "1.6",
        }}
      >
        {text}
      </span>
    </div>
  );
}

function LongTermNote({
  text,
  label,
  theme,
  delay,
  visible,
}: {
  text: string;
  label: string;
  theme: typeof SEAT_THEME.future;
  delay: number;
  visible: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (visible) {
      const t = setTimeout(() => {
        el.style.opacity = "1";
        el.style.transform = "translateX(0)";
      }, delay);
      return () => clearTimeout(t);
    } else {
      el.style.opacity = "0";
      el.style.transform = "translateX(5px)";
    }
  }, [visible, delay]);

  return (
    <div
      ref={ref}
      style={{
        display: "flex",
        gap: "8px",
        opacity: 0,
        transform: "translateX(5px)",
        transition: "opacity 0.45s ease, transform 0.45s ease",
        paddingTop: "2px",
        borderTop: "1px solid rgba(183,178,217,0.08)",
      }}
    >
      <span
        style={{
          fontSize: "9px",
          fontWeight: 700,
          letterSpacing: "0.06em",
          color: "rgba(183,178,217,0.4)",
          flexShrink: 0,
          paddingTop: "2px",
          minWidth: "36px",
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: "11px",
          color: theme.accentColor,
          lineHeight: "1.6",
          fontStyle: "italic",
          opacity: 0.8,
        }}
      >
        {text}
      </span>
    </div>
  );
}

function InsightRow({
  text,
  theme,
  delay,
  visible,
}: {
  text: string;
  theme: typeof SEAT_THEME.reality;
  delay: number;
  visible: boolean;
}) {
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    if (visible) {
      const t = setTimeout(() => {
        el.style.opacity = "1";
        el.style.transform = "translateX(0)";
      }, delay);
      return () => clearTimeout(t);
    } else {
      el.style.opacity = "0";
      el.style.transform = "translateX(-6px)";
    }
  }, [visible, delay]);

  return (
    <div
      ref={rowRef}
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "7px",
        padding: "5px 0",
        borderBottom: "1px solid rgba(255,255,255,0.04)",
        opacity: 0,
        transform: "translateX(-6px)",
        transition: "opacity 0.45s ease, transform 0.45s cubic-bezier(0.22,1,0.36,1)",
      }}
    >
      <div
        style={{
          width: "3px",
          height: "3px",
          borderRadius: "50%",
          background: theme.dotColor,
          marginTop: "6px",
          flexShrink: 0,
          opacity: 0.6,
        }}
      />
      <span style={{ fontSize: "11.5px", color: "#CBBCC1", lineHeight: "1.55" }}>
        {text}
      </span>
    </div>
  );
}
