import { createContext, useContext, useState } from "react";
import { Smartphone, Monitor } from "lucide-react";

type LayoutMode = "portrait" | "landscape";

interface LayoutContextValue {
  layout: LayoutMode;
  setLayout: (l: LayoutMode) => void;
}

const LayoutContext = createContext<LayoutContextValue | null>(null);

export function LayoutProvider({ children }: { children: React.ReactNode }) {
  const [layout, setLayoutState] = useState<LayoutMode>(() => {
    const stored = localStorage.getItem("life_council_layout");
    return stored === "landscape" ? "landscape" : "portrait";
  });

  const setLayout = (l: LayoutMode) => {
    setLayoutState(l);
    localStorage.setItem("life_council_layout", l);
  };

  return (
    <LayoutContext.Provider value={{ layout, setLayout }}>
      {children}
    </LayoutContext.Provider>
  );
}

export function useLayout() {
  const ctx = useContext(LayoutContext);
  if (!ctx) throw new Error("useLayout must be used within LayoutProvider");
  return ctx;
}

export function LayoutToggle() {
  const { layout, setLayout } = useLayout();
  const isLandscape = layout === "landscape";

  return (
    <button
      onClick={() => setLayout(isLandscape ? "portrait" : "landscape")}
      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border transition-all text-xs font-medium"
      style={{ borderColor: "#F0DDE4", background: "white", color: "#8E6B79" }}
      aria-label="Toggle layout"
      title={isLandscape ? "Switch to portrait" : "Switch to landscape"}
    >
      {isLandscape ? (
        <Smartphone className="w-3.5 h-3.5" style={{ color: "#C9A0B0" }} />
      ) : (
        <Monitor className="w-3.5 h-3.5" style={{ color: "#C9A0B0" }} />
      )}
    </button>
  );
}
