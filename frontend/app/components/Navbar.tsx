"use client";

/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fraunces } from "next/font/google";
import Logo from "./Logo";
import ThemeBtn from "./ThemeBtn";

// Serif font for the featured card title
const fraunces = Fraunces({ subsets: ["latin"], weight: "500" });

type Entry = {
  id?: number;
  name: string;
  status: string;
  image: string;
  href: string;
};

type MegaMenu = {
  heading: string;
  viewAll: string;
  items: Entry[];
  featured: {
    label: string;
    title: string;
    cta: string;
    image: string;
    href: string;
  };
};

type NavItem = { label: string; href: string; menu?: MegaMenu };

const projectLink = (name: string, id: number) =>
  `/projects/${encodeURIComponent(name)}/${id}`;

const serviceLink = (name: string) => `/services/${encodeURIComponent(name)}`;

// Replace these IDs with your real project IDs
const projects = [
  { id: 1, name: "AL Shamkha", image: "/img/projects/AL Shamkha.avif" },
  { id: 2, name: "Fujaira", image: "/img/projects/Fujaira.jpg" },
  {
    id: 3,
    name: "Yas Golf Collection",
    image: "/img/projects/Yas Golf Collection.webp",
  },
  {
    id: 4,
    name: "Fay Al Reeman 2",
    image: "/img/projects/Fay Al Reeman 2.webp",
  },
  { id: 5, name: "Fay Al Reeman", image: "/img/projects/Fay Al Reeman.webp" },
  { id: 6, name: "Reeman Living 2", image: "/img/projects/5.jpg" },
  { id: 7, name: "Reeman Living", image: "/img/projects/5.jpg" },
];

const services = [
  { name: "MEP", image: "/img/services/mep.jpg" },
  { name: "HVAC", image: "/img/services/hvac.jpg" },
  { name: "Real Estate", image: "/img/services/real-estate.jpg" },
  {
    name: "Property Management",
    image: "/img/services/property management.jpg",
  },
  { name: "General Maintenance", image: "/img/services/general maintence.jpg" },
];

// Change image paths and links here
const projectsMenu: MegaMenu = {
  heading: "All Projects",
  viewAll: "View all projects",
  items: projects.map((project) => ({
    ...project,
    status: "",
    href: projectLink(project.name, project.id),
  })),
  featured: {
    label: "Abu Dhabi",
    title: "ATP Properties",
    cta: "Discover the project",
    image: "/img/projects/1.jpg",
    href: "/projects",
  },
};

const servicesMenu: MegaMenu = {
  heading: "All Services",
  viewAll: "View all services",
  items: services.map((service) => ({
    ...service,
    status: "",
    href: serviceLink(service.name),
  })),
  featured: {
    label: "Our services",
    title: "ATP Services",
    cta: "Discover our services",
    image: "/img/services/banner.jpg",
    href: "/services",
  },
};

const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Location", href: "/location" },
  { label: "Projects", href: "/projects", menu: projectsMenu },
  { label: "Developers", href: "/developers" },
  { label: "Services", href: "/services", menu: servicesMenu },
  { label: "Why ATP", href: "/why-atp" },
  { label: "FAQ's", href: "/faq" },
];

const Chevron = ({ open }: { open: boolean }) => (
  <svg
    className={`h-2 w-2 text-[#c5ad7d] transition-transform ${open ? "rotate-180" : ""}`}
    viewBox="0 0 12 12"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    aria-hidden="true"
  >
    <path d="M2 4l4 4 4-4" />
  </svg>
);

const Featured = ({
  data,
  onClick,
}: {
  data: MegaMenu["featured"];
  onClick: () => void;
}) => (
  <Link
    href={data.href}
    onClick={onClick}
    className="group relative block h-98 overflow-hidden rounded-4xl bg-[#34495f]"
  >
    <img
      src={data.image}
      alt={data.title}
      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
    />
    <div className="absolute inset-0 bg-linear-to-t from-[#111827]/90 via-[#111827]/30 to-transparent" />
    <div className="absolute inset-x-0 bottom-0 p-5 text-white">
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/75">
        {data.label}
      </p>
      <p className={`${fraunces.className} mt-1 text-[22px] leading-tight`}>
        {data.title}
      </p>
      <p className="mt-4 text-xs font-bold uppercase tracking-[0.15em]">
        {data.cta} →
      </p>
    </div>
  </Link>
);

const tabClass =
  "flex h-full items-center gap-1.5 whitespace-nowrap px-[17px] text-[13px] tracking-[0.08em] transition hover:text-[#290c69]";

const activeClass = "font-bold text-[#290c69]";
const inactiveClass = "font-medium text-[#1f2937]";

const Navbar = () => {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const closeMenu = () => setActiveMenu(null);
  const pathname = decodeURIComponent(usePathname());

  const isActive = (href: string) => {
    const path = decodeURIComponent(href);
    return path === "/"
      ? pathname === "/"
      : pathname === path || pathname.startsWith(`${path}/`);
  };

  // Close the mega menu on outside click
  useEffect(() => {
    const handleOutside = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setActiveMenu(null);
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, []);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 w-full py-3 xl:py-5"
      onKeyDown={(e) => e.key === "Escape" && closeMenu()}
    >
      <nav className="relative mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
        <div className="flex h-16 items-center rounded-full bg-white shadow-[0_4px_24px_rgba(15,23,42,0.07)] xl:h-21 xl:justify-between xl:pr-4">
          {/* Slanted logo background: centered on mobile, left on desktop */}
          <div
            onClick={closeMenu}
            className="mx-auto flex h-full w-62.5 shrink-0 items-center justify-center bg-[#290c69] px-8 [clip-path:polygon(28px_0,100%_0,calc(100%-28px)_100%,0_100%)] xl:mx-0 xl:ml-10 xl:w-auto xl:px-10 [&_img]:h-13! [&_img]:w-auto! [&_img]:max-w-full! [&_img]:object-contain xl:[&_img]:h-17!"
          >
            <Logo />
          </div>

          {/* Desktop menu */}
          <ul className="hidden h-full items-center xl:flex">
            {navItems.map(({ label, href, menu }, index) => {
              const open = activeMenu === label;

              return (
                <li key={label} className="flex h-full items-center">
                  {index > 0 && <span className="h-6 w-px bg-[#e5e7eb]" />}

                  {menu ? (
                    <button
                      type="button"
                      className={`${tabClass} cursor-pointer ${
                        open || isActive(href) ? activeClass : inactiveClass
                      }`}
                      aria-expanded={open}
                      onClick={() => setActiveMenu(open ? null : label)}
                    >
                      {label}
                      <Chevron open={open} />
                    </button>
                  ) : (
                    <Link
                      href={href}
                      onClick={closeMenu}
                      aria-current={isActive(href) ? "page" : undefined}
                      className={`${tabClass} ${
                        isActive(href) ? activeClass : inactiveClass
                      }`}
                    >
                      {label}
                    </Link>
                  )}

                  {menu && open && (
                    <div className="absolute left-1/2 top-full w-212.5 max-w-full -translate-x-1/2 pt-2">
                      <div className="grid max-h-[calc(100dvh-125px)] grid-cols-[308px_1fr] gap-8 overflow-y-auto rounded-[40px] bg-white p-10 shadow-[0_20px_50px_rgba(15,23,42,0.18)]">
                        <div className="flex h-98 flex-col">
                          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#4b5563]">
                            {menu.heading}
                          </p>

                          <ul className="mt-6 min-h-0 flex-1 overflow-y-auto">
                            {menu.items.map((entry) => (
                              <li
                                key={entry.name}
                                className="border-b border-[#e9ebee]"
                              >
                                <Link
                                  href={entry.href}
                                  onClick={closeMenu}
                                  aria-current={
                                    isActive(entry.href) ? "page" : undefined
                                  }
                                  className="group flex min-h-15.75 items-center gap-3.5 py-2.5"
                                >
                                  <img
                                    src={entry.image}
                                    alt=""
                                    className="h-10.5 w-14 shrink-0 rounded-xl bg-gray-100 object-cover"
                                  />
                                  <span>
                                    <span
                                      className={`block text-[13px] leading-3.5 tracking-[0.09em] group-hover:text-[#290c69] ${
                                        isActive(entry.href)
                                          ? activeClass
                                          : inactiveClass
                                      }`}
                                    >
                                      {entry.name}
                                    </span>
                                    <span className="mt-1 block text-[11px] leading-tight text-[#6b7280]">
                                      {entry.status}
                                    </span>
                                  </span>
                                </Link>
                              </li>
                            ))}
                          </ul>

                          <Link
                            href={href}
                            onClick={closeMenu}
                            className="pt-3 text-xs font-bold uppercase tracking-[0.15em] text-[#34495f] hover:text-[#290c69]"
                          >
                            {menu.viewAll} →
                          </Link>
                        </div>

                        <Featured data={menu.featured} onClick={closeMenu} />
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <ThemeBtn
            text="Get A Quote"
            href="/contact"
            className="hidden! xl:inline-flex!"
          />
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
