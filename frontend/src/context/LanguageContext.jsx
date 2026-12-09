'use client';

import { createContext, useContext, useState, useEffect } from "react";
import { translations } from "@/lib/data";

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  // Check URL query param ?lang=hi, default to 'en' (professional English)
  const [lang, setLang] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const params = new URLSearchParams(window.location.search);
        const urlLang = params.get("lang");
        if (urlLang === "hi" || urlLang === "en") return urlLang;
      } catch {
        // fallback
      }
    }
    return "en";
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const toggleLang = () => {
    setLang(prev => (prev === "en" ? "hi" : "en"));
  };

  const t = translations[lang] || translations.en;

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
