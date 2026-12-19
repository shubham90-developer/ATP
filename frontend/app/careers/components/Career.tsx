"use client";

import { Fraunces } from "next/font/google";
import { useLanguage } from "@/app/components/LanguageToggle";
import {
  useGetCareersQuery,
  careersQueryOptions,
  careerText,
} from "@/store/careersApi";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });

const Career = () => {
  const language = useLanguage();
  const { data, isLoading, isFetching, isError, refetch } = useGetCareersQuery(
    undefined,
    careersQueryOptions,
  );
  const t = (value: Parameters<typeof careerText>[0]) =>
    careerText(value, language);
  const ui = (en: string, ar: string) => (language === "ar" ? ar : en);

  if (!data) {
    return (
      <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
        <div className="rounded-[28px] bg-white px-6 py-20 text-center text-[#555]">
          {isLoading || isFetching ? (
            <p role="status">
              {ui("Loading careers...", "جارٍ تحميل الوظائف...")}
            </p>
          ) : (
            <>
              <p role="alert">
                {ui("Unable to load careers.", "تعذر تحميل الوظائف.")}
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
  const { banner } = data.section;
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
      <div className="relative mx-auto overflow-hidden rounded-[28px] bg-white py-30 pb-30 px-4 sm:px-6 lg:px-10">
        {isError && (
          <div
            className="mx-6 mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"
            role="alert"
          >
            {ui(
              "Could not refresh careers. Showing the last loaded content.",
              "تعذر تحديث الوظائف. يتم عرض آخر محتوى تم تحميله.",
            )}
            <button
              type="button"
              onClick={() => void refetch()}
              className="ms-2 underline"
            >
              {ui("Retry", "إعادة المحاولة")}
            </button>
          </div>
        )}
        {/* ---------- Top (white) ---------- */}
        <div className="px-6 pb-14 pt-10 text-start">
          <p className="flex items-center justify-start gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            {t(banner.badge)}
          </p>

          <h2
            className={`${fraunces.className} relative mt-4 w-full text-3xl font-semibold text-[#3f4249] sm:text-[60px]`}
          >
            {t(banner.title)}{" "}
            <span className="font-semibold text-[#290c69]">
              {t(banner.highlightedTitle)}
            </span>
          </h2>

          <p className="mt-3 max-w-md text-base leading-[1.6] text-[#6b7078]">
            {t(banner.description)}
          </p>
        </div>

        {/* ---------- Bottom (grey) ---------- */}
        <div className="">
          {/* two bumps rising into the white area */}

          {/* Counter */}
          <dl className="grid grid-cols-2 border border-gray-400 gap-y-8 rounded-[40px] bg-[#f3f4f5] px-4 py-10 text-center shadow-[0_22px_44px_rgba(40,44,52,0.08)] lg:grid-cols-4">
            {banner.counters.map((item, index) => (
              <div key={index} className="flex flex-col-reverse">
                <dt className="mt-2 text-xs tracking-[0.14em] text-[#555]">
                  {t(item.label)}
                </dt>
                <dd className="text-2xl font-bold text-[#290c69] sm:text-4xl">
                  {t(item.value)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};

export default Career;
