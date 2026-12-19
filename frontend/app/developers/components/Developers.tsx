"use client";

import { Fraunces } from "next/font/google";
/* eslint-disable @next/next/no-img-element */
import {
  useGetDevelopersQuery,
  type ILocalizedString,
} from "@/store/developersAPi";

import { useLanguage } from "@/app/components/LanguageToggle";
import React, { useMemo, useState } from "react";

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

const Developers = () => {
  const language = useLanguage();
  const [query, setQuery] = useState("");
  const { data, isLoading, isFetching, isError, refetch } =
    useGetDevelopersQuery(undefined, {
      refetchOnMountOrArgChange: 30,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    });

  const t = (value: ILocalizedString) => value[language];
  const ui = (en: string, ar: string) => (language === "ar" ? ar : en);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const developers = data?.developers ?? [];
    return developers.filter((developer) =>
      [
        developer.name.en,
        developer.name.ar,
        developer.city.en,
        developer.city.ar,
      ].some((value) => value.toLowerCase().includes(q)),
    );
  }, [data, query]);

  if (!data) {
    if (isLoading || isFetching) {
      return (
        <p role="status" className="mx-auto py-20 text-center text-[#6b7078]">
          {ui("Loading developers...", "جارٍ تحميل المطورين...")}
        </p>
      );
    }

    return (
      <div role="alert" className="mx-auto py-20 text-center text-[#6b7078]">
        <p>
          {isError
            ? ui("Unable to load developers.", "تعذر تحميل المطورين.")
            : ui("Developers unavailable.", "المطورون غير متاحين.")}
        </p>
        <button
          type="button"
          onClick={() => {
            void refetch();
          }}
          className="mt-4 rounded-full bg-[#290c69] px-6 py-3 text-sm text-white"
        >
          {ui("Try again", "حاول مرة أخرى")}
        </button>
      </div>
    );
  }

  const { section } = data;

  return (
    <section
      dir={language === "ar" ? "rtl" : "ltr"}
      lang={language}
      className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10"
    >
      <div className="relative mx-auto overflow-hidden rounded-[28px] bg-white">
        {/* ---------- Top (white) ---------- */}
        <div className="px-6 pb-34 pt-30 ">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            {t(section.badge)}
          </p>

          <h2
            className={`${fraunces.className} relative mt-4 w-full text-3xl font-semibold text-[#3f4249] sm:text-[50px]`}
          >
            {t(section.title)}{" "}
            <span className="font-semibold text-[#290c69]">
              {t(section.highlightedTitle)}
            </span>
          </h2>

          <p className=" mt-3 max-w-2xl  text-base leading-[1.6] text-[#6b7078]">
            {t(section.description)}
          </p>
        </div>

        {/* ---------- Bottom (grey) ---------- */}
        <div className="relative bg-[#f3f4f5] px-4 pb-24 pt-16 sm:px-6 sm:pb-28 sm:pt-20">
          {/* two bumps rising into the white area */}
          <span className="pointer-events-none absolute -top-10 left-[14%] h-10 w-[29%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f3f4f5]" />
          <span className="pointer-events-none absolute -top-10 left-[60%] h-10 w-[29%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f3f4f5]" />

          <div className="relative mx-auto w-full max-w-180">
            {/* Search */}
            <label className="flex items-center gap-3 rounded-full border border-[#dcdfe3] bg-[#f8f9fb] px-5 py-3 text-[#4a4f57] transition-all duration-300 hover:border-[#290c69]/30 hover:bg-white focus-within:border-[#290c69]/50 focus-within:bg-white focus-within:shadow-[0_8px_24px_rgba(41,12,105,0.08)]">
              <SearchIcon />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t(section.searchPlaceholder)}
                aria-label={t(section.searchPlaceholder)}
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#9aa0a8]"
              />
            </label>
          </div>

          {/* Brands */}
          <div className="relative mx-auto mt-14 w-full max-w-7xl">
            {filtered.length === 0 ? (
              <p className="text-center text-sm text-[#6b7078]">
                {t(section.emptyMessage)}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
                {filtered.map((d) => (
                  <div
                    key={d.id}
                    className="group flex cursor-pointer flex-col items-center rounded-3xl p-5 text-center transition-all duration-300 ease-out hover:-translate-y-2 hover:bg-white hover:shadow-[0_20px_40px_rgba(41,12,105,0.08)]"
                  >
                    <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#ebecee] shadow-[0_8px_24px_rgba(0,0,0,0.04)] ring-0 ring-[#290c69]/20 transition-all duration-300 group-hover:scale-110 group-hover:bg-white group-hover:shadow-[0_12px_30px_rgba(41,12,105,0.15)] group-hover:ring-2">
                      {d.logo[language].url && (
                        <img
                          src={d.logo[language].url}
                          alt={t(d.name)}
                          width={80}
                          height={48}
                          loading="lazy"
                          className="h-12 w-20 object-contain transition-transform duration-300 group-hover:scale-110"
                        />
                      )}
                    </div>

                    <h3 className="mt-6 text-lg font-medium text-[#1f2328] transition-colors duration-300 group-hover:text-[#290c69]">
                      {t(d.name)}
                    </h3>
                    <p className="mt-3 text-xs font-medium uppercase tracking-[0.2em] text-[#6b7078] transition-all duration-300 group-hover:tracking-[0.28em] group-hover:text-[#290c69]">
                      {t(d.city)}
                    </p>

                    {/* accent line */}
                    <span className="mt-4 h-0.5 w-0 rounded-full bg-[#290c69] transition-all duration-300 group-hover:w-8" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Developers;
