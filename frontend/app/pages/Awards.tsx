"use client";

/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useRef, useState } from "react";
import { Fraunces, Manrope } from "next/font/google";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const manrope = Manrope({ subsets: ["latin"] });

// Sample data from the design. Replace with your own awards.
const awards = [
  {
    id: 1,
    year: 2026,
    by: "Binghatti",
    title: "Broker Recognition Award",
    image: "/img/about/2.jpg",
  },
  {
    id: 2,
    year: 2026,
    by: "Azizi",
    title: "Channel Partnership Award",
    image: "/img/about/3.jpg",
  },
  {
    id: 3,
    year: 2026,
    by: "dubizzle",
    title: "Agency of the Year",
    image: "/img/about/3.jpg",
  },
  {
    id: 4,
    year: 2026,
    by: "Modon",
    title: "Top Broker Award",
    image: "/img/about/2.jpg",
  },
  {
    id: 5,
    year: 2025,
    by: "Aldar · SODIC",
    title: "Top #1 Performing Broker Agency",
    image: "/img/about/3.jpg",
  },
  {
    id: 6,
    year: 2025,
    by: "Company Name",
    title: "Award Title",
    image: "/img/about/2.jpg",
  },
];

const TOTAL_LABEL = "18+ recognitions";

const arrowButton =
  "flex h-[46px] w-[46px] cursor-pointer items-center justify-center rounded-full border border-[#290c69] bg-[#290c69] text-lg text-white transition-colors duration-300 disabled:cursor-default disabled:border-gray-300 disabled:bg-black";

const Awards = () => {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateButtons = () => {
    const track = trackRef.current;
    if (!track) return;
    setCanPrev(track.scrollLeft > 2);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 2);
  };

  useEffect(() => {
    updateButtons();
    window.addEventListener("resize", updateButtons);
    return () => window.removeEventListener("resize", updateButtons);
  }, []);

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
              Recognition
            </p>

            <h2
              className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] max-w-170`}
            >
              Award-winning,{" "}
              <span className="font-semibold text-[#290c69]">
                {" "}
                by every measure.
              </span>
            </h2>
          </div>

          <div className="flex items-center justify-between gap-5">
            <p className="text-[13px] font-semibold tracking-[0.08em] text-[#4a4a4a]">
              {TOTAL_LABEL} · swipe →
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => slide(-1)}
                disabled={!canPrev}
                aria-label="Previous awards"
                className={arrowButton}
              >
                <FiChevronLeft />
              </button>
              <button
                type="button"
                onClick={() => slide(1)}
                disabled={!canNext}
                aria-label="Next awards"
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
                      src={award.image}
                      alt={`${award.title} - ${award.by}`}
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p
                    className={`${fraunces.className} mt-3 text-[15px] font-semibold text-[#fadf32]`}
                  >
                    {award.year} · {award.by}
                  </p>
                  <h3 className="mt-1 text-sm font-bold leading-snug text-white">
                    {award.title}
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

export default Awards;
