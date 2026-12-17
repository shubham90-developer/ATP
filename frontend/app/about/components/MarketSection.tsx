"use client";

/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useRef, useState } from "react";
import {
  useAboutContent,
  withAboutContent,
} from "@/app/about/lib/useAboutContent";
import { Fraunces, Manrope } from "next/font/google";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });
const imageShape = "polygon(0 6.9%, 100% 0, 100% 93.1%, 0 100%)";

// Single slanted image on the right side

const curvePositions = ["left-[13.97%]", "left-[57.99%]"];

const sliderButton =
  "flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/15 text-xl text-white backdrop-blur-md transition hover:bg-white/30";

type SliderState = {
  images: string[];
  index: number;
};

const MarketSection = () => {
  const { content, t, img, images, ui } = useAboutContent();
  const section = content.market;
  const showcaseImages = images(section.image);
  const showcase = showcaseImages
    .slice(0, 1)
    .map((image) => ({ image, shape: imageShape, position: "inset-0" }));
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);
  const [slider, setSlider] = useState<SliderState | null>(null);
  const isOpen = slider !== null;
  const hasMultiple = slider !== null && slider.images.length > 1;

  const openSlider = (images: string[], index: number) =>
    setSlider({ images, index });

  const move = (step: number) =>
    setSlider((current) => {
      if (!current) return current;
      const total = current.images.length;
      return { ...current, index: (current.index + step + total) % total };
    });

  // Open the full screen dialog and lock page scroll
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    dialogRef.current?.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const distance = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(distance) > 50) move(distance > 0 ? -1 : 1);
    touchX.current = null;
  };

  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="bg-white py-11">
        {/* Gray area */}
        <div className="relative isolate bg-[#f2f3f5] px-6 pb-16 pt-16 sm:px-10 lg:px-12.75 lg:pb-36 lg:pt-25">
          {/* Top curve (gray bumps rising into the white area) */}
          {curvePositions.map((position) => (
            <span
              key={`top-${position}`}
              aria-hidden="true"
              className={`absolute bottom-full hidden h-11 w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f2f3f5] sm:block ${position}`}
            />
          ))}

          {/* Bottom curve (white bumps rising into the gray area) */}
          {curvePositions.map((position) => (
            <span
              key={`bottom-${position}`}
              aria-hidden="true"
              className={`absolute bottom-0 hidden h-11 w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-white sm:block ${position}`}
            />
          ))}
          <img
            src={img(content.watermark) || undefined}
            alt=""
            className="pointer-events-none absolute -bottom-10 left-0 -z-10 h-30 w-43.5 object-contain sm:h-85 sm:w-57 lg:h-50 lg:w-40"
          />

          <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-10 xl:gap-16">
            {/* Slanted images */}
            <div className="relative mx-auto aspect-372/318 w-full max-w-155">
              {showcase.map((item, index) => (
                <button
                  key={item.image}
                  type="button"
                  onClick={() => openSlider(showcaseImages, index)}
                  aria-label={ui(
                    `View project image ${index + 1} in full screen`,
                    `عرض صورة المشروع ${index + 1} بملء الشاشة`,
                  )}
                  className={`group absolute cursor-pointer bg-[#fadf32] focus-visible:bg-[#4169e1] ${item.position}`}
                  style={{ clipPath: item.shape }}
                >
                  <span
                    className="absolute inset-0.5 overflow-hidden bg-gray-200"
                    style={{ clipPath: item.shape }}
                  >
                    <img
                      src={item.image}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </span>
                </button>
              ))}
            </div>
            {/* Left content */}
            <div>
              <p className="flex items-center gap-1.75 text-[12px] font-bold uppercase tracking-[0.2em] text-[#290c69]">
                <span className="h-1 w-1 rounded-full bg-[#290c69]" />
                {t(section.badge)}
              </p>

              <h2
                className={`${fraunces.className} mt-5 text-[38px] font-light leading-[1.15] tracking-[-0.02em] text-[#3f4249] sm:text-[48px] xl:text-[64px]`}
              >
                {t(section.title)}{" "}
                <span className="font-semibold text-[#290c69]">
                  {t(section.highlightedTitle)}
                </span>
                {t(section.titleSuffix) && <> {t(section.titleSuffix)}</>}
              </h2>

              {/* Project Gallery */}
              <p className="mt-10 text-[18px] font-semibold  tracking-[0.18em] text-[#3f4249]">
                {t(section.quote)} {t(section.quoteAuthor)}
              </p>
              <p className="mt-6 text-[15px] leading-[1.55] text-[#55565c]">
                {t(section.description)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full screen slider */}
      {slider && (
        <dialog
          ref={dialogRef}
          aria-label={ui("Project gallery", "معرض المشاريع")}
          onClose={() => setSlider(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") move(-1);
            if (e.key === "ArrowRight") move(1);
          }}
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none border-0 bg-black/95 p-0 text-white"
        >
          <img
            src={slider.images[slider.index]}
            alt={ui(
              `Project photo ${slider.index + 1}`,
              `صورة المشروع ${slider.index + 1}`,
            )}
            className="absolute inset-0 h-full w-full object-contain px-3 py-24 sm:px-20"
          />

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={ui("Close gallery", "إغلاق المعرض")}
            className={`${sliderButton} absolute right-4 top-4`}
          >
            <FiX />
          </button>

          {hasMultiple && (
            <div className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-6 sm:static">
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label={ui("Previous photo", "الصورة السابقة")}
                className={`${sliderButton} sm:absolute sm:left-4 sm:top-1/2 sm:-translate-y-1/2`}
              >
                <FiChevronLeft />
              </button>

              <p className="text-sm sm:absolute sm:bottom-8 sm:left-1/2 sm:-translate-x-1/2">
                {slider.index + 1} / {slider.images.length}
              </p>

              <button
                type="button"
                onClick={() => move(1)}
                aria-label={ui("Next photo", "الصورة التالية")}
                className={`${sliderButton} sm:absolute sm:right-4 sm:top-1/2 sm:-translate-y-1/2`}
              >
                <FiChevronRight />
              </button>
            </div>
          )}
        </dialog>
      )}
    </section>
  );
};

export default withAboutContent(MarketSection);
