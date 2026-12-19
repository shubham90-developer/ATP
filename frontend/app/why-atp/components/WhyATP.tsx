"use client";

/* eslint-disable @next/next/no-img-element */
import { useGetWhyAtpQuery } from "@/store/why-atpApi";
import { useLanguage } from "@/app/components/LanguageToggle";
import { FiAward, FiUsers, FiTarget, FiBriefcase } from "react-icons/fi";
import { Fraunces, Manrope } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const icons = { FiAward, FiUsers, FiTarget, FiBriefcase };

const WhyATP = () => {
  const language = useLanguage();
  // Same endpoint and query argument as TopBanner: RTK Query shares the cache.
  const { data } = useGetWhyAtpQuery(undefined, {
    refetchOnMountOrArgChange: 30,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  // TopBanner handles the page's loading and retry state.
  if (!data) return null;
  const section = data.whyChooseUs;
  const imageUrl = section.image[language].url;
  return (
    <section
      dir={language === "ar" ? "rtl" : "ltr"}
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="bg-white px-5 py-10 sm:px-10 lg:px-20 lg:py-16">
        {/* soft background glows */}
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#1e1b6e]/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-[#f5b740]/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] ">
          {/* ---------- Left ---------- */}
          <div className="lg:sticky lg:top-24">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#290c69]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
              {section.badge[language]}
            </p>

            <h2
              className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] `}
            >
              {section.title[language]}{" "}
              <span className="font-semibold text-[#290c69]">
                {section.highlightedTitle[language]}
              </span>
            </h2>

            {imageUrl && (
              <div className="relative mt-8">
                <div className="absolute -inset-2 rounded-4xl bg-linear-to-br from-[#f5b740]/60 to-[#1e1b6e]/30 blur-xl" />
                <div className="relative overflow-hidden rounded-3xl border-4 border-white shadow-2xl">
                  <img
                    src={imageUrl}
                    alt={section.imageAlt[language]}
                    loading="lazy"
                    width={600}
                    height={600}
                    className="h-auto w-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>

          {/* ---------- Right ---------- */}
          <div className="grid gap-5 sm:grid-cols-2">
            {section.points.map((point, i) => {
              const Icon = icons[point.icon];
              return (
                <div
                  key={point.id}
                  className={`group relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-[#1e1b6e]/30 hover:shadow-xl ${
                    i % 2 === 1 ? "sm:mt-8" : ""
                  }`}
                >
                  {/* big faded number */}
                  <span className="absolute right-4 top-2 text-6xl font-extrabold text-slate-100 transition group-hover:text-[#f5b740]/30">
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-[#1e1b6e] to-[#5b4de0] text-white shadow-lg shadow-[#1e1b6e]/30 transition group-hover:scale-110">
                    {Icon && <Icon size={22} />}
                  </span>

                  <h3 className="relative mt-5 text-lg font-semibold text-slate-900">
                    {point.title[language]}
                  </h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-slate-600">
                    {point.description[language]}
                  </p>

                  {/* bottom accent line */}
                  <span className="absolute bottom-0 left-0 h-1 w-0 bg-linear-to-r from-[#f5b740] to-[#1e1b6e] transition-all duration-500 group-hover:w-full" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyATP;
