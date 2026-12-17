"use client";

import { Fraunces } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });

// Replace with your company's real figures
const counters = [
  { value: "18+ Years", label: "Building together" },
  { value: "200+", label: "Team members" },
  { value: "4", label: "Locations" },
  { value: "4.8 / 5", label: "Glassdoor rating" },
];

const Career = () => {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
      <div className="relative mx-auto overflow-hidden rounded-[28px] bg-white py-30 pb-30 px-4 sm:px-6 lg:px-10">
        {/* ---------- Top (white) ---------- */}
        <div className="px-6 pb-14 pt-10 text-start">
          <p className="flex items-center justify-start gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            Careers at AL THARWANEYA
          </p>

          <h2
            className={`${fraunces.className} relative mt-4 w-full text-3xl font-semibold text-[#3f4249] sm:text-[60px]`}
          >
            Build the future of luxury{" "}
            <span className="font-semibold text-[#290c69]"> real estate.</span>
          </h2>

          <p className="mt-3 max-w-md text-base leading-[1.6] text-[#6b7078]">
            Join a team of advisors, marketers, and consultants shaping the most
            considered real estate experience in the UAE.
          </p>
        </div>

        {/* ---------- Bottom (grey) ---------- */}
        <div className="">
          {/* two bumps rising into the white area */}

          {/* Counter */}
          <dl className="grid grid-cols-2 border border-gray-400 gap-y-8 rounded-[40px] bg-[#f3f4f5] px-4 py-10 text-center shadow-[0_22px_44px_rgba(40,44,52,0.08)] lg:grid-cols-4">
            {counters.map((item) => (
              <div key={item.label} className="flex flex-col-reverse">
                <dt className="mt-2 text-xs tracking-[0.14em] text-[#555]">
                  {item.label}
                </dt>
                <dd className="text-2xl font-bold text-[#290c69] sm:text-4xl">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};

export default Career;
