/* eslint-disable @next/next/no-img-element */
import React from "react";
import { Fraunces } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });

// Replace the image paths with your own files
const locations = [
  { city: "GYM", image: "/img/Amenities/1.webp" },
  { city: "Swimming Pool", image: "/img/Amenities/2.webp" },
  { city: "Built In Wardrobes", image: "/img/Amenities/3.webp" },
  { city: "Covered Parking", image: "/img/Amenities/4.webp" },
  { city: "Balcony", image: "/img/Amenities/5.webp" },
  { city: "Pets Allowed", image: "/img/Amenities/6.webp" },
];

const Amenities = () => {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className="grid gap-12 overflow-hidden bg-white px-10 py-10 lg:grid-cols-[1fr_640px] lg:gap-10 lg:px-20 lg:py-20">
        {" "}
        {/* Left content */}
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            Premium Amenities
          </p>

          <h2
            className={`${fraunces.className} mt-4 max-w-xl text-3xl font-semibold leading-tight text-[#3f4249] sm:text-[40px]`}
          >
            Enjoy modern amenities designed for comfort, convenience, and a{" "}
            <span className="text-[#290c69]">better lifestyle.</span>
          </h2>
        </div>
        {/* Location cards */}
        <ul className="mx-auto grid w-full max-w-125 grid-cols-2 gap-3 sm:grid-cols-3">
          {locations.map((item) => (
            <li
              key={item.city}
              className="group relative aspect-4/5 overflow-hidden rounded-xl bg-[#334860]"
            >
              <img
                src={item.image}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3">
                <h3
                  className={`${fraunces.className} text-sm font-medium leading-tight text-white sm:text-base`}
                >
                  {item.city}
                </h3>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Amenities;
