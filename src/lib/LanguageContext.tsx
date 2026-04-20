import { createContext, useContext, useState } from "react";
import type { Lang, Translations } from "./i18n";
import { getTranslations } from "./i18n";

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const stored = localStorage.getItem("life_council_lang");
    return (stored === "en" || stored === "zh") ? stored : "zh";
  });

  const setLang = (newLang: Lang) => {
    setLangState(newLang);
    localStorage.setItem("life_council_lang", newLang);
  };

  const t = getTranslations(lang);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}

export function LangToggle() {
  const { lang, setLang } = useLang();

  return (
    <button
      onClick={() => setLang(lang === "zh" ? "en" : "zh")}
      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border transition-all text-xs font-medium"
      style={{ borderColor: "#F0DDE4", background: "white", color: "#8E6B79" }}
      aria-label="Toggle language"
    >
      <span style={{ color: lang === "zh" ? "#4E3340" : "#C9A0B0", fontWeight: lang === "zh" ? 700 : 400 }}>中</span>
      <span style={{ color: "#E7CEDD" }}>/</span>
      <span style={{ color: lang === "en" ? "#4E3340" : "#C9A0B0", fontWeight: lang === "en" ? 700 : 400 }}>EN</span>
    </button>
  );
}
