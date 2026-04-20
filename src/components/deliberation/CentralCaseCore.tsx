import { useEffect, useRef } from "react";
import type { CaseCore, DeliberationPhase } from "./types";

interface CentralCaseCoreProps {
  caseCore: CaseCore;
  phase: DeliberationPhase;
  visible: boolean;
  lang: "zh" | "en";
}

const COPY = {
  zh: {
    caseTitle: "本次议题",
    coreConflict: "冲突核心",
    impactScope: "影响范围",
    currentFocus: "当前争议焦点",
  },
  en: {
    caseTitle: "current case",
    coreConflict: "core conflict",
    impactScope: "impact scope",
    currentFocus: "current points of dispute",
  },
} as const;

export function CentralCaseCore({ caseCore, phase, visible, lang }: CentralCaseCoreProps) {
  const isReady = phase === "ready";
  const isMerge = phase === "merge" || isReady;
  const panelRef = useRef<HTMLDivElement>(null);
  const copy = COPY[lang];

  const focusCount = isReady ? 1 : isMerge ? 2 : 3;
  const visibleFocusItems = caseCore.currentFocus.slice(0, focusCount);
  const primaryFocus = visibleFocusItems[0];
  const supportingFocuses = visibleFocusItems.slice(1);

  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    el.style.opacity = visible ? "1" : "0";
    el.style.transform = visible
      ? "perspective(900px) rotateX(1.5deg) scale(1) translateY(0)"
      : "perspective(900px) rotateX(1.5deg) scale(0.96) translateY(10px)";
  }, [visible]);

  return (
    <div
      ref={panelRef}
      style={{
        transition: "opacity 0.75s cubic-bezier(0.22,1,0.36,1), transform 0.75s cubic-bezier(0.22,1,0.36,1)",
        opacity: 0,
        transform: "perspective(900px) rotateX(1.5deg) scale(0.96) translateY(10px)",
        width: "100%",
        maxWidth: "520px",
        transformOrigin: "50% 20%",
      }}
    >
      <div
        style={{
          background: "#47383F",
          border: "1px solid rgba(255,255,255,0.08)",
          borderTop: isReady
            ? "2px solid rgba(180,155,100,0.65)"
            : "2px solid rgba(255,255,255,0.13)",
          borderRadius: "5px",
          padding: "28px 30px 26px",
          position: "relative",
          overflow: "hidden",
          boxShadow: [
            "0 1px 0 rgba(255,255,255,0.04) inset",
            "0 -1px 0 rgba(0,0,0,0.25) inset",
            "0 4px 40px rgba(0,0,0,0.45)",
            "0 0 80px rgba(0,0,0,0.25)",
          ].join(", "),
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background:
              "radial-gradient(ellipse 70% 45% at 50% 15%, rgba(255,248,240,0.045) 0%, transparent 100%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background:
              "radial-gradient(ellipse 100% 60% at 50% 100%, rgba(0,0,0,0.2) 0%, transparent 100%)",
            pointerEvents: "none",
          }}
        />

        <div style={{ position: "relative" }}>
          <div
            style={{
              fontSize: "8.5px",
              fontWeight: 600,
              letterSpacing: "0.26em",
              textTransform: "uppercase",
              color: "rgba(203,188,193,0.35)",
              marginBottom: "8px",
            }}
          >
            {copy.caseTitle}
          </div>

          <h1
            style={{
              fontSize: "21px",
              fontWeight: 800,
              color: "#F8F2F3",
              lineHeight: "1.32",
              marginBottom: "22px",
              fontFamily: "'Lora', Georgia, serif",
              letterSpacing: "-0.015em",
              textShadow: "0 1px 12px rgba(0,0,0,0.3)",
            }}
          >
            {caseCore.title}
          </h1>

          <div style={{ display: "flex", flexDirection: "column", gap: "7px", marginBottom: "18px" }}>
            <ConflictBlock value={caseCore.coreConflict} label={copy.coreConflict} />
            <ImpactBlock value={caseCore.impactScope} label={copy.impactScope} />
            <DirectionBar value={caseCore.directionHint} isReady={isReady} />
          </div>

          <div
            style={{
              borderTop: "1px solid rgba(255,255,255,0.06)",
              paddingTop: "16px",
            }}
          >
            <div
              style={{
                fontSize: "8.5px",
                fontWeight: 600,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "rgba(203,188,193,0.35)",
                marginBottom: "10px",
              }}
            >
              {copy.currentFocus}
            </div>

            <PrimaryFocus text={primaryFocus} isFinal={isReady} />

            {supportingFocuses.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "6px" }}>
                {supportingFocuses.map((focus) => (
                  <SupportingFocus key={focus} text={focus} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ConflictBlock({ value, label }: { value: string; label: string }) {
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.035)",
        border: "1px solid rgba(255,255,255,0.07)",
        borderLeft: "3px solid rgba(255,255,255,0.15)",
        borderRadius: "3px",
        padding: "10px 12px",
      }}
    >
      <div
        style={{
          fontSize: "8.5px",
          fontWeight: 600,
          letterSpacing: "0.13em",
          color: "rgba(203,188,193,0.38)",
          textTransform: "uppercase",
          marginBottom: "5px",
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: "13px",
          color: "#E8E0E3",
          lineHeight: "1.5",
          fontWeight: 500,
        }}
      >
        {value}
      </div>
    </div>
  );
}

function ImpactBlock({ value, label }: { value: string; label: string }) {
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.02)",
        border: "1px solid rgba(255,255,255,0.05)",
        borderRadius: "3px",
        padding: "8px 12px",
      }}
    >
      <div
        style={{
          fontSize: "8.5px",
          fontWeight: 600,
          letterSpacing: "0.13em",
          color: "rgba(203,188,193,0.3)",
          textTransform: "uppercase",
          marginBottom: "4px",
        }}
      >
        {label}
      </div>
      <div style={{ fontSize: "11.5px", color: "#BAACB0", lineHeight: "1.5" }}>{value}</div>
    </div>
  );
}

function DirectionBar({ value, isReady }: { value: string; isReady: boolean }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "7px 12px",
        background: isReady ? "rgba(255,243,237,0.05)" : "rgba(255,255,255,0.02)",
        border: isReady
          ? "1px solid rgba(180,155,100,0.2)"
          : "1px solid rgba(255,255,255,0.04)",
        borderRadius: "3px",
        transition: "all 0.5s ease",
      }}
    >
      <div
        style={{
          width: "3px",
          height: "3px",
          borderRadius: "50%",
          background: isReady ? "#B49B64" : "rgba(203,188,193,0.4)",
          flexShrink: 0,
          transition: "background 0.4s ease",
        }}
      />
      <span
        style={{
          fontSize: "11px",
          color: isReady ? "#FFF3ED" : "rgba(203,188,193,0.6)",
          letterSpacing: "0.02em",
          transition: "color 0.4s ease",
        }}
      >
        {value}
      </span>
    </div>
  );
}

function PrimaryFocus({ text, isFinal }: { text: string; isFinal: boolean }) {
  return (
    <div
      style={{
        padding: "11px 14px",
        background: isFinal ? "rgba(255,243,237,0.07)" : "rgba(255,255,255,0.04)",
        border: isFinal
          ? "1px solid rgba(180,155,100,0.3)"
          : "1px solid rgba(255,255,255,0.07)",
        borderRadius: "4px",
        transition: "all 0.55s ease",
      }}
    >
      <span
        style={{
          fontSize: "13px",
          color: isFinal ? "#FFF3ED" : "#D8CDD1",
          lineHeight: "1.55",
          fontWeight: 500,
          transition: "color 0.4s ease",
        }}
      >
        {text}
      </span>
    </div>
  );
}

function SupportingFocus({ text }: { text: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "8px",
        padding: "6px 10px",
      }}
    >
      <div
        style={{
          width: "3px",
          height: "3px",
          borderRadius: "50%",
          marginTop: "6px",
          flexShrink: 0,
          background: "rgba(203,188,193,0.25)",
        }}
      />
      <span
        style={{
          fontSize: "11.5px",
          color: "rgba(203,188,193,0.5)",
          lineHeight: "1.55",
        }}
      >
        {text}
      </span>
    </div>
  );
}
