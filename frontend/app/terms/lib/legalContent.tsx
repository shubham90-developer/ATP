/* eslint-disable @next/next/no-img-element */
"use client";

import { Fraunces } from "next/font/google";
import { useLanguage } from "@/app/components/LanguageToggle";
import {
  useGetLegalPageQuery,
  legalQueryOptions,
  type ILocalizedText,
  type LegalPageKind,
} from "@/store/legalPageApi";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });

export default function LegalContent({ kind }: { kind: LegalPageKind }) {
  const language = useLanguage();
  const { data, isLoading, isFetching, refetch } = useGetLegalPageQuery(
    kind,
    legalQueryOptions,
  );
  const t = (value?: ILocalizedText) => value?.[language] || value?.en || "";
  const ui = (en: string, ar: string) => (language === "ar" ? ar : en);

  if (!data) {
    return (
      <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
        <div className="rounded-[28px] bg-white px-6 py-16 text-center text-[#6b7078]">
          {isLoading || isFetching ? (
            <p role="status">{ui("Loading...", "جارٍ التحميل...")}</p>
          ) : (
            <>
              <p role="alert">
                {ui("Unable to load this page.", "تعذر تحميل هذه الصفحة.")}
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 rounded-full border border-[#290c69] px-5 py-2 text-[#290c69]"
              >
                {ui("Try again", "حاول مرة أخرى")}
              </button>
            </>
          )}
        </div>
      </section>
    );
  }

  const sections = [...(data.sections ?? [])]
    .sort((a, b) => a.order - b.order)
    .map((section, i) => ({
      ...section,
      anchor: "legal-section-" + (section._id || i + 1),
    }));
  const heroImage =
    data.heroImage?.[language]?.url || data.heroImage?.en?.url || "";
  const title = t(data.heroTitle);
  const words = title.trim().split(/\s+/);
  const highlight = words.length > 1 ? words.pop() : "";
  const mainTitle = words.join(" ");

  return (
    <section
      dir={language === "ar" ? "rtl" : "ltr"}
      className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10"
    >
      <div className="relative mx-auto overflow-hidden rounded-[28px] bg-white">
        {/* Top (white) */}
        <div className="px-6 pb-14 pt-10 text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            {ui("Legal", "قانوني")}
          </p>

          <h2
            className={`${fraunces.className} relative mt-4 w-full text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
          >
            {mainTitle}{" "}
            {highlight && (
              <span className="font-semibold text-[#290c69]">{highlight}</span>
            )}
          </h2>

          {t(data.heroDescription) && (
            <p className="mx-auto mt-3 max-w-md whitespace-pre-line text-base leading-[1.6] text-[#6b7078]">
              {t(data.heroDescription)}
            </p>
          )}

          {heroImage && (
            <img
              src={heroImage}
              alt={title}
              className="mx-auto mt-6 max-h-96 w-full max-w-5xl rounded-3xl object-cover"
            />
          )}
        </div>

        {/* Bottom (grey) */}
        <div className="relative bg-[#f3f4f5] px-4 pb-24 pt-16 sm:px-6 sm:pb-28 sm:pt-20">
          <span className="pointer-events-none absolute -top-10 left-[14%] h-10 w-[29%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f3f4f5]" />
          <span className="pointer-events-none absolute -top-10 left-[60%] h-10 w-[29%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f3f4f5]" />

          <div className="relative mx-auto grid w-full max-w-7xl gap-8 lg:grid-cols-[280px_1fr] lg:gap-12">
            {/* Table of contents */}
            <aside className="self-start rounded-3xl border border-[#dcdfe3] bg-[#f8f9fb] p-5 lg:sticky lg:top-24">
              <p className="px-3 pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
                {t(data.sidebarTitle)}
              </p>
              <nav
                aria-label={t(data.sidebarTitle)}
                className="flex flex-col gap-1"
              >
                {sections.map((s, i) => (
                  <a
                    key={s.anchor}
                    href={`#${s.anchor}`}
                    className="group flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-[#4a4f57] transition-all duration-300 hover:bg-white hover:text-[#290c69] hover:shadow-sm"
                  >
                    <span className="text-xs font-semibold text-[#9aa0a8] transition-colors group-hover:text-[#290c69]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {t(s.title)}
                  </a>
                ))}
              </nav>
            </aside>

            {/* API content */}
            <div className="min-w-0 rounded-3xl border border-[#dcdfe3] bg-[#f8f9fb] p-6 sm:p-10">
              {t(data.intro) && (
                <p className="whitespace-pre-line text-base leading-[1.8] text-[#6b7078]">
                  {t(data.intro)}
                </p>
              )}
              <div className="mt-8 divide-y divide-[#e3e5e8]">
                {sections.map((s, i) => {
                  const bullets = (s.bullets ?? []).map(t).filter(Boolean);
                  return (
                    <article
                      key={s.anchor}
                      id={s.anchor}
                      className="scroll-mt-24 py-8 first:pt-0 last:pb-0"
                    >
                      <h3
                        className={`${fraunces.className} flex items-baseline gap-3 text-xl font-semibold text-[#3f4249] sm:text-2xl`}
                      >
                        <span className="text-sm font-bold text-[#290c69]">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {t(s.title)}
                      </h3>

                      {t(s.body) && (
                        <p className="mt-3 whitespace-pre-line text-[15px] leading-[1.8] text-[#6b7078]">
                          {t(s.body)}
                        </p>
                      )}

                      {bullets.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {bullets.map((item, index) => (
                            <li
                              key={index}
                              className="flex items-start gap-3 text-[15px] leading-[1.7] text-[#6b7078]"
                            >
                              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#290c69]" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
