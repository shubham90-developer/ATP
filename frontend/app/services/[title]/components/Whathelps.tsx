import React from "react";
import { Fraunces, Inter } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const inter = Inter({ subsets: ["latin"] });

const covers = [
  {
    title: "Electrical",
    text: "Main and sub-distribution, DBs, lighting, small power, earthing, generators and ATS panels.",
  },
  {
    title: "Plumbing and drainage",
    text: "Cold and hot water, drainage and vent stacks, pumps, tanks and sanitary fixtures.",
  },
  {
    title: "Fire fighting and fire alarm",
    text: "Sprinklers, hose reels, extinguishers, detection and alarm systems built to Civil Defence requirements.",
  },
  {
    title: "ELV and low current",
    text: "Structured cabling, CCTV, access control, intercom, public address and TV distribution.",
  },
  {
    title: "BMS and controls",
    text: "Lighting and plant controls, metering and monitoring for larger buildings.",
  },
  {
    title: "Authority approvals",
    text: "Drawings and submissions for ADDC, Civil Defence and municipality approvals in Abu Dhabi, and DEWA or SEWA elsewhere, with NOCs.",
  },
];

const Whathelps = () => {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className="grid items-start gap-8 bg-white py-10 lg:grid-cols-[2fr_3fr] lg:gap-14 lg:px-10 lg:py-16">
        {/* Left header */}
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            Mechanical, Electrical and Plumbing
          </p>

          <h2
            className={`${fraunces.className} mt-4 max-w-md text-3xl font-semibold leading-tight text-[#3f4249] sm:text-[40px]`}
          >
            What helps us respond{" "}
            <span className="font-semibold text-[#290c69]">faster</span>
          </h2>
        </div>

        {/* Right info */}
        <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
          {covers.map((item) => (
            <div
              key={item.title}
              className="border-t border-[#c9c6d2] pb-6 pt-4"
            >
              <h3
                className={`${fraunces.className} text-xl font-semibold leading-tight text-[#2b2b2b]`}
              >
                {item.title}
              </h3>
              <p
                className={`${inter.className} mt-2 text-sm leading-relaxed text-[#3b4a63]`}
              >
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Whathelps;
