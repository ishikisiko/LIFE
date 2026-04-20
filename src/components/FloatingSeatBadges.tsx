import { useEffect, useState } from "react";

interface BadgeDef {
  charZh: string;
  charEn: string;
  statusZh: string;
  statusEn: string;
  color: string;
  bg: string;
  border: string;
  ringColor: string;
  glowAnim: string;
  driftAnim: string;
  driftDuration: string;
  delay: string;
}

const BADGES: BadgeDef[] = [
  {
    charZh: "实",
    charEn: "R",
    statusZh: "事实席已入场",
    statusEn: "Facts · Active",
    color: "#4A7C59",
    bg: "rgba(239,247,242,0.88)",
    border: "#C8E6D0",
    ringColor: "rgba(74,124,89,0.22)",
    glowAnim: "seat-glow-green",
    driftAnim: "badge-drift-0",
    driftDuration: "7s",
    delay: "0s",
  },
  {
    charZh: "诺",
    charEn: "C",
    statusZh: "承诺席待调用",
    statusEn: "Commit · Standby",
    color: "#9A6B2E",
    bg: "rgba(255,244,230,0.88)",
    border: "#F6D9AA",
    ringColor: "rgba(154,107,46,0.22)",
    glowAnim: "seat-glow-amber",
    driftAnim: "badge-drift-1",
    driftDuration: "9s",
    delay: "0.35s",
  },
  {
    charZh: "来",
    charEn: "F",
    statusZh: "未来席待审议",
    statusEn: "Future · Pending",
    color: "#3A5A96",
    bg: "rgba(239,243,251,0.88)",
    border: "#C5D4EF",
    ringColor: "rgba(58,90,150,0.22)",
    glowAnim: "seat-glow-blue",
    driftAnim: "badge-drift-2",
    driftDuration: "6s",
    delay: "0.65s",
  },
];

interface FloatingSeatBadgesProps {
  lang: string;
  visible?: boolean;
}

export function FloatingSeatBadges({ lang, visible = true }: FloatingSeatBadgesProps) {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const id = setTimeout(() => setShown(true), 600);
    return () => clearTimeout(id);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="flex flex-col gap-2"
      style={{ pointerEvents: "none", userSelect: "none" }}
    >
      {BADGES.map((b, i) => (
        <div
          key={i}
          className="seat-badge-float flex items-center gap-2 px-2.5 py-1.5"
          style={{
            background: b.bg,
            border: `1px solid ${b.border}`,
            borderRadius: "12px 12px 12px 4px",
            opacity: shown ? 1 : 0,
            animation: shown
              ? `badge-fade-in 0.45s ${b.delay} cubic-bezier(0.23,1,0.32,1) both, ${b.driftAnim} ${b.driftDuration} ${b.delay} ease-in-out infinite`
              : "none",
            transition: "opacity 0.3s ease",
            minWidth: "108px",
          }}
        >
          <div
            className="flex items-center justify-center flex-shrink-0"
            style={{
              width: "22px",
              height: "22px",
              borderRadius: "7px 7px 7px 2px",
              background: b.color,
              color: "white",
              fontSize: "10px",
              fontWeight: 800,
              fontFamily: "'Lora', Georgia, serif",
              boxShadow: `0 0 0 2px ${b.ringColor}`,
              animation: shown ? `${b.glowAnim} 3s ${b.delay} ease-in-out infinite` : "none",
              letterSpacing: "-0.02em",
            }}
          >
            {lang === "zh" ? b.charZh : b.charEn}
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: "9px",
                fontFamily: "'Courier New', Courier, monospace",
                color: b.color,
                fontWeight: 700,
                letterSpacing: "0.04em",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
              }}
            >
              {lang === "zh" ? b.statusZh : b.statusEn}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
