"use client";

import { Fraunces } from "next/font/google";
import { useMemo, useState } from "react";
import { useGetAboutUsQuery } from "@/store/aboutUsApi";
import { useLanguage } from "@/app/components/LanguageToggle";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });

const SearchIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`}
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const Faq = () => {
  const language = useLanguage();
  const { data, isLoading, isFetching, isError, refetch } = useGetAboutUsQuery(
    undefined,
    {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    },
  );
  const [query, setQuery] = useState("");
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);
  const faq = data?.faq;
  const ui = (en: string, ar: string) => (language === "ar" ? ar : en);

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase(language);
    return (faq?.items ?? [])
      .map((item, index) => ({
        // Use original array position and question text, not the filtered index.
        key: `${index}-${item.question.en}-${item.question.ar}`,
        question: item.question[language],
        answer: item.answer[language],
      }))
      .filter(
        (item) =>
          !q ||
          item.question.toLocaleLowerCase(language).includes(q) ||
          item.answer.toLocaleLowerCase(language).includes(q),
      );
  }, [faq, language, query]);

  if (!faq) {
    return (
      <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
        <div className="rounded-[28px] bg-white px-6 py-16 text-center text-[#6b7078]">
          {isLoading || isFetching ? (
            <p role="status">
              {ui("Loading questions...", "جارٍ تحميل الأسئلة...")}
            </p>
          ) : (
            <>
              <p role="alert">
                {isError
                  ? ui("Unable to load questions.", "تعذر تحميل الأسئلة.")
                  : ui("Questions are unavailable.", "الأسئلة غير متاحة.")}
              </p>
              <button
                type="button"
                className="mt-4 rounded-full bg-[#290c69] px-6 py-2 text-white"
                onClick={() => void refetch()}
              >
                {ui("Try again", "حاول مرة أخرى")}
              </button>
            </>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      dir={language === "ar" ? "rtl" : "ltr"}
      className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10"
    >
      <div className="relative mx-auto overflow-hidden rounded-[28px] bg-white">
        {/* ---------- Top (white) ---------- */}
        <div className="px-6 pb-14 pt-10 text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            {faq.badge[language]}
          </p>

          <h2
            className={`${fraunces.className} relative mt-4 w-full text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
          >
            {faq.title[language]}{" "}
            <span className="font-semibold text-[#290c69]">
              {faq.highlightedTitle[language]}
            </span>
            {faq.titleSuffix[language] && <> {faq.titleSuffix[language]}</>}
          </h2>

          <p className="mx-auto mt-3 max-w-md text-base leading-[1.6] text-[#6b7078]">
            {ui(
              "Everything you wanted to know about buying with us — and a few things you hadn’t thought to ask.",
              "كل ما ترغب في معرفته عن الشراء معنا، وبعض الأمور التي ربما لم تفكر في السؤال عنها.",
            )}
          </p>
        </div>

        {/* ---------- Bottom (grey) ---------- */}
        <div className="relative bg-[#f3f4f5] px-4 pb-24 pt-16 sm:px-6 sm:pb-28 sm:pt-20">
          {/* two bumps rising into the white area */}
          <span className="pointer-events-none absolute -top-10 left-[14%] h-10 w-[29%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f3f4f5]" />
          <span className="pointer-events-none absolute -top-10 left-[60%] h-10 w-[29%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f3f4f5]" />

          <div className="relative mx-auto w-full max-w-180">
            {/* Search */}
            <label className="flex items-center gap-3 rounded-full border border-[#dcdfe3] bg-[#f8f9fb] px-5 py-3 text-[#4a4f57]">
              <SearchIcon />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOpenQuestion(null);
                }}
                placeholder={ui("Search...", "ابحث...")}
                aria-label={ui("Search questions", "ابحث عن الأسئلة")}
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#9aa0a8]"
              />
            </label>

            {/* Accordion */}
            <div className="mt-5 overflow-hidden rounded-3xl border border-[#dcdfe3] bg-[#f8f9fb]">
              {filtered.length === 0 && (
                <p className="px-6 py-8 text-center text-sm text-[#6b7078]">
                  {ui("No questions found.", "لم يتم العثور على أسئلة.")}
                </p>
              )}

              {filtered.map((item, i) => {
                const open = openQuestion === item.key;
                return (
                  <div
                    key={item.key}
                    className={
                      i !== filtered.length - 1
                        ? "border-b border-[#e3e5e8]"
                        : ""
                    }
                  >
                    <button
                      type="button"
                      onClick={() => setOpenQuestion(open ? null : item.key)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-start text-[15px] font-medium text-[#2f343b]"
                    >
                      <span>{item.question}</span>
                      <span className="shrink-0 text-[#4a4f57]">
                        <ChevronIcon open={open} />
                      </span>
                    </button>

                    <div
                      className={`grid transition-all duration-300 ease-in-out ${
                        open
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="px-6 pb-6 text-sm leading-[1.7] text-[#6b7078]">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Faq;
