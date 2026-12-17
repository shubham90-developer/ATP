"use client";

/* eslint-disable @next/next/no-img-element */
import React from "react";
import {
  useAboutContent,
  withAboutContent,
} from "@/app/about/lib/useAboutContent";
import { Fraunces, Manrope } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const manrope = Manrope({ subsets: ["latin"] });

const CEOIntro = () => {
  const { content, t, img } = useAboutContent();
  const section = content.founder;
  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="grid items-start gap-12 bg-white py-12 lg:grid-cols-[400px_1fr] lg:gap-17.5 lg:px-10 lg:py-16">
        {/* Photo: shows the full image, nothing is cropped */}
        <div className="mx-auto w-full max-w-100 overflow-hidden rounded-[36px] bg-[#334860] shadow-[0_30px_60px_rgba(40,44,52,0.15)] lg:mx-0 lg:max-w-none">
          <img
            src={img(section.image) || undefined}
            alt={t(section.imageAlt)}
            className="block h-auto w-full"
          />
        </div>

        {/* Content */}
        <div className="relative w-full">
          {/* Big quote mark */}
          <span
            aria-hidden="true"
            className={`${fraunces.className} pointer-events-none absolute -left-6 -top-6 text-[150px] font-bold leading-none text-[#dfe2e6]`}
          >
            “
          </span>

          <p className="relative flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1 w-1 rounded-full bg-[#290c69]" />
            {t(section.badge)}
          </p>

          <h2
            className={`${fraunces.className} relative mt-4 w-full text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
          >
            {t(section.title)}{" "}
            <span className="font-semibold text-[#290c69]">
              {t(section.highlightedTitle)}
            </span>
            {t(section.titleSuffix) && <> {t(section.titleSuffix)}</>}
          </h2>

          {section.paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className={`${index === 0 ? "mt-8" : "mt-4.5"} w-full text-[15px] leading-[1.65] text-[#4a4d55]`}
            >
              {t(paragraph)}
            </p>
          ))}

          {/* Signature */}
          <div className="mt-10">
            <span className="block h-px w-9.5 bg-[#c9c6d2]" />
            <p
              className={`${fraunces.className} mt-4 text-[26px] font-normal italic leading-none tracking-[-0.01em] text-[#1b1d1f]`}
            >
              {t(section.name)}
            </p>
            <p className="mt-2.5 text-[10px] uppercase tracking-[0.12em] text-[#6b6d74]">
              {t(section.role)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default withAboutContent(CEOIntro);
