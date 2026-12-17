"use client";

/* eslint-disable @next/next/no-img-element */
import React from "react";
import {
  useAboutContent,
  withAboutContent,
} from "@/app/about/lib/useAboutContent";
import { Fraunces, Inter } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"] });
const inter = Inter({ subsets: ["latin"] });

const OurMethodology = () => {
  const { content, t, img } = useAboutContent();
  const section = content.methodology;
  const steps = section.steps;
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className="overflow-hidden bg-white px-10 py-10 lg:px-20 lg:py-20">
        {/* Heading */}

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

        {/* Timeline */}
        <div className="relative mt-8 lg:mt-14">
          {/* Center line */}
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-1/2 top-0 w-px -translate-x-1/2 bg-[#cfd2e3]"
          />

          {steps.map((step) => {
            const imageLeft = step.imageSide === "left";

            const image = (
              <div
                className={`${imageLeft ? "pr-3 sm:pr-8 lg:pr-14" : "pl-3 sm:pl-8 lg:pl-14"}`}
              >
                <div className="aspect-4/3 w-full overflow-hidden rounded-2xl bg-gray-200 shadow-sm lg:rounded-3xl">
                  <img
                    src={img(step.image) || undefined}
                    alt={t(step.title)}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            );

            const content = (
              <div
                className={`${
                  imageLeft
                    ? "pl-3 text-left sm:pl-8 lg:pl-14"
                    : "pr-3 text-right sm:pr-8 lg:pr-14"
                }`}
              >
                <p
                  className={`${fraunces.className} text-[20px] font-light leading-none text-[#5a5d66] sm:text-[28px] lg:text-[40px]`}
                >
                  {step.number}
                </p>
                <h3
                  className={`${fraunces.className} mt-2 text-[14px] font-normal leading-tight text-[#2b2b2b] sm:text-[18px] lg:mt-3 lg:text-[24px]`}
                >
                  {t(step.title)}
                </h3>
                <p
                  className={`${inter.className} mt-2 text-[8px] leading-normal text-[#6b6d74] sm:text-[11px] lg:mt-3 lg:text-[14px] lg:leading-[1.6]`}
                >
                  {t(step.text)}
                </p>
              </div>
            );

            return (
              <div
                key={step.id}
                className="relative grid grid-cols-2 items-center py-2.5 lg:py-5"
              >
                {/* Dot on the line */}
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#2a2358] lg:h-2 lg:w-2"
                />

                {imageLeft ? (
                  <>
                    {image}
                    {content}
                  </>
                ) : (
                  <>
                    {content}
                    {image}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default withAboutContent(OurMethodology);
