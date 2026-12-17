"use client";

/* eslint-disable @next/next/no-img-element */
import React from "react";
import {
  useAboutContent,
  withAboutContent,
} from "@/app/about/lib/useAboutContent";
import { Fraunces, Inter } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const inter = Inter({ subsets: ["latin"] });

const curvePositions = ["left-[14%]", "left-[58%]"];

const QuoteSection = () => {
  const { content, t, img } = useAboutContent();
  const section = content.quote;
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
      <div className="bg-white py-11">
        {/* Dark area */}
        <div className="relative isolate bg-[radial-gradient(ellipse_50%_55%_at_50%_50%,#3a1a82_0%,#290c69_100%)] px-6 pb-20 pt-16 sm:px-10 lg:pb-32 lg:pt-25">
          {/* Top curve (dark bumps rising into the white area) */}
          {curvePositions.map((position) => (
            <span
              key={`top-${position}`}
              aria-hidden="true"
              className={`absolute bottom-full hidden h-11 w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#290c69] sm:block ${position}`}
            />
          ))}

          {/* Bottom curve (white bumps rising into the dark area) */}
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
            className="pointer-events-none absolute right-5 top-0 -z-10 hidden h-48.5 w-40 object-contain opacity-[0.12] brightness-0 invert lg:block"
          />

          <figure className="mx-auto flex max-w-175 flex-col items-center text-center">
            <span
              aria-hidden="true"
              className={`${fraunces.className} text-[44px] font-semibold leading-none text-[#7d90ad]`}
            >
              “
            </span>

            <blockquote
              className={`${fraunces.className} mt-3 text-[34px] font-light italic leading-[1.1] tracking-[-0.04em] text-white sm:text-[46px] lg:text-[58px]`}
            >
              {t(section.text)}
            </blockquote>

            <figcaption
              className={`${inter.className} mt-8 text-[10px] font-bold uppercase tracking-[0.12em] text-[#a5b8f0]`}
            >
              {t(section.author)}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
};

export default withAboutContent(QuoteSection);
