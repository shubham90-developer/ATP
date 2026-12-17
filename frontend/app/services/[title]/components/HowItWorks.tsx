/* eslint-disable @next/next/no-img-element */
import React from "react";
import { Fraunces, Manrope } from "next/font/google";
const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const manrope = Manrope({ subsets: ["latin"] });

const curvePositions = ["left-[14%]", "left-[58%]"];

const steps = [
  {
    title: "Site visit and scope review",
    text: "We check the building or drawings and agree what is included.",
  },
  {
    title: "Design and BOQ",
    text: "Load calculations, drawings and a priced bill of quantities.",
  },
  {
    title: "Approvals",
    text: "Submissions to the authorities for the emirate where the project sits.",
  },
  {
    title: "Installation with inspections",
    text: "Works are inspected at first fix, second fix and before closing ceilings.",
  },
  {
    title: "Testing and commissioning",
    text: "Insulation, earth, pressure and function tests, witnessed where required.",
  },
  {
    title: "Handover",
    text: "As-built drawings, test records, O&M manuals and defects period support.",
  },
];

const HowItWorks = () => {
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
            AL THARWANEYA
          </p>

          <h2
            className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] max-w-170`}
          >
            How it {""}
            <span className="font-semibold text-[#290c69]">works</span>
          </h2>

          {/* Cards */}
          <ol className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="group relative overflow-hidden rounded-3xl bg-white p-7 shadow-[0_22px_44px_rgba(40,44,52,0.1)] transition duration-300 hover:-translate-y-1.5 motion-reduce:transform-none"
              >
                {/* Top accent line on hover */}

                {/* Large faded number */}
                <span
                  aria-hidden="true"
                  className={`${fraunces.className} absolute -top-3 inset-e-4 text-8xl font-semibold text-[#290c69]/7`}
                >
                  0{index + 1}
                </span>

                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#290c69] text-lg font-bold text-white shadow-lg">
                  {index + 1}
                </span>

                <h3 className="mt-6 text-xl font-bold text-[#290c69]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#555]">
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

export default HowItWorks;
