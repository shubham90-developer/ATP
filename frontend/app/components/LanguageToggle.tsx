"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";

export type Language = "en" | "ar";
const STORAGE_KEY = "atp-language";
const CHANGE_EVENT = "atp-language-change";
let fallbackLanguage: Language = "en";

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(CHANGE_EVENT, listener);
  };
}
function getLanguage(): Language {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "ar" || value === "en" ? value : fallbackLanguage;
  } catch {
    return fallbackLanguage;
  }
}
const getServerLanguage = (): Language => "en";

// Existing translation hook remains compatible with other components.
const translations = {
  en: {
    welcome: "Welcome",
    description: "This content changes with the language.",
  },
  ar: { welcome: "أهلاً وسهلاً", description: "يتغير هذا المحتوى حسب اللغة." },
};
const TranslationContext = createContext<
  (key: keyof typeof translations.en) => string
>((key) => translations.en[key]);

type SwitchState = {
  selected: Language;
  language: Language;
  toggle: () => void;
};
const SwitchContext = createContext<SwitchState>({
  selected: "en",
  language: "en",
  toggle: () => {},
});
export const useTranslation = () => useContext(TranslationContext);
export const useLanguageSwitch = () => useContext(SwitchContext);
export const useLanguage = () => useContext(SwitchContext).language;

const LanguageToggle = ({ children }: { children: React.ReactNode }) => {
  const language = useSyncExternalStore(
    subscribe,
    getLanguage,
    getServerLanguage,
  );
  const router = useRouter();

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  const toggle = () => {
    const next: Language = getLanguage() === "ar" ? "en" : "ar";
    fallbackLanguage = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {}
    // Used by server-side About page SEO.
    document.cookie = `atp_language=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    window.dispatchEvent(new Event(CHANGE_EVENT));
    router.refresh();
  };

  return (
    <SwitchContext.Provider value={{ selected: language, language, toggle }}>
      <TranslationContext.Provider value={(key) => translations[language][key]}>
        <div>{children}</div>
        {/* MobileMenu already uses useLanguageSwitch; this is the desktop switch. */}
        <button
          type="button"
          role="switch"
          aria-checked={language === "ar"}
          aria-label="Arabic / العربية"
          onClick={toggle}
          dir="ltr"
          className="fixed bottom-0 left-[calc(12px+env(safe-area-inset-left,0px))] z-1000 m-0 box-border hidden h-14 w-15 cursor-pointer touch-manipulation select-none appearance-none grid-cols-1 grid-rows-2 rounded-2xl border-0 bg-slate-200 p-0.75 text-xs leading-none shadow-lg [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-blue-600 xl:grid print:hidden"
        >
          <span
            className={`absolute left-0.75 top-0.75 h-6.25 w-13.5 rounded-full bg-slate-900 transition-transform duration-300 motion-reduce:transition-none ${language === "ar" ? "translate-y-6.25" : "translate-y-0"}`}
          />
          {(["en", "ar"] as const).map((code) => (
            <span
              key={code}
              className={`relative place-self-center whitespace-nowrap transition-colors duration-300 motion-reduce:transition-none ${language === code ? "text-white" : "text-[#34495f]"}`}
            >
              {code === "en" ? "EN" : "العربية"}
            </span>
          ))}
        </button>
      </TranslationContext.Provider>
    </SwitchContext.Provider>
  );
};
export default LanguageToggle;
