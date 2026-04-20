import { useRef, useEffect } from "react";
import { BookOpen, RotateCcw } from "lucide-react";

interface FinalActionsProps {
  visible: boolean;
  onViewMemo: () => void;
  onRequestReview: () => void;
  lang: "zh" | "en";
}

export function FinalActions({ visible, onViewMemo, onRequestReview, lang }: FinalActionsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const title = lang === "zh" ? "本案已进入决断区" : "case entered decision zone";
  const viewMemo = lang === "zh" ? "查看本次纪要" : "view decision memo";
  const review = lang === "zh" ? "申请复议" : "request review";

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (visible) {
      const t = setTimeout(() => {
        el.style.opacity = "1";
        el.style.transform = "translateY(0)";
        el.style.pointerEvents = "auto";
      }, 400);
      return () => clearTimeout(t);
    } else {
      el.style.opacity = "0";
      el.style.transform = "translateY(10px)";
      el.style.pointerEvents = "none";
    }
  }, [visible]);

  return (
    <div
      ref={containerRef}
      style={{
        transition: "opacity 0.7s cubic-bezier(0.22,1,0.36,1), transform 0.7s cubic-bezier(0.22,1,0.36,1)",
        opacity: 0,
        transform: "translateY(10px)",
        pointerEvents: "none",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "8px",
        paddingBottom: "120px",
        width: "100%",
        maxWidth: "520px",
      }}
    >
      <div
        style={{
          fontSize: "9px",
          fontWeight: 600,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "rgba(203,188,193,0.35)",
          marginBottom: "4px",
          textAlign: "center",
        }}
      >
        {title}
      </div>

      <button
        onClick={onViewMemo}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "8px",
          padding: "14px 28px",
          background: "#F8F2F3",
          border: "none",
          borderRadius: "4px",
          fontSize: "13px",
          fontWeight: 600,
          color: "#2F242B",
          cursor: "pointer",
          letterSpacing: "0.04em",
          boxShadow: "0 2px 16px rgba(0,0,0,0.25)",
          transition: "opacity 0.15s ease, transform 0.15s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = "0.92";
          e.currentTarget.style.transform = "translateY(-1px)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = "1";
          e.currentTarget.style.transform = "translateY(0)";
        }}
      >
        <BookOpen style={{ width: "14px", height: "14px" }} />
        {viewMemo}
      </button>

      <button
        onClick={onRequestReview}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "7px",
          padding: "11px 28px",
          background: "transparent",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "4px",
          fontSize: "12px",
          fontWeight: 500,
          color: "rgba(203,188,193,0.6)",
          cursor: "pointer",
          letterSpacing: "0.04em",
          transition: "border-color 0.15s ease, color 0.15s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)";
          e.currentTarget.style.color = "rgba(203,188,193,0.85)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
          e.currentTarget.style.color = "rgba(203,188,193,0.6)";
        }}
      >
        <RotateCcw style={{ width: "12px", height: "12px" }} />
        {review}
      </button>
    </div>
  );
}
