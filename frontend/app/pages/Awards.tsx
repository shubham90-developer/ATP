"use client";

/* eslint-disable @next/next/no-img-element */
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  useAboutContent,
  withAboutContent,
} from "@/app/about/lib/useAboutContent";
import { Fraunces, Manrope } from "next/font/google";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const manrope = Manrope({ subsets: ["latin"] });

const arrowButton =
  "flex h-[46px] w-[46px] cursor-pointer items-center justify-center rounded-full border border-[#290c69] bg-[#290c69] text-lg text-white transition-colors duration-300 disabled:cursor-default disabled:border-gray-300 disabled:bg-black";

const Awards = () => {
  const { content, t, img, ui } = useAboutContent();
  const section = content.awards;
  const awards = section.items;
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateButtons = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanPrev(track.scrollLeft > 2);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 2);
  }, []);

  useEffect(() => {
    updateButtons();
    window.addEventListener("resize", updateButtons);
    return () => window.removeEventListener("resize", updateButtons);
  }, [updateButtons, awards.length]);

  // Slide by one card
  const slide = (direction: number) => {
    const track = trackRef.current;
    const card = track?.firstElementChild as HTMLElement | null;
    if (!track || !card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    track.scrollBy({
      left: direction * (card.offsetWidth + gap),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="bg-white px-5 py-10 sm:px-10 lg:px-20 lg:py-20">
        {/* Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.18em] text-[#290c69]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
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
          </div>

          <div className="flex items-center justify-between gap-5">
            <p className="text-[13px] font-semibold tracking-[0.08em] text-[#4a4a4a]">
              {t(section.totalLabel)} · {t(section.swipeLabel)}
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => slide(-1)}
                disabled={!canPrev}
                aria-label={ui("Previous awards", "الجوائز السابقة")}
                className={arrowButton}
              >
                <FiChevronLeft />
              </button>
              <button
                type="button"
                onClick={() => slide(1)}
                disabled={!canNext}
                aria-label={ui("Next awards", "الجوائز التالية")}
                className={arrowButton}
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        </div>

        {/* Timeline slider */}
        <ul
          ref={trackRef}
          dir="ltr"
          onScroll={updateButtons}
          className="mt-10 flex snap-x snap-mandatory gap-8 overflow-x-auto overscroll-x-contain scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          {awards.map((award, index) => {
            const isTop = index % 2 === 0;
            const isFirst = index === 0;
            const isLast = index === awards.length - 1;

            return (
              <li
                key={award.id}
                dir={ui("ltr", "rtl")}
                className="grid w-55 shrink-0 snap-start grid-rows-[256px_56px_256px]"
              >
                {/* Card */}
                <article
                  className={`rounded-3xl bg-[#290c69] p-3.5 shadow-[0_8px_20px_rgba(15,23,42,0.08)] ${
                    isTop ? "row-start-1 self-end" : "row-start-3 self-start"
                  }`}
                >
                  <div className="aspect-129/100 overflow-hidden rounded-2xl bg-[#475b70]">
                    <img
                      src={img(award.image) || undefined}
                      alt={`${t(award.title)} - ${t(award.by)}`}
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p
                    className={`${fraunces.className} mt-3 text-[15px] font-semibold text-[#fadf32]`}
                  >
                    {award.year} · {t(award.by)}
                  </p>
                  <h3 className="mt-1 text-sm font-bold leading-snug text-white">
                    {t(award.title)}
                  </h3>
                </article>

                {/* Line and dot */}
                <div
                  aria-hidden="true"
                  className="relative row-start-2 flex items-center justify-center"
                >
                  <span
                    className={`absolute h-0.5 bg-[#fadf32] ${
                      isFirst ? "left-0" : "-left-4"
                    } ${isLast ? "right-0" : "-right-4"}`}
                  />
                  <span className="relative flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 border-[#fadf32] bg-white">
                    <span className="h-2 w-2 rounded-full bg-[#fadf32]" />
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default withAboutContent(Awards);
