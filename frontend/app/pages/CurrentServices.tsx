/* eslint-disable @next/next/no-img-element */
import React from "react";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi";

const fraunces = Fraunces({ subsets: ["latin"] });

const locations = [
  "MEP",
  "HVAC",
  "Real Estate",
  "Property Management",
  "General Maintenance",
];

const services = [
  { id: 1, title: "Real Estate", image: "/img/services/1.jpg" },
  { id: 2, title: "General Maintenance", image: "/img/services/2.jpg" },
  {
    id: 3,
    title: "Property Management",
    image: "/img/services/property management.jpg",
  },
];

const CurrentServices = () => {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className="overflow-hidden bg-white py-10 px-10 lg:py-20 lg:px-20">
        {/* Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
              Discover Our Comprehensive Services
            </p>
            <h2
              className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] max-w-170`}
            >
              Discover Our Complete Range of Professional
              <span className="font-semibold text-[#290c69]">
                {" "}
                Property Solutions
              </span>
            </h2>
            <p className="mt-3 max-w-160 text-base leading-relaxed text-[#555]">
              Explore our wide range of professional property maintenance,
              interior, and facility solutions, delivering quality and
              excellence across Abu Dhabi.
            </p>
          </div>

          <Link
            href="/services"
            className="flex w-fit items-center gap-3 border-b border-gray-300 pb-2 text-xs font-medium uppercase tracking-[0.18em] text-[#290c69] transition hover:text-[#86693a]"
          >
            View All Services
            <FiArrowUpRight className="text-sm" />
          </Link>
        </div>

        {/* Services marquee */}
        <div className="mt-12 overflow-hidden border-y border-gray-200 py-8 mask-[linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <div className="flex w-max animate-[marquee_30s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:animate-none">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1} className="flex">
                {locations.map((location) => (
                  <li
                    key={location}
                    className={`${fraunces.className} flex items-center whitespace-nowrap text-3xl font-light text-[#55565c] sm:text-[40px]`}
                  >
                    {location}
                    <span className="px-14 text-2xl">·</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* Service cards */}
        <div className="mt-12 grid gap-7.5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <Link
              key={service.id}
              href={`/services/${encodeURIComponent(service.title)}`}
              className="group relative block aspect-203/250 overflow-hidden rounded-[40px] bg-gray-200 shadow-sm"
            >
              <img
                src={service.image}
                alt=""
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-black/30" />

              <div className="absolute inset-x-0 bottom-0 p-8 text-white">
                <h3 className="text-2xl font-bold xl:text-[32px]">
                  {service.title}
                </h3>

                {/* Always visible on touch screens, shown on hover on desktop */}
                <div className="grid grid-rows-[1fr] transition-all duration-500 [@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0 group-hover:grid-rows-[1fr]! group-hover:opacity-100! group-focus-visible:grid-rows-[1fr]! group-focus-visible:opacity-100!">
                  <div className="overflow-hidden">
                    <div className="flex items-center justify-between gap-4 pt-5">
                      <span className="text-xs font-bold uppercase tracking-[0.18em]">
                        Explore Services
                      </span>
                      <span className="flex h-12 w-12 shrink-0 backdrop-blur-md items-center justify-center rounded-full bg-white text-xl text-[#290c69] transition group-hover:bg-[#290c69] group-hover:text-white">
                        <FiArrowRight />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <style>{`@keyframes marquee { to { transform: translateX(-50%); } }`}</style>
    </section>
  );
};

export default CurrentServices;
