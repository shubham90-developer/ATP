"use client";

/* eslint-disable @next/next/no-img-element */
import React from "react";
import {
  useAboutContent,
  aboutIcon,
  withAboutContent,
} from "@/app/about/lib/useAboutContent";
import Link from "next/link";
import { Fraunces, Manrope } from "next/font/google";
import { FiArrowRight } from "react-icons/fi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

// 3 slanted images. Order: left, center, right
const imageLayout = [
  {
    position: "left-0 top-0 h-[69.26%] w-[36.34%]",
    shape: "polygon(13.68% 14.02%, 100% 0, 85.47% 90.19%, 0 100%)",
  },
  {
    position: "left-[32.61%] top-[12.94%] h-[76.38%] w-[38.2%]",
    shape: "polygon(15.45% 4.66%, 100% 0, 82.93% 100%, 0 94.07%)",
  },
  {
    position: "left-[65.53%] top-[30.74%] h-[69.26%] w-[34.47%]",
    shape: "polygon(14.41% 0, 100% 14.02%, 85.59% 100%, 0 90.65%)",
  },
];

// Gold border points inside a 322 x 309 box
const borders = [
  "16,30 117,0 100,193 0,214",
  "124,51 228,40 207,276 105,262",
  "227,95 322,125 306,309 211,289",
];

// Left and right positions of the curves
const curves = ["left-[14%]", "left-[58%]"];

const AboutUs = () => {
  const { content, t, img, ui } = useAboutContent();
  const section = content.homeAbout;
  const aboutImages = section.images.slice(0, 3).map((image, index) => ({
    ...imageLayout[index],
    src: img(image.image),
    id: image.id,
  }));
  const stats = section.stats;

  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="overflow-hidden bg-white">
        {/* Top curves */}
        <div aria-hidden="true" className="relative h-17">
          {curves.map((position) => (
            <span
              key={position}
              className={`absolute bottom-0 h-[62%] w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f3f4f6] ${position}`}
            />
          ))}
        </div>

        {/* Gray area */}
        <div className="relative isolate bg-[#f3f4f6] px-5 py-14 sm:px-10 lg:py-20">
          {/* Logo watermark */}
          <img
            src={img(content.watermark) || undefined}
            alt=""
            className="pointer-events-none absolute bottom-5 right-5 -z-10 h-37.5 w-26 object-contain lg:h-54 lg:w-37.5"
          />

          <div className="grid items-center gap-12 lg:grid-cols-2">
            {/* Left images */}
            <div className="relative mx-auto aspect-322/309 w-full max-w-150">
              {aboutImages.map((image, index) => (
                <div
                  key={image.id}
                  className={`absolute overflow-hidden bg-gray-300 ${image.position}`}
                  style={{ clipPath: image.shape }}
                >
                  <img
                    src={image.src || undefined}
                    alt={ui(
                      `About us photo ${index + 1}`,
                      `صورة من نحن ${index + 1}`,
                    )}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}

              {/* Gold borders */}
              <svg
                aria-hidden="true"
                viewBox="0 0 322 309"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                {borders.slice(0, aboutImages.length).map((points) => (
                  <polygon
                    key={points}
                    points={points}
                    fill="none"
                    stroke="#fadf32"
                    strokeWidth="1"
                  />
                ))}
              </svg>
            </div>

            {/* Right content */}
            <div>
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#290c69]">
                <span className="h-1 w-1 rounded-full bg-[#290c69]" />
                {t(section.badge)}
              </p>

              <h2
                className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] max-w-170`}
              >
                {t(section.title)}{" "}
                <span className="font-semibold text-[#290c69]">
                  {t(section.highlightedTitle)}
                </span>
                {t(section.titleSuffix) && <> {t(section.titleSuffix)}</>}
              </h2>

              <p className="mt-6 text-[15px] leading-[1.55] text-[#55565c]">
                {t(section.description)}
              </p>

              <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6">
                {stats.map(({ icon, value, label }, index) => {
                  const Icon = aboutIcon(icon);
                  return (
                    <li key={index}>
                      {icon && (
                        <Icon
                          aria-hidden="true"
                          className="text-lg text-[#3f5576]"
                        />
                      )}
                      <p
                        className={`${fraunces.className} mt-3 text-3xl font-light text-[#1f2024] sm:text-[35px]`}
                      >
                        {t(value)}
                      </p>
                      <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-[#666]">
                        {t(label)}
                      </p>
                    </li>
                  );
                })}
              </ul>

              <Link
                href={section.buttonHref}
                className="group mt-20 inline-flex items-center gap-3 px-6 text-[14px] font-extrabold uppercase tracking-[0.12em] text-[#1f2024] transition hover:bg-gray-200 rounded-full py-3"
              >
                {t(section.buttonLabel)}
                <FiArrowRight className="text-sm transition group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom curves */}
        <div aria-hidden="true" className="relative h-10.5 bg-white">
          {curves.map((position) => (
            <span
              key={position}
              className={`absolute bottom-full h-10.5 w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-white ${position}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default withAboutContent(AboutUs);
