"use client";

import { useLanguage } from "@/app/components/LanguageToggle";
import {
  useGetCareersQuery,
  careersQueryOptions,
  careerText,
} from "@/store/careersApi";

import Link from "next/link";
import { Fraunces, Inter } from "next/font/google";
import { FiArrowRight } from "react-icons/fi";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const inter = Inter({ subsets: ["latin"] });

const OpenRole = () => {
  const language = useLanguage();
  const { data } = useGetCareersQuery(undefined, careersQueryOptions);
  if (!data) return null;
  const { listing } = data.section;
  const roles = data.roles;
  const t = (value: Parameters<typeof careerText>[0]) =>
    careerText(value, language);

  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className="overflow-hidden bg-white py-10 lg:px-10 lg:py-16">
        {/* Top header */}
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            {t(listing.badge)}
          </p>

          <h2
            className={`${fraunces.className} mt-4 max-w-170 text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
          >
            {t(listing.title)}{" "}
            <span className="font-semibold text-[#290c69]">
              ({roles.length})
            </span>
          </h2>
        </div>

        {!roles.length && (
          <p className="mt-8 text-[#555]">
            {language === "ar"
              ? "لا توجد وظائف متاحة حالياً."
              : "No open roles at the moment."}
          </p>
        )}
        {/* Job cards */}
        <div
          className={`${inter.className} mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8`}
        >
          {roles.map((role) => (
            <Link
              key={role.id}
              href={`/careers/${encodeURIComponent(role.slug)}`}
              className="group flex flex-col rounded-4xl border border-gray-200 bg-[#f8f9fb] p-7 transition hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none"
            >
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#290c69]">
                {t(role.department)}
              </p>
              <h3 className="mt-3 text-2xl font-bold leading-tight text-[#1d1d1f]">
                {t(role.title)}
              </h3>
              <p className="mt-3 text-base text-[#555]">
                {t(role.description)}
              </p>

              <div className="mt-auto flex items-center justify-between gap-4 pt-6">
                <p className="flex gap-3 text-sm tracking-wider text-[#555]">
                  <span>{t(role.location)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{t(role.type)}</span>
                </p>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-200 text-lg text-[#3f4249] transition group-hover:bg-[#290c69] group-hover:text-white">
                  <FiArrowRight
                    aria-hidden="true"
                    className={language === "ar" ? "rotate-180" : ""}
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OpenRole;
