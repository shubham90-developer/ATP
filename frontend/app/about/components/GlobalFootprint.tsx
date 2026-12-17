import React from "react";
import { Fraunces, Inter } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const inter = Inter({ subsets: ["latin"] });

const locations = [
  { city: "Abu Dhabi", country: "United Arab Emirates" },
  { city: "Dubai", country: "United Arab Emirates" },
  { city: "Ras Al Khaimah", country: "United Arab Emirates" },
  { city: "AL Shamkha", country: "United Arab Emirates" },
  { city: "Fujaira", country: "United Arab Emirates" },
  { city: "Yas Golf ", country: "United Arab Emirates" },
];

const GlobalFootprint = () => {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className="grid gap-12 overflow-hidden bg-white px-10 py-10 lg:grid-cols-[1fr_640px] lg:gap-10 lg:px-20 lg:py-20">
        {/* Left content */}
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            Global Footprint
          </p>

          <h2
            className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] max-w-170`}
          >
            From the {""}
            <span className="font-semibold text-[#290c69]"> Abu Dhabi</span>
            {""} outward.
          </h2>
        </div>

        {/* Locations grid */}
        <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((item) => (
            <div
              key={item.city}
              className="border-t border-[#c9c6d2] pb-5 pt-3.5"
            >
              <p
                className={`${fraunces.className} text-[26px] font-light italic leading-[1.17] tracking-[-0.01em] text-[#2b2b2b]`}
              >
                {item.city}
              </p>
              <p
                className={`${inter.className} mt-0.5 text-[10px] font-medium uppercase tracking-widest text-[#3b4a63]`}
              >
                {item.country}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GlobalFootprint;
