"use client";

/* eslint-disable @next/next/no-img-element */
import React from "react";
import {
  useAboutContent,
  aboutIcon,
  withAboutContent,
} from "@/app/about/lib/useAboutContent";
import { Fraunces, Manrope } from "next/font/google";
const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const manrope = Manrope({ subsets: ["latin"] });

const curvePositions = ["left-[14%]", "left-[58%]"];

const Counter = () => {
  const { content, t, img } = useAboutContent();
  const section = content.counter;
  const counters = section.counters;
  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="bg-white py-11">
        {/* Gray area */}
        <div className="relative isolate bg-[#f2f3f5] px-6 pb-16 pt-16 sm:px-10 lg:px-12.75 lg:pb-36 lg:pt-25">
          {/* Top curve (gray bumps rising into the white area) */}
          {curvePositions.map((position) => (
            <span
              key={`top-${position}`}
              aria-hidden="true"
              className={`absolute bottom-full hidden h-11 w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f2f3f5] sm:block ${position}`}
            />
          ))}

          {/* Bottom curve (white bumps rising into the gray area) */}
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
            className="pointer-events-none absolute bottom-3.5 left-5 -z-10 hidden h-47.5 w-40 object-contain opacity-60 lg:block"
          />

          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            {t(section.badge)}
          </p>

          <h2
            className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] max-w-170`}
          >
            {t(section.title)}{" "}
            <span className="font-semibold text-[#290c69]">
              {t(section.highlightedTitle)}
            </span>
            {t(section.titleSuffix) && <> {t(section.titleSuffix)}</>}
          </h2>

          {/* Cards */}
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {counters.map((item, index) => {
              const Icon = aboutIcon(item.icon);
              return (
                <div
                  key={index}
                  className="flex min-h-28.5 flex-col justify-center rounded-4xl bg-white px-6.5 py-5 shadow-[0_22px_44px_rgba(40,44,52,0.1)]"
                >
                  {item.icon && (
                    <Icon
                      className="mb-2 text-xl text-[#290c69]"
                      aria-hidden="true"
                    />
                  )}
                  <p className="text-[32px] font-semibold leading-none tracking-[-0.02em] text-[#290c69]">
                    {t(item.value)}
                  </p>
                  <p className="mt-2.5 text-[13px] font-semibold leading-tight text-[#111]">
                    {t(item.label)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default withAboutContent(Counter);
