import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Language, getTranslation, getMultiLangField } from "@shared/i18n";
import { trpc } from "@/lib/trpc";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  ml: <T extends { zh: string; en: string; ru: string }>(field: T) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Initialize from localStorage first, then sync with server
  const [language, setLanguageState] = useState<Language>(() => {
    const stored = localStorage.getItem("app_language");
    return (stored as Language) || "en";
  });
  
  const { data: serverLanguage } = trpc.settings.getLanguage.useQuery();
  const setLanguageMutation = trpc.settings.setLanguage.useMutation();

  useEffect(() => {
    if (serverLanguage && serverLanguage !== language) {
      setLanguageState(serverLanguage as Language);
      localStorage.setItem("app_language", serverLanguage);
    }
  }, [serverLanguage]);

  const setLanguage = async (lang: Language) => {
    // Save to localStorage immediately
    localStorage.setItem("app_language", lang);
    setLanguageState(lang);
    
    // Save to server
    await setLanguageMutation.mutateAsync({ language: lang });
    
    // Force full page reload to ensure all components re-render
    window.location.reload();
  };

  const t = (key: string) => getTranslation(language, key);
  
  const ml = <T extends { zh: string; en: string; ru: string }>(field: T) =>
    getMultiLangField(field, language);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, ml }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
