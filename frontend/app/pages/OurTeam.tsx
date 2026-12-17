/* eslint-disable @next/next/no-img-element */
import React from "react";
import Link from "next/link";
import { Fraunces, Manrope } from "next/font/google";
import { FiArrowRight } from "react-icons/fi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

// Add your team's names, roles and photos (transparent background)
// moveUp: removes blank space above the head (percent of the photo area)
// zoom: 1 = normal. Increase it if a person looks small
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
];

const OurTeam = () => {
  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="bg-white px-5 py-10 sm:px-10 lg:px-16 lg:pb-24 lg:pt-12">
        {/* Header */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.18em] text-[#290c69]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
              Our Experts
            </p>
            <h2
              className={`${fraunces.className} mt-4 max-w-170 text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
            >
              The Team Behind Every Success at{" "}
              <span className="font-semibold text-[#290c69]">
                Al Tharwaneya.
              </span>
            </h2>
          </div>

          <Link
            href="/our-team"
            className="group flex w-fit items-center gap-3 border-b border-gray-300 pb-2 text-[13px] font-bold uppercase tracking-[0.15em] text-[#290c69] transition-colors hover:text-[#86693a]"
          >
            Meet the Full Team
            <FiArrowRight className="text-base transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Team cards */}
        <ul className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((member) => (
            <li key={member.id}>
              <div className="relative aspect-320/427 overflow-hidden rounded-[40px] bg-[#344a65] shadow-[0_20px_40px_rgba(15,23,42,0.12)]">
                <img
                  src={member.image}
                  alt={`${member.name}, ${member.role}`}
                  className="absolute inset-0 h-full w-full origin-top object-cover object-top"
                  style={{
                    // zoom is raised if needed, so no gap appears at the bottom
                    transform: `translateY(-${member.moveUp}%) scale(${Math.max(member.zoom, 1 + member.moveUp / 100)})`,
                  }}
                />
              </div>
              <h3
                className={`${fraunces.className} mt-5 text-xl font-light leading-snug text-[#17181c]`}
              >
                {member.name}
              </h3>
              <p className="mt-1.5 text-xs uppercase tracking-[0.15em] text-[#4a5568]">
                {member.role}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default OurTeam;
