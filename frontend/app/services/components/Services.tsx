/* eslint-disable @next/next/no-img-element */
import React from "react";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import { FiArrowRight } from "react-icons/fi";

const fraunces = Fraunces({ subsets: ["latin"] });

// Replace image paths and links with your own
const services = [
  {
    title: "MEP",
    text: "Electrical, plumbing, fire systems and low-current works from design to handover.",
    tags: "Electrical · Plumbing · Fire fighting · ELV",
    image: "/img/services/mep.jpg",
    href: "/services/mep",
  },
  {
    title: "HVAC",
    text: "New cooling systems, replacements, annual maintenance contracts and repairs.",
    tags: "Split · VRF · Chilled water · Ventilation",
    image: "/img/services/hvac.jpg",
    href: "/services/hvac",
  },
  {
    title: "Real Estate",
    text: "Leasing and selling properties, including projects from all our listed developers.",
    tags: "Lease · Sale · Off-plan · Developers",
    image: "/img/services/real-estate.jpg",
    href: "/services/real-estate",
  },
  {
    title: "Property Management",
    text: "Tenant sourcing, rent collection, maintenance coordination and owner reporting.",
    tags: "Tenants · Rent · Maintenance · Reporting",
    image: "/img/services/property management.jpg",
    href: "/services/property-management",
  },
  {
    title: "General Maintenance",
    text: "Repairs, painting, carpentry, tiling and other small works, one-off or by contract.",
    tags: "Plumbing · Electrical · Painting · Carpentry",
    image: "/img/services/general maintence.jpg",
    href: "/services/general-maintenance",
  },
];

const Services = () => {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className="overflow-hidden bg-white px-4 py-10 sm:px-10 lg:px-20 lg:py-20">
        {/* Header */}
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            Discover Our Comprehensive Services
          </p>
          <h2
            className={`${fraunces.className} mt-4 max-w-170 text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
          >
            Discover Our Complete Range of Professional
            <span className="font-semibold text-[#290c69]">
              {" "}
              Property Solutions
            </span>
          </h2>
          <p className="mt-3 max-w-160 text-base leading-relaxed text-[#555]">
            Explore our wide range of professional property maintenance,
            interior, and facility solutions, delivering quality and excellence
            across Abu Dhabi.
          </p>
        </div>

        {/* Services marquee */}
        <div
          dir="ltr"
          className="mt-12 overflow-hidden border-y border-gray-200 py-8 mask-[linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
        >
          <div className="flex w-max animate-[marquee_30s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:animate-none">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1} className="flex">
                {services.map((service) => (
                  <li
                    key={service.title}
                    className={`${fraunces.className} flex items-center whitespace-nowrap text-3xl font-light text-[#55565c] sm:text-[40px]`}
                  >
                    {service.title}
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
              key={service.title}
              href={service.href}
              className="group relative block aspect-203/250 overflow-hidden rounded-[40px] bg-gray-200 shadow-sm"
            >
              <img
                src={service.image}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/50 to-black/20" />

              <div className="absolute inset-x-0 bottom-0 p-6 text-white xl:p-8">
                <h3 className="text-2xl font-bold xl:text-[32px]">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/90">
                  {service.text}
                </p>
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-white/70">
                  {service.tags}
                </p>

                {/* Always visible on touch screens, shown on hover on desktop */}
                <div className="grid grid-rows-[1fr] transition-all duration-500 [@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0 group-hover:grid-rows-[1fr]! group-hover:opacity-100! group-focus-visible:grid-rows-[1fr]! group-focus-visible:opacity-100!">
                  <div className="overflow-hidden">
                    <div className="flex items-center justify-between gap-4 pt-5">
                      <span className="text-xs font-bold uppercase tracking-[0.18em]">
                        Explore Services
                      </span>
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-xl text-[#290c69] transition group-hover:bg-[#290c69] group-hover:text-white">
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

export default Services;
