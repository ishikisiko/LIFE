import { Lock, FileText } from "lucide-react";
import type { DeliberationPhase } from "./types";

interface TopSealBarProps {
  phase: DeliberationPhase;
  lockedMaterialCount: number;
  seatsDone: number;
  seatsTotal: number;
  lang: "zh" | "en";
}

const PHASE_LABELS = {
  zh: {
    locked: "材料锁定中",
    facts: "闭门审议中",
    conflicts: "闭门审议中",
    forecast: "闭门审议中",
    merge: "争议归并中",
    ready: "本案已进入决断区",
    lockedMaterials: "材料已锁定",
    newInputClosed: "新增输入暂不受理",
    archivedOpinions: "已归档意见",
    requestMore: "申请补充材料",
  },
  en: {
    locked: "materials locked",
    facts: "closed deliberation",
    conflicts: "closed deliberation",
    forecast: "closed deliberation",
    merge: "merging disputes",
    ready: "case entered decision zone",
    lockedMaterials: "materials locked",
    newInputClosed: "new input temporarily closed",
    archivedOpinions: "archived opinions",
    requestMore: "request addendum",
  },
} satisfies Record<"zh" | "en", Record<DeliberationPhase | "lockedMaterials" | "newInputClosed" | "archivedOpinions" | "requestMore", string>>;

export function TopSealBar({ phase, lockedMaterialCount, seatsDone, seatsTotal, lang }: TopSealBarProps) {
  const isReady = phase === "ready";
  const copy = PHASE_LABELS[lang];

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        height: "56px",
        background: "#1C1519",
        borderBottom: isReady
          ? "1px solid rgba(180,155,100,0.3)"
          : "1px solid rgba(255,255,255,0.06)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 32px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
          <SealLight isReady={isReady} />
          <span
            style={{
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: isReady ? "#9FB6AA" : "#D4C8CC",
            }}
          >
            {copy[phase]}
          </span>
        </div>

        <div style={{ width: "1px", height: "16px", background: "rgba(255,255,255,0.07)" }} />

        <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
          <Lock style={{ width: "10px", height: "10px", color: "#5C4E55", strokeWidth: 2.5 }} />
          <span style={{ fontSize: "11px", color: "#9A8590", letterSpacing: "0.04em" }}>
            {copy.lockedMaterials}{" "}
            <span style={{ color: "#BFB0B6", fontWeight: 600 }}>
              {lockedMaterialCount} {lang === "zh" ? "份" : "items"}
            </span>
          </span>
          <span
            style={{
              width: "1px",
              height: "10px",
              background: "rgba(255,255,255,0.07)",
              display: "inline-block",
              marginLeft: "2px",
            }}
          />
          <span style={{ fontSize: "10.5px", color: "#4A3F44", letterSpacing: "0.03em" }}>
            {copy.newInputClosed}
          </span>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div>
            <div
              style={{
                fontSize: "8.5px",
                fontWeight: 600,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#4A3F44",
                marginBottom: "4px",
                textAlign: "right",
              }}
            >
              {copy.archivedOpinions}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "3px" }}>
              {Array.from({ length: seatsTotal }).map((_, i) => (
                <SeatSlot key={i} filled={i < seatsDone} />
              ))}
              <span
                style={{
                  fontSize: "10px",
                  color: seatsDone > 0 ? "#9FB6AA" : "#4A3F44",
                  marginLeft: "5px",
                  fontFeatureSettings: '"tnum"',
                  fontWeight: 600,
                  letterSpacing: "0.04em",
                }}
              >
                {seatsDone} / {seatsTotal}
              </span>
            </div>
          </div>
        </div>

        <button
          style={{
            background: "transparent",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: "3px",
            padding: "3px 8px",
            fontSize: "9px",
            color: "#3E3339",
            cursor: "not-allowed",
            letterSpacing: "0.06em",
            display: "flex",
            alignItems: "center",
            gap: "4px",
            opacity: 0.6,
          }}
          disabled
        >
          <FileText style={{ width: "8px", height: "8px" }} />
          {copy.requestMore}
        </button>
      </div>

      <style>{`
        @keyframes sealBreath {
          0%, 100% { opacity: 0.85; transform: scale(1); }
          50% { opacity: 0.35; transform: scale(0.85); }
        }
      `}</style>
    </div>
  );
}

function SealLight({ isReady }: { isReady: boolean }) {
  return (
    <div style={{ position: "relative", width: "10px", height: "10px" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: isReady ? "rgba(159,182,170,0.15)" : "rgba(232,168,124,0.12)",
          animation: isReady ? "none" : "sealBreath 2.8s ease-in-out infinite",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "5px",
          height: "5px",
          borderRadius: "50%",
          background: isReady ? "#9FB6AA" : "#D49A72",
          animation: isReady ? "none" : "sealBreath 2.8s ease-in-out infinite",
        }}
      />
    </div>
  );
}

function SeatSlot({ filled }: { filled: boolean }) {
  return (
    <div
      style={{
        width: "18px",
        height: "4px",
        borderRadius: "1px",
        background: filled ? "#9FB6AA" : "rgba(255,255,255,0.07)",
        transition: "background 0.5s ease",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {filled && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(90deg, rgba(255,255,255,0.1), transparent)",
          }}
        />
      )}
    </div>
  );
}
