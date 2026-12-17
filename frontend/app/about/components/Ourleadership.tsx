"use client";

/* eslint-disable @next/next/no-img-element */
import React from "react";
import {
  useAboutContent,
  withAboutContent,
} from "@/app/about/lib/useAboutContent";
import { Fraunces, Manrope } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const curvePositions = ["left-[13.97%]", "left-[57.99%]"];

const Ourleadership = () => {
  const { content, t, img } = useAboutContent();
  const section = content.leadership;
  const team = section.members;
  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="bg-white py-11">
        {/* Gray area */}
        <div className="relative isolate bg-[#f2f3f5] px-6 pb-16 pt-16 sm:px-10 lg:px-12.75 lg:pb-36 lg:pt-25">
          {/* Top curve */}
          {curvePositions.map((position) => (
            <span
              key={`top-${position}`}
              aria-hidden="true"
              className={`absolute bottom-full hidden h-11 w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f2f3f5] sm:block ${position}`}
            />
          ))}

          {/* Bottom curve */}
          {curvePositions.map((position) => (
            <span
              key={`bottom-${position}`}
              aria-hidden="true"
              className={`absolute bottom-0 hidden h-11 w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-white sm:block ${position}`}
            />
          ))}

          {/* Logo watermark */}
          <img
            src={img(content.watermark) || undefined}
            alt=""
            className="pointer-events-none absolute -bottom-10 left-0 -z-10 h-30 w-43.5 object-contain sm:h-85 sm:w-57 lg:h-50 lg:w-40"
          />

          {/* Header */}
          <div>
            <p className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.18em] text-[#290c69]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
              {t(section.badge)}
            </p>
            <h2
              className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
            >
              {t(section.title)}{" "}
              <span className="font-semibold text-[#290c69]">
                {t(section.highlightedTitle)}
              </span>
              {t(section.titleSuffix) && <> {t(section.titleSuffix)}</>}
            </h2>
          </div>

          {/* Team cards */}
          <ul className="mt-12 grid max-w-180 gap-10 sm:grid-cols-2">
            {team.map((member) => (
              <li key={member.id}>
                <div className="relative aspect-320/427 overflow-hidden rounded-[40px] bg-[#344a65] shadow-[0_20px_40px_rgba(15,23,42,0.12)]">
                  <img
                    src={img(member.image) || undefined}
                    alt={`${t(member.name)}, ${t(member.role)}`}
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                </div>
                <h3
                  className={`${fraunces.className} mt-5 text-xl font-light leading-snug text-[#17181c]`}
                >
                  {t(member.name)}
                </h3>
                <p className="mt-1.5 text-xs uppercase tracking-[0.15em] text-[#4a5568]">
                  {t(member.role)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default withAboutContent(Ourleadership);
