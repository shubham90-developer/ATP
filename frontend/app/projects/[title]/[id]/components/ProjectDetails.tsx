"use client";

/* eslint-disable @next/next/no-img-element */
import { useProjectContent } from "@/app/projects/lib/useProjectsContent";
import React from "react";
import { Fraunces, Manrope } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const manrope = Manrope({ subsets: ["latin"] });

const ProjectDetails = () => {
  const { project, t, img } = useProjectContent();
  const content = project.details;
  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="grid  items-stretch gap-10 sm:gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-20  bg-white py-12 lg:px-10 lg:py-16">
        {/* Content */}
        <div className="relative w-full">
          {/* Big quote mark */}
          <span
            aria-hidden="true"
            className={`${fraunces.className} pointer-events-none absolute -left-6 -top-6 text-[150px] font-bold leading-none text-[#dfe2e6]`}
          >
            “
          </span>

          <p className="relative flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1 w-1 rounded-full bg-[#290c69]" />
            {t(content.badge)}
          </p>

          <h2
            className={`${fraunces.className} relative mt-4 w-full text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
          >
            {t(content.title)}{" "}
            <span className="font-semibold text-[#290c69]">
              {t(content.highlightedTitle)}
            </span>
          </h2>

          {content.paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className="mt-8 w-full text-[15px] leading-[1.65] text-[#4a4d55]"
            >
              {t(paragraph)}
            </p>
          ))}
        </div>
        {/* Photo: shows the full image, nothing is cropped */}
        <div className="mx-auto w-full max-w-100 overflow-hidden rounded-[36px] bg-[#334860] shadow-[0_30px_60px_rgba(40,44,52,0.15)] lg:mx-0 lg:max-w-none">
          <img
            src={img(content.image) || undefined}
            alt={t(content.imageAlt)}
            className="block h-auto w-full"
          />
        </div>
      </div>
    </section>
  );
};

export default ProjectDetails;
