"use client";

import { useProjectsContent } from "@/app/projects/lib/useProjectsContent";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { projectHref } from "@/app/projects/lib/useProjectsContent";
import type { IProject } from "@/store/projectsApi";
/* eslint-disable @next/next/no-img-element */
import { Fraunces, Manrope } from "next/font/google";
import { FiArrowUpRight, FiMapPin } from "react-icons/fi";
import TopFilter from "./TopFilter";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const ALL = "__all__";

const ProjectCard = ({
  project,
  index,
}: {
  project: IProject;
  index: number;
}) => {
  const { section, t, img } = useProjectsContent();
  return (
    <article className="group relative aspect-3/4 overflow-hidden rounded-4xl bg-[#1b2a3d] ring-1 ring-black/5 shadow-[0_10px_30px_rgba(15,23,42,0.10)] transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_30px_60px_rgba(15,23,42,0.28)]">
      {/* Video background: plays continuously */}
      {img(project.video) ? (
        <video
          src={img(project.video)}
          poster={img(project.image) || undefined}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-900 ease-out group-hover:scale-110"
        />
      ) : (
        <img
          src={img(project.image) || undefined}
          alt={t(project.title)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {/* Overlays */}
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.9)_0%,rgba(0,0,0,0.35)_45%,rgba(0,0,0,0.05)_100%)] transition-opacity duration-500" />
      <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/20" />

      {/* Top row */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-white backdrop-blur-md">
          <FiMapPin className="text-[13px]" />
          {t(project.destination)}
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
          {t(project.title)}
        </h3>

        {/* Reveal on hover (always visible on touch devices) */}
        <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-500 ease-out group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-within:grid-rows-[1fr] group-focus-within:opacity-100 [@media(hover:none)]:grid-rows-[1fr] [@media(hover:none)]:opacity-100">
          <div className="overflow-hidden">
            <p className="mt-2 line-clamp-2 text-[14px] leading-[1.6] text-white/75">
              {t(project.description)}
            </p>

            <Link
              href={projectHref(project)}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-white pl-6 pr-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-[#1b1d1f] transition-colors duration-300 hover:bg-[#8c6d3f] hover:text-white"
            >
              {t(section.listing.exploreLabel)}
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
  const { section, projects, t } = useProjectsContent();
  const [active, setActive] = useState(ALL);

  const destinations = useMemo(() => {
    const items = new Map(
      projects.map((p) => [p.destination.en, p.destination]),
    );
    return [
      { key: ALL, label: t(section.listing.allLabel) },
      ...Array.from(items, ([key, value]) => ({ key, label: t(value) })),
    ];
  }, [projects, section.listing.allLabel, t]);
  const selected = destinations.some((d) => d.key === active) ? active : ALL;
  const visibleProjects =
    selected === ALL
      ? projects
      : projects.filter((p) => p.destination.en === selected);

  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="bg-white px-6 pb-16 pt-10 sm:px-10 lg:px-16">
        <TopFilter
          items={destinations}
          label={t(section.listing.filterLabel)}
          active={selected}
          onChange={setActive}
        />

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibleProjects.map((project, i) => (
            <li key={project.id}>
              <ProjectCard project={project} index={i} />
            </li>
          ))}
        </ul>

        {visibleProjects.length === 0 && (
          <p className="mt-10 text-center text-[15px] text-[#5f626a]">
            {t(section.listing.emptyMessage)}
          </p>
        )}
      </div>
    </section>
  );
};

export default Projects;
