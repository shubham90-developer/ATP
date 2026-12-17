"use client";

import { Fraunces } from "next/font/google";
import Image from "next/image";
import React from "react";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });

const team = [
  {
    id: 1,
    name: "GOHAR",
    role: "IT DIRECTOR",
    image: "/img/team/GOHAR.webp",
    moveUp: 0,
    zoom: 1,
  },
  {
    id: 2,
    name: "SHAM",
    role: "MARKETING MANAGER",
    image: "/img/team/SHAM.webp",
    moveUp: 0,
    zoom: 1,
  },
  {
    id: 3,
    name: "ARSHAD",
    role: "ACCOUNTANT",
    image: "/img/team/ARSHAD.webp",
    moveUp: 0,
    zoom: 1,
  },
  {
    id: 4,
    name: "NAFEER",
    role: "SALES ACCOUNT",
    image: "/img/team/NAFEER.webp",
    moveUp: 0,
    zoom: 1,
  },
  {
    id: 5,
    name: "SHAK",
    role: "REAL ESTATE AGENT",
    image: "/img/team/SHAK.webp",
    moveUp: 0,
    zoom: 1,
  },
  {
    id: 6,
    name: "ADHAM",
    role: "BUSINESS DEVELOPEMENT MANAGER",
    image: "/img/team/ADHAM.webp",
    moveUp: 0,
    zoom: 1,
  },
  {
    id: 7,
    name: "MURAD",
    role: "OPERATION MANAGER",
    image: "/img/team/MURAD.webp",
    moveUp: 0,
    zoom: 1,
  },
];

const OurTeam = () => {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
      <div className="relative mx-auto overflow-hidden rounded-[28px] bg-white">
        {/* ---------- Top (white) ---------- */}
        <div className="px-6 pb-34 pt-20 ">
          <p className="flex items-center  gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            Our Experts
          </p>

          <h2
            className={`${fraunces.className} relative  mt-4 w-full max-w-2xl text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
          >
            The Team Behind Every Success at{" "}
            <span className="font-semibold text-[#290c69]">Al Tharwaneya.</span>
          </h2>
        </div>

        {/* ---------- Bottom (grey) ---------- */}
        <div className="relative bg-[#f3f4f5] px-4 pb-24 pt-16 sm:px-6 sm:pb-28 sm:pt-20">
          {/* two bumps rising into the white area */}
          <span className="pointer-events-none absolute -top-10 left-[14%] h-10 w-[29%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f3f4f5]" />
          <span className="pointer-events-none absolute -top-10 left-[60%] h-10 w-[29%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f3f4f5]" />

          {/* Team cards */}
          <ul className="relative mx-auto grid w-full max-w-screen-xl gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
            {team.map((member) => (
              <li
                key={member.id}
                className="group rounded-[44px] p-3 transition-all duration-300 ease-out hover:-translate-y-2 hover:bg-white hover:shadow-[0_20px_40px_rgba(41,12,105,0.08)]"
              >
                <div className="relative aspect-[320/427] overflow-hidden rounded-[34px] bg-[#344a65] shadow-[0_20px_40px_rgba(15,23,42,0.12)]">
                  {/* wrapper handles hover zoom, inner image keeps your moveUp / zoom */}
                  <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-105">
                    <Image
                      src={member.image}
                      alt={`${member.name}, ${member.role}`}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="origin-top object-cover object-top"
                      style={{
                        // zoom is raised if needed, so no gap appears at the bottom
                        transform: `translateY(-${member.moveUp}%) scale(${Math.max(member.zoom, 1 + member.moveUp / 100)})`,
                      }}
                    />
                  </div>
                </div>

                <div className="px-3 pb-3">
                  <h3
                    className={`${fraunces.className} mt-5 text-xl font-light leading-snug text-[#17181c] transition-colors duration-300 group-hover:text-[#290c69]`}
                  >
                    {member.name}
                  </h3>
                  <p className="mt-1.5 text-xs uppercase tracking-[0.15em] text-[#4a5568] transition-all duration-300 group-hover:tracking-[0.22em] group-hover:text-[#290c69]">
                    {member.role}
                  </p>
                  <span className="mt-4 block h-0.5 w-0 rounded-full bg-[#290c69] transition-all duration-300 group-hover:w-8" />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default OurTeam;
