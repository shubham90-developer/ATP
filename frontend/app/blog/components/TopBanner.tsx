"use client";

import { Fraunces } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });

const TopBanner = () => {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
      <div className="relative mx-auto overflow-hidden rounded-[28px] bg-white">
        {/* ---------- Top (white) ---------- */}
        <div className="px-6 pb-14 pt-30 text-start">
          <p className="flex items-center  gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            Insights
          </p>

          <h2
            className={`${fraunces.className} relative mt-4 w-full text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
          >
            Market Intelligence &{" "}
            <span className="font-semibold text-[#290c69]">lifestyle.</span>
          </h2>

          <p className=" mt-3 max-w-md text-base leading-[1.6] text-[#6b7078]">
            Stay informed with expert insights on the UAE real estate market,
            investment trends, and the Almira lifestyle.
          </p>
        </div>
      </div>
    </section>
  );
};

export default TopBanner;
