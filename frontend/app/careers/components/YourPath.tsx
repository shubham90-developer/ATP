/* eslint-disable @next/next/no-img-element */
import React from "react";
import { Fraunces, Manrope } from "next/font/google";
const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const manrope = Manrope({ subsets: ["latin"] });

const steps = [
  {
    title: "Apply",
    text: "Submit your details in under two minutes. We review every application personally.",
  },
  {
    title: "Initial Screen",
    text: "A 30-minute call with our people team to learn about you and share more about the role.",
  },
  {
    title: "Interviews",
    text: "Two focused conversations: one with the hiring manager, one with a senior leader.",
  },
  {
    title: "Offer",
    text: "A clear, competitive offer with no hidden clauses. We move fast once we've decided.",
  },
  {
    title: "Onboard",
    text: "A structured first 90 days designed to set you up for long-term success at AL THARWANEYA.",
  },
];

const curvePositions = ["left-[14%]", "left-[58%]"];

const YourPath = () => {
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
            src="/img/logo.webp"
            alt=""
            className="pointer-events-none absolute bottom-3.5 left-5 -z-10 hidden h-47.5 w-40 object-contain opacity-60 lg:block"
          />

          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            Hiring Steps
          </p>

          <h2
            className={`${fraunces.className} mt-4 max-w-170 text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
          >
            Your path at{" "}
            <span className="font-semibold text-[#290c69]">AL THARWANEYA.</span>
          </h2>

          {/* Steps */}
          <ol className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-0">
            {steps.map((step, index) => (
              <li key={step.title} className="relative px-3 text-center">
                {/* Dashed line to the next step */}
                {index < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-s-1/2 top-7 hidden w-full border-t border-dashed border-[#290c69]/30 lg:block"
                  />
                )}

                <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#290c69] bg-[#f2f3f5] text-sm font-bold text-[#290c69]">
                  0{index + 1}
                </span>

                <h3 className="mt-5 text-sm font-bold uppercase tracking-[0.12em] text-[#111]">
                  {step.title}
                </h3>
                <p className="mx-auto mt-2 max-w-60 text-sm leading-relaxed text-[#555]">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default YourPath;
