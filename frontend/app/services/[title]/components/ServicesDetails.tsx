"use client";

/* eslint-disable @next/next/no-img-element */
import { useServiceContent } from "../../lib/useServicesContent";
import React from "react";
import { Fraunces, Inter } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const inter = Inter({ subsets: ["latin"] });

const ServicesDetails = () => {
  const { service, t, img } = useServiceContent();
  const content = service.coverage;
  const covers = content.items ?? [];
  if (!covers.length && !img(content.image)) return null;
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className="grid items-center gap-8 overflow-hidden bg-white py-10 lg:grid-cols-2 lg:gap-14 lg:px-10 lg:py-16">
        {/* Left info */}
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

          {/* Services grid */}
          <div className="mt-8 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
            {covers.map((item, index) => (
              <div key={index} className="border-t border-[#c9c6d2] pb-6 pt-4">
                <h3
                  className={`${fraunces.className} text-xl font-semibold leading-tight text-[#2b2b2b]`}
                >
                  {t(item.title)}
                </h3>
                <p
                  className={`${inter.className} mt-2 text-sm leading-relaxed text-[#3b4a63]`}
                >
                  {t(item.text)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Coverage image */}
        <img
          src={img(content.image) || undefined}
          alt={t(content.imageAlt)}
          loading="lazy"
          className="aspect-4/3 w-full rounded-3xl object-cover"
        />
      </div>
    </section>
  );
};

export default ServicesDetails;
