"use client";

/* eslint-disable @next/next/no-img-element */

import { Fraunces, Manrope } from "next/font/google";
import ThemeBtn from "../components/ThemeBtn";
import { FaEnvelope, FaPhoneAlt } from "react-icons/fa";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const BACKGROUND_IMAGE = "/img/home-banner/2.avif";

const Banner = () => {
  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="relative isolate flex min-h-137 flex-col items-center justify-center overflow-hidden px-5 pb-20 pt-32 text-center">
        {/* Background image and overlay */}
        <img
          src={BACKGROUND_IMAGE}
          alt=""
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-b from-[#314760]/45 via-[#314760]/65 to-[#314760]/95" />

        {/* White top with two curved openings */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1126 89"
          preserveAspectRatio="none"
          className="absolute inset-x-0 -top-px h-15 w-full fill-white md:h-22.25"
        >
          <path d="M0 0H1126V89H968A157.5 44 0 0 0 653 89H473A157.5 44 0 0 0 158 89H0Z" />
        </svg>

        <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#fadf32]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#fadf32]" />
          Real Estate & Maintenance
        </p>

        <h2
          className={`${fraunces.className} mt-4 text-3xl font-semibold text-white sm:text-[40px] `}
        >
          Looking to buy, sell or maintain a ?{""}
          <span className="font-semibold text-[#fadf32]"> property</span>
        </h2>

        <p className="mx-auto mt-6 max-w-135 text-[15px] leading-[1.55] text-white/90">
          Speak with a senior advisor about a residence, an investment, or a
          portfolio. Conversations begin in confidence.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ThemeBtn
            text="Call Now"
            href="tel:+971XXXXXXXXX"
            icon={FaPhoneAlt}
            className="border-white text-white backdrop-blur-md"
          />

          <ThemeBtn
            text="Email Us"
            href="mailto:info@yourdomain.com"
            icon={FaEnvelope}
            className="border-white text-white backdrop-blur-md"
          />
        </div>
      </div>
    </section>
  );
};

export default Banner;
