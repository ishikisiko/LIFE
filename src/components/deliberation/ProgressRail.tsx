import { useRef, useEffect } from "react";
import type { DeliberationPhase } from "./types";

interface ProgressRailProps {
  phase: DeliberationPhase;
  lang: "zh" | "en";
}

interface StageConfig {
  id: DeliberationPhase;
  label: string;
  doneLabel: string;
}

const STAGES = {
  zh: [
    { id: "locked", label: "材料锁定", doneLabel: "材料已归档" },
    { id: "facts", label: "席位陈述", doneLabel: "事实陈列完成" },
    { id: "conflicts", label: "冲突归并", doneLabel: "冲突已确认" },
    { id: "ready", label: "决议生成", doneLabel: "正在形成最终结论" },
  ],
  en: [
    { id: "locked", label: "material lock", doneLabel: "materials archived" },
    { id: "facts", label: "seat statements", doneLabel: "facts assembled" },
    { id: "conflicts", label: "conflict merge", doneLabel: "conflicts confirmed" },
    { id: "ready", label: "decision draft", doneLabel: "forming final conclusion" },
  ],
} as const satisfies Record<"zh" | "en", StageConfig[]>;

const PHASE_ORDER: DeliberationPhase[] = [
  "locked",
  "facts",
  "conflicts",
  "forecast",
  "merge",
  "ready",
];

function getStageIndex(phase: DeliberationPhase): number {
  const idx = PHASE_ORDER.indexOf(phase);
  if (idx <= 0) return 0;
  if (idx <= 1) return 1;
  if (idx <= 3) return 2;
  return 3;
}

function isStageActive(stageIdx: number, currentStageIdx: number): boolean {
  return stageIdx === currentStageIdx;
}

function isStageDone(stageIdx: number, currentStageIdx: number): boolean {
  return stageIdx < currentStageIdx;
}

export function ProgressRail({ phase, lang }: ProgressRailProps) {
  const currentStageIdx = getStageIndex(phase);
  const stages = STAGES[lang];

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 90,
        background: "#231B1F",
        borderTop: "1px solid rgba(255,255,255,0.06)",
        height: "100px",
        display: "flex",
        alignItems: "center",
        padding: "0 40px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "1200px",
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          gap: "0",
        }}
      >
        {stages.map((stage, i) => (
          <StageSegment
            key={stage.id}
            stage={stage}
            index={i}
            total={stages.length}
            isActive={isStageActive(i, currentStageIdx)}
            isDone={isStageDone(i, currentStageIdx)}
            lang={lang}
          />
        ))}
      </div>
    </div>
  );
}

function StageSegment({
  stage,
  index,
  total,
  isActive,
  isDone,
  lang,
}: {
  stage: StageConfig;
  index: number;
  total: number;
  isActive: boolean;
  isDone: boolean;
  lang: "zh" | "en";
}) {
  const segRef = useRef<HTMLDivElement>(null);
  const isFirst = index === 0;

  useEffect(() => {
    const el = segRef.current;
    if (!el) return;
    if (isDone) {
      el.style.opacity = "0.55";
    } else if (isActive) {
      el.style.opacity = "1";
    } else {
      el.style.opacity = "0.28";
    }
  }, [isActive, isDone]);

  return (
    <div
      ref={segRef}
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        position: "relative",
        transition: "opacity 0.5s ease",
        opacity: 0.28,
      }}
    >
      {index < total - 1 && (
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            right: "-50%",
            height: "1px",
            background: isDone
              ? "rgba(159,182,170,0.35)"
              : "rgba(255,255,255,0.07)",
            transform: "translateY(-50%)",
            transition: "background 0.5s ease",
            zIndex: 0,
          }}
        />
      )}

      <div
        style={{
          position: "relative",
          zIndex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "6px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: isFirst ? "0" : "0",
          }}
        >
          <SegmentNode
            isDone={isDone}
            isActive={isActive}
          />
        </div>

        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontSize: "9.5px",
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: isDone ? "#9FB6AA" : isActive ? "#F8F2F3" : "rgba(203,188,193,0.4)",
              marginBottom: "2px",
              transition: "color 0.4s ease",
            }}
          >
            {stage.label}
          </div>
          {(isActive || isDone) && (
            <div
              style={{
                fontSize: "10px",
                color: isDone ? "rgba(159,182,170,0.6)" : "rgba(255,243,237,0.65)",
                letterSpacing: "0.02em",
              }}
            >
              {isDone
                ? stage.doneLabel
                : stage.id === "ready"
                  ? lang === "zh"
                    ? "正在形成最终结论"
                    : "forming final conclusion"
                  : lang === "zh"
                    ? "进行中..."
                    : "in progress..."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SegmentNode({
  isDone,
  isActive,
}: {
  isDone: boolean;
  isActive: boolean;
}) {
  const nodeRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={nodeRef}
      style={{
        width: "28px",
        height: "7px",
        borderRadius: "2px",
        background: isDone
          ? "#9FB6AA"
          : isActive
          ? "#FFF3ED"
          : "rgba(255,255,255,0.1)",
        boxShadow: isActive ? "0 0 10px rgba(255,243,237,0.3)" : "none",
        transition: "background 0.45s ease, box-shadow 0.45s ease",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {isActive && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "-100%",
            width: "100%",
            height: "100%",
            background:
              "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)",
            animation: "segmentSweep 2.2s ease-in-out infinite",
          }}
        />
      )}
      <style>{`
        @keyframes segmentSweep {
          0% { left: -100%; }
          60%, 100% { left: 200%; }
        }
      `}</style>
    </div>
  );
}
