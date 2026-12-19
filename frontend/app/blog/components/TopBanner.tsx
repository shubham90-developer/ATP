"use client";

import { Fraunces } from "next/font/google";
import { useLanguage } from "@/app/components/LanguageToggle";
import {
  useGetBlogSectionQuery,
  blogQueryOptions,
  blogText,
} from "@/store/blogApi";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });

const TopBanner = () => {
  const language = useLanguage();
  const { data, isLoading, isFetching, refetch } = useGetBlogSectionQuery(
    undefined,
    blogQueryOptions,
  );
  const t = (value: Parameters<typeof blogText>[0]) =>
    blogText(value, language);
  if (!data) {
    return (
      <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
        <div className="bg-white px-5 py-14 text-center text-[#555]">
          {isLoading || isFetching ? (
            <p role="status">
              {language === "ar"
                ? "جارٍ تحميل المقالات..."
                : "Loading blogs..."}
            </p>
          ) : (
            <>
              <p role="alert">
                {language === "ar"
                  ? "تعذر تحميل المقالات."
                  : "Unable to load blogs."}
              </p>
              <button
                type="button"
                onClick={() => {
                  void refetch();
                }}
                className="mt-3 rounded-full border border-[#290c69] px-5 py-2 text-[#290c69]"
              >
                {language === "ar" ? "حاول مرة أخرى" : "Try again"}
              </button>
            </>
          )}
        </div>
      </section>
    );
  }
  const { listing } = data.section;
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
      <div className="relative mx-auto overflow-hidden rounded-[28px] bg-white">
        {/* ---------- Top (white) ---------- */}
        <div className="px-6 pb-14 pt-30 text-start">
          <p className="flex items-center  gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            {t(listing.badge)}
          </p>

          <h2
            className={`${fraunces.className} relative mt-4 w-full text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
          >
            {t(listing.title)}{" "}
            <span className="font-semibold text-[#290c69]">
              {t(listing.highlightedTitle)}
            </span>
          </h2>

          <p className=" mt-3 max-w-md text-base leading-[1.6] text-[#6b7078]">
            {t(listing.description)}
          </p>
        </div>
      </div>
    </section>
  );
};

export default TopBanner;
