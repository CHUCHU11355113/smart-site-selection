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
  const [language, setLanguageState] = useState<Language>("en");
  
  const { data: serverLanguage } = trpc.settings.getLanguage.useQuery();
  const setLanguageMutation = trpc.settings.setLanguage.useMutation();

  useEffect(() => {
    if (serverLanguage) {
      setLanguageState(serverLanguage as Language);
    }
  }, [serverLanguage]);

  const setLanguage = async (lang: Language) => {
    setLanguageState(lang);
    await setLanguageMutation.mutateAsync({ language: lang });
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
