"use client";

/* eslint-disable @next/next/no-img-element */
import { useServicesContent, serviceHref } from "../lib/useServicesContent";
import React from "react";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import { FiArrowRight } from "react-icons/fi";

const fraunces = Fraunces({ subsets: ["latin"] });

const Services = () => {
  const { section, services: allServices, t, img } = useServicesContent();
  const content = section.listing;
  const services = allServices;
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className="overflow-hidden bg-white px-4 py-10 sm:px-10 lg:px-20 lg:py-20">
        {/* Header */}
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            {t(content.badge)}
          </p>
          <h2
            className={`${fraunces.className} mt-4 max-w-170 text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
          >
            {t(content.title)}{" "}
            <span className="font-semibold text-[#290c69]">
              {t(content.highlightedTitle)}
            </span>
          </h2>
          <p className="mt-3 max-w-160 text-base leading-relaxed text-[#555]">
            {t(content.description)}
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
                    key={service.slug}
                    className={`${fraunces.className} flex items-center whitespace-nowrap text-3xl font-light text-[#55565c] sm:text-[40px]`}
                  >
                    {t(service.title)}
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
              key={service.slug}
              href={serviceHref(service.slug)}
              className="group relative block aspect-203/250 overflow-hidden rounded-[40px] bg-gray-200 shadow-sm"
            >
              <img
                src={img(service.cardImage) || undefined}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/50 to-black/20" />

              <div className="absolute inset-x-0 bottom-0 p-6 text-white xl:p-8">
                <h3 className="text-2xl font-bold xl:text-[32px]">
                  {t(service.title)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/90">
                  {t(service.text)}
                </p>
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-white/70">
                  {t(service.tags)}
                </p>

                {/* Always visible on touch screens, shown on hover on desktop */}
                <div className="grid grid-rows-[1fr] transition-all duration-500 [@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0 group-hover:grid-rows-[1fr]! group-hover:opacity-100! group-focus-visible:grid-rows-[1fr]! group-focus-visible:opacity-100!">
                  <div className="overflow-hidden">
                    <div className="flex items-center justify-between gap-4 pt-5">
                      <span className="text-xs font-bold uppercase tracking-[0.18em]">
                        {t(content.exploreLabel)}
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
