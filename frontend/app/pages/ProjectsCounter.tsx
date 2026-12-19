"use client";

/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useRef, useState } from "react";
import { Fraunces } from "next/font/google";
import { FiChevronLeft, FiChevronRight, FiX } from "react-icons/fi";
import {
  useProjectsContent,
  withProjectsContent,
} from "@/app/projects/lib/useProjectsContent";
import ThemeBtn from "../components/ThemeBtn";

const fraunces = Fraunces({ subsets: ["latin"] });

const sideShape = "polygon(0 6.45%, 100% 0, 100% 93.55%, 0 100%)";
const centerShape = "polygon(0 6.9%, 100% 0, 100% 93.1%, 0 100%)";

// Slanted images. Order: left, center, right
const geometry = [
  {
    shape: sideShape,
    position: "left-0 top-[16.04%] h-[77.99%] w-[28.23%]",
  },
  {
    shape: centerShape,
    position: "left-[30.1%] top-0 h-full w-[39.78%]",
  },
  {
    shape: sideShape,
    position: "left-[71.77%] top-[16.04%] h-[77.99%] w-[28.23%]",
  },
];
const curvePositions = ["left-[13.97%]", "left-[57.99%]"];

const sliderButton =
  "flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/15 text-xl text-white backdrop-blur-md transition hover:bg-white/30";

type SliderState = {
  images: string[];
  index: number;
};

const ProjectsCounter = () => {
  const { section, t, img } = useProjectsContent();
  const home = section.home;
  const galleryImages = home.gallery.map(img).filter(Boolean);
  const thumbnails = galleryImages.slice(0, 4);
  const moreCount = galleryImages.length - thumbnails.length;
  const showcase = geometry
    .map((item, index) => ({ ...item, image: img(home.showcase[index]) }))
    .filter((item) => item.image);
  const showcaseImages = showcase.map((item) => item.image);
  const stats = home.showStats ? home.stats : [];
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
    <section className="mx-auto w-full max-w-screen-2xl px-4 pt-10 sm:px-6 lg:px-10">
      <div className="overflow-hidden rounded-t-[40px] bg-white">
        {/* Gray area */}
        <div className="relative isolate bg-[#f3f4f6] px-5 py-12 sm:px-10 lg:px-16 lg:pb-24 lg:pt-20">
          {/* Logo watermark */}
          <img
            src={img(section.watermark) || undefined}
            alt=""
            className="pointer-events-none absolute -bottom-10 left-0 -z-10 h-30 w-43.5 object-contain sm:h-85 sm:w-57 lg:h-50 lg:w-40"
          />

          <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-10 xl:gap-16">
            {/* Left content */}
            <div>
              <p className="flex items-center gap-1.75 text-[12px] font-bold uppercase tracking-[0.2em] text-[#290c69]">
                <span className="h-1 w-1 rounded-full bg-[#290c69]" />
                {t(home.badge)}
              </p>

              <h2
                className={`${fraunces.className} mt-5 text-[38px] font-light leading-[1.15] tracking-[-0.02em] text-[#3f4249] sm:text-[48px] xl:text-[64px]`}
              >
                {t(home.title)}{" "}
                <span className="font-semibold text-[#290c69]">
                  {t(home.highlightedTitle)}
                </span>
              </h2>

              <ThemeBtn
                text={t(home.cta)}
                href="/projects"
                className="mt-3 border border-white bg-[#290c69] text-white backdrop-blur-md"
              />

              {/* Project Gallery */}
              <p className="mt-10 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#290c69]">
                {t(home.galleryTitle)}
              </p>

              <div className="mt-3 grid max-w-95 grid-cols-4 gap-3">
                {thumbnails.map((src, index) => {
                  const showMore =
                    index === thumbnails.length - 1 && moreCount > 0;

                  return (
                    <button
                      key={src + index}
                      type="button"
                      onClick={() => openSlider(galleryImages, index)}
                      aria-label={`${t(section.controls.openPhoto)} ${index + 1}`}
                      className="relative aspect-square cursor-pointer overflow-hidden rounded-2xl bg-gray-200 shadow-sm transition hover:-translate-y-0.5"
                    >
                      <img
                        src={src}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                      {showMore && (
                        <span
                          className={`${fraunces.className} absolute inset-0 flex items-center justify-center bg-[#34495f]/60 text-lg text-white`}
                        >
                          +{moreCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Slanted images */}
            <div className="relative mx-auto aspect-372/318 w-full max-w-155">
              <span className="absolute -top-4 left-1/2 z-10 flex h-7 -translate-x-1/2 items-center whitespace-nowrap rounded-lg bg-[#290c69] px-4 text-[9px] font-extrabold uppercase tracking-[0.08em] text-white sm:text-[10px]">
                {t(home.showcaseLabel)}
              </span>

              {showcase.map((item, index) => (
                <button
                  key={item.image + index}
                  type="button"
                  onClick={() => openSlider(showcaseImages, index)}
                  aria-label={`${t(section.controls.openPhoto)} ${index + 1}`}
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
          </div>

          {/* Info cards */}
          {stats.length > 0 && (
            <dl className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-16 lg:grid-cols-4">
              {stats.map(({ label, value }) => (
                <div
                  key={label.en}
                  className="flex min-h-27.5 flex-col justify-center rounded-3xl border border-[#d9dde3] bg-white px-4 py-5 shadow-[0_6px_18px_rgba(15,23,42,0.04)] sm:min-h-32 sm:px-7"
                >
                  <dt className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#290c69] sm:text-[11px]">
                    {t(label)}
                  </dt>
                  <dd
                    className={`${fraunces.className} mt-2.5 text-xl text-[#1f2024] sm:text-[28px] lg:text-2xl xl:text-[30px]`}
                  >
                    {t(value)}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* Curved white bottom */}
        <div aria-hidden="true" className="relative h-10.5 bg-white">
          {curvePositions.map((position) => (
            <span
              key={position}
              className={`absolute bottom-full h-9.25 w-[28.1%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-white ${position}`}
            />
          ))}
        </div>
      </div>

      {/* Full screen slider */}
      {slider && (
        <dialog
          ref={dialogRef}
          aria-label={t(section.controls.galleryLabel)}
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
            alt={`${t(section.controls.galleryLabel)} ${slider.index + 1}`}
            className="absolute inset-0 h-full w-full object-contain px-3 py-24 sm:px-20"
          />

          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label={t(section.controls.closeGallery)}
            className={`${sliderButton} absolute right-4 top-4`}
          >
            <FiX />
          </button>

          {hasMultiple && (
            <div className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-6 sm:static">
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label={t(section.controls.previousPhoto)}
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
                aria-label={t(section.controls.nextPhoto)}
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

export default withProjectsContent(ProjectsCounter);
