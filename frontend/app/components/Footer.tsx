"use client";

/* eslint-disable @next/next/no-img-element */
import React from "react";
import Link from "next/link";
import { Manrope } from "next/font/google";
import { FaFacebookF, FaInstagram, FaThreads, FaTiktok } from "react-icons/fa6";
import { FiMail, FiPhone } from "react-icons/fi";
import Logo from "./Logo";

const manrope = Manrope({ subsets: ["latin"] });

// Add your company details. Empty values are hidden.
const EMAIL = "info@atpuae.com";
const PHONE = "+971 54 139 2060";

const columns = [
  {
    title: "Company",
    links: [
      { label: "Home", href: "/" },
      { label: "Careers", href: "/careers" },
      { label: "Locations", href: "/locations" },
      { label: "Contact", href: "/contact" },
      { label: "Insights", href: "/blog" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Why ATP", href: "/why-atp" },
      { label: "Our Team", href: "/our-team" },
      { label: "FAQ's", href: "/faq" },
    ],
  },
  {
    title: "Services",
    links: [
      { label: "Projects", href: "/projects" },
      { label: "Developers", href: "/developers" },
      { label: "Services", href: "/services" },
    ],
  },

  {
    title: "Al Tharwaneya",
    links: [
      {
        label:
          "F8CW+4M8 - Khalidiyah St - Al Khalidiyah - W9 - Abu Dhabi - United Arab Emirates",
        href: "/about",
      },
    ],
  },
];

// Paste your profile links. Replace each "#"
const socials = [
  { label: "Facebook", icon: FaFacebookF, href: "#" },
  { label: "Instagram", icon: FaInstagram, href: "#" },
  { label: "TikTok", icon: FaTiktok, href: "#" },
  { label: "Threads", icon: FaThreads, href: "#" },
];

// Property portals use official logo image files
const portals = [
  { label: "Bayut", logo: "/img/icons/s2.png", href: "#" },
  { label: "dubizzle", logo: "/img/icons/s1.png", href: "#" },
];

const socialLink =
  "flex h-8 items-center justify-center transition-opacity hover:opacity-70";

const legalLinks = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms" },
];

const Footer = () => {
  return (
    <footer
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10 pb-0 lg:pb-0`}
    >
      <div className="bg-linear-to-b from-[#290c69] to-[#10052e] px-6 pb-14 pt-14 text-white sm:px-10 lg:px-13 lg:pb-15 lg:pt-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
          {/* Logo, newsletter and social links */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1 lg:pr-4">
            <Logo />
            <p className="mt-5 max-w-65 text-sm leading-relaxed text-white/70">
              AL THARWANEYA offers expert services in General Maintenance and
              Real Estate.
            </p>

            {/* Social media bar */}
            <ul className="mt-5 grid w-full max-w-95 grid-cols-[repeat(4,minmax(0,1fr))_repeat(2,minmax(0,1.9fr))] items-center divide-x divide-gray-200 rounded-2xl bg-white px-1 py-2.5 shadow-[0_8px_20px_rgba(0,0,0,0.15)]">
              {socials.map(({ label, icon: Icon, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target={href === "#" ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    aria-label={label}
                    className={`${socialLink} w-full text-[17px] text-[#290c69]`}
                  >
                    <Icon aria-hidden="true" />
                  </a>
                </li>
              ))}

              {portals.map(({ label, logo, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target={href === "#" ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    className={`${socialLink} w-full px-1.5`}
                  >
                    <img
                      src={logo}
                      alt={label}
                      className="max-h-5 w-full object-contain"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Link columns */}
          {columns.map((column) => (
            <nav key={column.links[0].label} aria-label={column.title}>
              <h3 className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/80">
                {column.title}
              </h3>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-[13px] text-white/75 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-white/70">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/60">
              © 2026 Al Tharwaneya. All rights reserved.
            </p>

            {EMAIL && (
              <Link
                href={`mailto:${EMAIL}`}
                className="flex items-center gap-2 transition-colors hover:text-white"
              >
                <FiMail aria-hidden="true" className="shrink-0 text-sm" />
                {EMAIL}
              </Link>
            )}

            {PHONE && (
              <Link
                href={`tel:${PHONE.replace(/\s/g, "")}`}
                className="flex items-center gap-2 transition-colors hover:text-white"
              >
                <FiPhone aria-hidden="true" className="shrink-0 text-sm" />
                {PHONE}
              </Link>
            )}
          </div>

          <ul className="flex flex-wrap gap-5 text-[11px] font-semibold tracking-[0.08em] text-white/60">
            {legalLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className="transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
