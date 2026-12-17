import React from "react";
import Link from "next/link";
import { Fraunces, Inter } from "next/font/google";
import { FiArrowRight } from "react-icons/fi";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const inter = Inter({ subsets: ["latin"] });

// Replace with your real openings and links
const roles = [
  {
    department: "Marketing",
    title: "S. Media/Content Specialist",
    description: "Social Media/Content Specialist",
    location: "Abu Dhabi",
    type: "Full Time",
  },
  {
    department: "Customer Experience",
    title: "Property Consultant",
    description: "Property Consultant",
    location: "Abu Dhabi",
    type: "Full Time",
  },
  {
    department: "Operations",
    title: "Legal & Compliance Advisor",
    description: "Legal & Compliance Advisor",
    location: "Abu Dhabi",
    type: "Full Time",
  },
  {
    department: "Marketing",
    title: "Senior Videographer",
    description: "Senior Videographer",
    location: "Abu Dhabi",
    type: "Full Time",
  },
];

const OpenRole = () => {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className="overflow-hidden bg-white py-10 lg:px-10 lg:py-16">
        {/* Top header */}
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            AL THARWANEYA
          </p>

          <h2
            className={`${fraunces.className} mt-4 max-w-170 text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
          >
            Open roles{" "}
            <span className="font-semibold text-[#290c69]">
              ({roles.length})
            </span>
          </h2>
        </div>

        {/* Job cards */}
        <div
          className={`${inter.className} mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8`}
        >
          {roles.map((role) => (
            <Link
              key={role.title}
              href={"/careers/${role.title}"}
              className="group flex flex-col rounded-4xl border border-gray-200 bg-[#f8f9fb] p-7 transition hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none"
            >
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#290c69]">
                {role.department}
              </p>
              <h3 className="mt-3 text-2xl font-bold leading-tight text-[#1d1d1f]">
                {role.title}
              </h3>
              <p className="mt-3 text-base text-[#555]">{role.description}</p>

              <div className="mt-auto flex items-center justify-between gap-4 pt-6">
                <p className="flex gap-3 text-sm tracking-wider text-[#555]">
                  <span>{role.location}</span>
                  <span aria-hidden="true">·</span>
                  <span>{role.type}</span>
                </p>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gray-200 text-lg text-[#3f4249] transition group-hover:bg-[#290c69] group-hover:text-white">
                  <FiArrowRight aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default OpenRole;
