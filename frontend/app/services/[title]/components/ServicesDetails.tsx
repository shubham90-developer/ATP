/* eslint-disable @next/next/no-img-element */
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

const ServicesDetails = () => {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className="grid items-center gap-8 overflow-hidden bg-white py-10 lg:grid-cols-2 lg:gap-14 lg:px-10 lg:py-16">
        {/* Left info */}
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            Mechanical, Electrical and Plumbing
          </p>

          <h2
            className={`${fraunces.className} mt-4 max-w-170 text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
          >
            What we <span className="font-semibold text-[#290c69]">cover</span>
          </h2>

          {/* Services grid */}
          <div className="mt-8 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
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

        {/* Right image: replace with your own path */}
        <img
          src="/img/services/mep.jpg"
          alt="Mechanical, electrical and plumbing services"
          loading="lazy"
          className="aspect-4/3 w-full rounded-3xl object-cover"
        />
      </div>
    </section>
  );
};

export default ServicesDetails;
