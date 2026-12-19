"use client";

/* eslint-disable @next/next/no-img-element */
import { useProjectsContent } from "@/app/projects/lib/useProjectsContent";
import React from "react";
import { Fraunces, Manrope } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const manrope = Manrope({ subsets: ["latin"] });

const curvePositions = ["left-[14%]", "left-[58%]"];

const TopBanner = () => {
  const { section, t, img } = useProjectsContent();
  const content = section.banner;
  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 pt-5 sm:px-6 lg:px-10`}
    >
      {/* Gray area */}
      <div className="relative isolate overflow-hidden rounded-t-[40px] bg-[#f2f3f5] px-6 pb-28 pt-16 sm:px-10 lg:px-16 lg:pb-45 lg:pt-27.5">
        {/* Logo watermark */}
        <img
          src={img(section.watermark) || undefined}
          alt=""
          className="pointer-events-none absolute -bottom-10 left-7 -z-10 hidden h-60 w-50 object-contain opacity-60 md:block"
        />

        {/* Bottom curve (white bumps rising into the gray area) */}
        {curvePositions.map((position) => (
          <span
            key={position}
            aria-hidden="true"
            className={`absolute bottom-0 hidden h-11 w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-white sm:block lg:h-14 ${position}`}
          />
        ))}

        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
          {t(content.badge)}
        </p>

        <h2
          className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] max-w-170`}
        >
          {t(content.title)}{" "}
          <span className="font-semibold text-[#290c69]">
            {t(content.highlightedTitle)}
          </span>
        </h2>

        <p className="mt-4 max-w-165 text-[16px] leading-[1.6] text-[#3f4249] lg:text-[17px]">
          {t(content.description)}
        </p>
      </div>
    </section>
  );
};

export default TopBanner;
