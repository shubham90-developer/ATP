"use client";
import React, { createContext, useContext, useEffect, useState } from "react";

type Language = "en" | "ar";

// Add all your page text here, using the same keys in both languages
const translations = {
  en: {
    welcome: "Welcome",
    description: "This content changes with the language.",
  },
  ar: { welcome: "أهلاً وسهلاً", description: "يتغير هذا المحتوى حسب اللغة." },
};

const LanguageContext = createContext<
  (key: keyof typeof translations.en) => string
>((key) => translations.en[key]);

type SwitchState = { selected: Language; toggle: () => void };

const SwitchContext = createContext<SwitchState>({
  selected: "en",
  toggle: () => {},
});

export const useTranslation = () => useContext(LanguageContext);

// Used by MobileMenu (or any other button) to read and change the language
export const useLanguageSwitch = () => useContext(SwitchContext);

const LanguageToggle = ({ children }: { children: React.ReactNode }) => {
  const [selected, setSelected] = useState<Language>("en"); // moves the switch at once
  const [language, setLanguage] = useState<Language>("en"); // updates content after fade out

  useEffect(() => {
    if (selected === language) return;
    const timer = setTimeout(() => setLanguage(selected), 200);
    return () => clearTimeout(timer);
  }, [selected, language]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  const toggle = () => setSelected((s) => (s === "en" ? "ar" : "en"));

  return (
    <SwitchContext.Provider value={{ selected, toggle }}>
      <LanguageContext.Provider value={(key) => translations[language][key]}>
        <div
          className={`transition-opacity duration-200 motion-reduce:transition-none ${
            selected === language ? "opacity-100" : "opacity-0"
          }`}
        >
          {children}
        </div>

        {/* Desktop only: on mobile the toggle lives inside MobileMenu */}
        <button
          type="button"
          role="switch"
          aria-checked={selected === "ar"}
          aria-label="Arabic / العربية"
          onClick={toggle}
          dir="ltr"
          className="fixed bottom-0 left-[calc(12px+env(safe-area-inset-left,0px))] z-1000 m-0 box-border hidden h-14 w-15 cursor-pointer touch-manipulation select-none appearance-none grid-cols-1 grid-rows-2 rounded-2xl border-0 bg-slate-200 p-0.75 text-xs leading-none shadow-lg [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-blue-600 xl:grid print:hidden"
        >
          <span
            className={`absolute left-0.75 top-0.75 h-6.25 w-13.5 rounded-full bg-slate-900 transition-transform duration-300 motion-reduce:transition-none ${
              selected === "ar" ? "translate-y-6.25" : "translate-y-0"
            }`}
          />
          {(["en", "ar"] as const).map((code) => (
            <span
              key={code}
              className={`relative place-self-center whitespace-nowrap transition-colors duration-300 motion-reduce:transition-none ${
                selected === code ? "text-white" : "text-slate-700"
              }`}
            >
              {code === "en" ? "EN" : "العربية"}
            </span>
          ))}
        </button>
      </LanguageContext.Provider>
    </SwitchContext.Provider>
  );
};

export default LanguageToggle;
