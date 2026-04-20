import { useRef, useEffect } from "react";
import type { DeliberationPhase } from "./types";

interface FocusStripProps {
  focuses: string[];
  phase: DeliberationPhase;
  visible: boolean;
  lang: "zh" | "en";
}

export function FocusStrip({ focuses, phase, visible, lang }: FocusStripProps) {
  const stripRef = useRef<HTMLDivElement>(null);
  const title = lang === "zh" ? "争议焦点收束" : "focus convergence";

  const isReady = phase === "ready";
  const isMerge = phase === "merge" || isReady;
  const visibleCount = isReady ? 1 : isMerge ? 2 : Math.min(3, focuses.length);

  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;
    el.style.opacity = visible ? "1" : "0";
    el.style.transform = visible ? "translateY(0)" : "translateY(6px)";
  }, [visible]);

  return (
    <div
      ref={stripRef}
      style={{
        transition: "opacity 0.5s ease 0.3s, transform 0.5s ease 0.3s",
        opacity: 0,
        transform: "translateY(6px)",
        width: "100%",
        maxWidth: "520px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          marginBottom: "6px",
        }}
      >
        <div
          style={{
            fontSize: "8.5px",
            fontWeight: 600,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "rgba(203,188,193,0.35)",
          }}
        >
          {title}
        </div>
        <div
          style={{
            flex: 1,
            height: "1px",
            background: "rgba(255,255,255,0.05)",
          }}
        />
        <div
          style={{
            fontSize: "9px",
            color: "rgba(203,188,193,0.3)",
            fontFeatureSettings: '"tnum"',
          }}
        >
          {visibleCount} / {focuses.length}
        </div>
      </div>

      <div
        style={{
          background: "#362932",
          border: "1px solid rgba(255,255,255,0.06)",
          borderRadius: "3px",
          overflow: "hidden",
        }}
      >
        {focuses.slice(0, visibleCount).map((focus, i) => (
          <FocusItem
            key={focus}
            text={focus}
            index={i}
            total={visibleCount}
            isFinal={isReady && i === 0}
            isMerging={isMerge && i === visibleCount - 1 && !isReady}
          />
        ))}
      </div>
    </div>
  );
}

function FocusItem({
  text,
  index,
  total,
  isFinal,
  isMerging,
}: {
  text: string;
  index: number;
  total: number;
  isFinal: boolean;
  isMerging: boolean;
}) {
  const isLast = index === total - 1;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "10px",
        padding: "9px 14px",
        borderBottom: isLast ? "none" : "1px solid rgba(255,255,255,0.04)",
        background: isFinal
          ? "rgba(255,243,237,0.05)"
          : isMerging
          ? "rgba(255,255,255,0.02)"
          : "transparent",
        transition: "background 0.5s ease",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "5px",
          flexShrink: 0,
          marginTop: "2px",
        }}
      >
        <div
          style={{
            width: "3px",
            height: "3px",
            borderRadius: "50%",
            background: isFinal
              ? "#B49B64"
              : isMerging
              ? "rgba(203,188,193,0.3)"
              : "rgba(203,188,193,0.45)",
            transition: "background 0.4s ease",
          }}
        />
      </div>
      <span
        style={{
          fontSize: "11.5px",
          color: isFinal ? "#FFF3ED" : isMerging ? "rgba(203,188,193,0.5)" : "#CBBCC1",
          lineHeight: "1.5",
          transition: "color 0.5s ease",
        }}
      >
        {text}
      </span>
    </div>
  );
}
