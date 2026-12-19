"use client";

/* eslint-disable @next/next/no-img-element */
import { useProjectContent } from "@/app/projects/lib/useProjectsContent";
import React, { useState } from "react";
import { Fraunces, Manrope } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const manrope = Manrope({ subsets: ["latin"] });

const curvePositions = ["left-[14%]", "left-[58%]"];

const Testimonials = () => {
  const { project, section, t, img } = useProjectContent();
  const content = project.testimonials;
  const testimonials = content.items;
  const [index, setIndex] = useState(0);
  if (!content.enabled || !testimonials.length) return null;
  const item = testimonials[index % testimonials.length];
  const move = (step: number) =>
    setIndex(
      (i) =>
        ((i % testimonials.length) + step + testimonials.length) %
        testimonials.length,
    );

  const arrow =
    "absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#290c69] text-white shadow-md";

  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="bg-white pb-0 pt-11">
        {/* Gray area */}
        <div className="relative isolate bg-[#f2f3f5] px-6 pb-10 pt-16 sm:px-10 lg:px-12.75 lg:pb-16 lg:pt-25">
          {/* Top curve (gray bumps rising into the white area) */}
          {curvePositions.map((position) => (
            <span
              key={`top-${position}`}
              aria-hidden="true"
              className={`absolute bottom-full hidden h-11 w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f2f3f5] sm:block ${position}`}
            />
          ))}

          {/* Logo watermark */}
          <img
            src={img(section.watermark) || undefined}
            alt=""
            className="pointer-events-none absolute bottom-3.5 left-5 -z-10 hidden h-47.5 w-40 object-contain opacity-60 lg:block"
          />

          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            {t(content.badge)}
          </p>

          <h2
            className={`${fraunces.className} mt-4 max-w-170 text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
          >
            {t(content.title)}{" "}
            <span className="font-semibold text-[#290c69]">
              {t(content.highlightedTitle)}
            </span>
          </h2>

          {/* Cards */}
          <div className="relative mx-auto mt-8 max-w-3xl rounded-3xl bg-white px-14 py-8 text-center shadow-[0_22px_44px_rgba(40,44,52,0.1)] sm:px-20">
            <div aria-live="polite">
              <p
                className="text-[#f5b301]"
                aria-label={`${item.rating} out of 5 stars`}
              >
                {"★".repeat(item.rating)}
              </p>
              <p className="mt-3 min-h-14 text-base text-[#3f4249]">
                {t(item.text)}
              </p>

              <div className="mt-5 flex items-center justify-center gap-3 text-start">
                <img
                  src={img(item.image) || img(section.watermark) || undefined}
                  alt=""
                  className="h-11 w-11 rounded-full border-2 border-[#290c69] object-contain"
                />
                <div>
                  <p className="text-sm font-bold text-[#290c69]">
                    {t(item.name)}
                  </p>
                  <p className="text-xs text-gray-500">{t(item.role)}</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              aria-label={t(section.controls.previousReview)}
              onClick={() => move(-1)}
              className={`${arrow} left-3`}
            >
              ←
            </button>
            <button
              type="button"
              aria-label={t(section.controls.nextReview)}
              onClick={() => move(1)}
              className={`${arrow} right-3`}
            >
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
