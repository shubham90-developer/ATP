"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Fraunces, Manrope } from "next/font/google";
import { FiArrowUpRight, FiMapPin } from "react-icons/fi";
import TopFilter from "./TopFilter";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

type Project = {
  id: number;
  title: string;
  description: string;
  video: string;
  destination: string;
};

const slug = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

// Replace with your real data (or your API response).
const projects: Project[] = [
  {
    id: 1,
    title: "ATP Properties",
    description:
      "A short description about this project, its location and what makes it special.",
    video: "/img/projects/AL SHAMKHA.mp4",
    destination: "Abu Dhabi",
  },
  {
    id: 2,
    title: "AL Shamkha",
    description:
      "A short description about this project, its location and what makes it special.",
    video: "/img/projects/FUJAIRA.mp4",
    destination: "Abu Dhabi",
  },
  {
    id: 3,
    title: "Fujaira",
    description:
      "A short description about this project, its location and what makes it special.",
    video: "/img/projects/Reeman Living.mp4",
    destination: "Fujairah",
  },
  {
    id: 4,
    title: "Yas Golf Collection",
    description:
      "A short description about this project, its location and what makes it special.",
    video: "/img/projects/Yas Golf Collection.mp4",
    destination: "Yas Island",
  },
  {
    id: 5,
    title: "Fay Al Reeman 2",
    description:
      "A short description about this project, its location and what makes it special.",
    video: "/img/projects/AL SHAMKHA.mp4",
    destination: "Al Shamkha",
  },
  {
    id: 6,
    title: "Fay Al Reeman",
    description:
      "A short description about this project, its location and what makes it special.",
    video: "/img/projects/AL SHAMKHA.mp4",
    destination: "Al Shamkha",
  },
  {
    id: 7,
    title: "Reeman Living 2",
    description:
      "A short description about this project, its location and what makes it special.",
    video: "/img/projects/AL SHAMKHA.mp4",
    destination: "Al Shamkha",
  },
  {
    id: 8,
    title: "Reeman Living",
    description:
      "A short description about this project, its location and what makes it special.",
    video: "/img/projects/AL SHAMKHA.mp4",
    destination: "Al Shamkha",
  },
];

const ALL = "All";

const ProjectCard = ({
  project,
  index,
}: {
  project: Project;
  index: number;
}) => {
  return (
    <article className="group relative aspect-3/4 overflow-hidden rounded-4xl bg-[#1b2a3d] ring-1 ring-black/5 shadow-[0_10px_30px_rgba(15,23,42,0.10)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_30px_60px_rgba(15,23,42,0.28)]">
      {/* Video background: plays continuously */}
      <video
        src={project.video}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-900 ease-out group-hover:scale-110"
      />

      {/* Overlays */}
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.9)_0%,rgba(0,0,0,0.35)_45%,rgba(0,0,0,0.05)_100%)] transition-opacity duration-500" />
      <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/20" />

      {/* Top row */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-white backdrop-blur-md">
          <FiMapPin className="text-[13px]" />
          {project.destination}
        </span>

        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/15 text-[12px] font-bold text-white backdrop-blur-md transition-all duration-500 group-hover:rotate-45 group-hover:bg-white group-hover:text-[#1b1d1f]">
          <FiArrowUpRight className="hidden text-lg group-hover:block" />
          <span className="group-hover:hidden">
            {String(index + 1).padStart(2, "0")}
          </span>
        </span>
      </div>

      {/* Bottom content */}
      <div className="absolute inset-x-0 bottom-0 p-6 text-white">
        <h3
          className={`${fraunces.className} text-[28px] font-semibold leading-tight tracking-tight transition-transform duration-500 group-hover:-translate-y-1`}
        >
          {project.title}
        </h3>

        {/* Reveal on hover (always visible on touch devices) */}
        <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-500 ease-out group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-within:grid-rows-[1fr] group-focus-within:opacity-100 [@media(hover:none)]:grid-rows-[1fr] [@media(hover:none)]:opacity-100">
          <div className="overflow-hidden">
            <p className="mt-2 line-clamp-2 text-[14px] leading-[1.6] text-white/75">
              {project.description}
            </p>

            <Link
              href={`/projects/${slug(project.title)}/${project.id}`}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-white pl-6 pr-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-[#1b1d1f] transition-colors duration-300 hover:bg-[#8c6d3f] hover:text-white"
            >
              Explore Project
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1b1d1f] text-white">
                <FiArrowUpRight className="text-base" />
              </span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

const Projects = () => {
  const [active, setActive] = useState(ALL);

  const destinations = useMemo(
    () => [ALL, ...Array.from(new Set(projects.map((p) => p.destination)))],
    [],
  );

  const visibleProjects =
    active === ALL
      ? projects
      : projects.filter((project) => project.destination === active);

  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="bg-white px-6 pb-16 pt-10 sm:px-10 lg:px-16">
        <TopFilter items={destinations} active={active} onChange={setActive} />

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project, i) => (
            <li key={project.id}>
              <ProjectCard project={project} index={i} />
            </li>
          ))}
        </ul>

        {visibleProjects.length === 0 && (
          <p className="mt-10 text-center text-[15px] text-[#5f626a]">
            No projects found for this destination.
          </p>
        )}
      </div>
    </section>
  );
};

export default Projects;
