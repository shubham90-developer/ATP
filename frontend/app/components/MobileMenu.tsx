"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiAward,
  FiBriefcase,
  FiCode,
  FiHelpCircle,
  FiHome,
  FiInfo,
  FiMapPin,
  FiMenu,
  FiPhone,
  FiX,
} from "react-icons/fi";
import { HiOutlineBuildingOffice2 } from "react-icons/hi2";
import { useLanguageSwitch } from "./LanguageToggle";

const mainLinks = [
  { label: { en: "Home", ar: "الرئيسية" }, href: "/", icon: FiHome },
  {
    label: { en: "Projects", ar: "المشاريع" },
    href: "/projects",
    icon: HiOutlineBuildingOffice2,
  },
  {
    label: { en: "Services", ar: "الخدمات" },
    href: "/services",
    icon: FiBriefcase,
  },
];

const allLinks = [
  ...mainLinks,
  {
    label: { en: "Location", ar: "الموقع" },
    href: "/location",
    icon: FiMapPin,
  },
  {
    label: { en: "Developers", ar: "المطورون" },
    href: "/developers",
    icon: FiCode,
  },
  { label: { en: "About Us", ar: "من نحن" }, href: "/about", icon: FiInfo },
  {
    label: { en: "Why ATP", ar: "لماذا ATP؟" },
    href: "/why-atp",
    icon: FiAward,
  },
  {
    label: { en: "FAQ's", ar: "الأسئلة الشائعة" },
    href: "/faq",
    icon: FiHelpCircle,
  },
  {
    label: { en: "Contact Us", ar: "اتصل بنا" },
    href: "/contact",
    icon: FiPhone,
  },
];

const itemClass =
  "flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition duration-300 ease-out active:scale-95";

const glass =
  "border border-white/60 bg-white/55 backdrop-blur-2xl backdrop-saturate-200 shadow-[0_8px_32px_rgba(15,23,42,0.18),inset_0_1px_1px_rgba(255,255,255,0.9)]";

const color = (active: boolean) =>
  active ? "text-[#290c69]" : "text-[#34495f]";

const MobileMenu = () => {
  const pathname = usePathname();
  const { selected, toggle } = useLanguageSwitch();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const close = () => setOpen(false);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  // Menu tab is active when open or on a page inside it
  const mainIndex = mainLinks.findIndex(({ href }) => isActive(href));
  const activeIndex = open || mainIndex === -1 ? mainLinks.length : mainIndex;
  const pillIndex = hovered ?? activeIndex;

  // Hover works with a mouse only, so it doesn't stick on touch screens
  const hoverProps = (index: number) => ({
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") setHovered(index);
    },
  });

  return (
    <div className="xl:hidden" onKeyDown={(e) => e.key === "Escape" && close()}>
      {/* Overlay (sits above the floating buttons, below the menu) */}
      <div
        aria-hidden="true"
        onClick={close}
        className={`fixed inset-0 z-60 bg-slate-900/25 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <div className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-70 mx-auto max-w-md">
        {/* All menu */}
        <ul
          inert={!open}
          className={`${glass} absolute inset-x-0 bottom-full mb-3 grid max-h-[65dvh] origin-bottom grid-cols-3 gap-2 overflow-y-auto rounded-4xl p-3 transition duration-300 ease-out ${
            open
              ? "translate-y-0 scale-100 opacity-100"
              : "pointer-events-none translate-y-4 scale-95 opacity-0"
          }`}
        >
          {allLinks.map(({ label, href, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={close}
                className={`${itemClass} ${color(isActive(href))} h-20 rounded-2xl border hover:border-white hover:bg-white/80 hover:shadow-md ${
                  isActive(href)
                    ? "border-white bg-white/80 shadow-md"
                    : "border-white/40 bg-white/30"
                }`}
              >
                <Icon className="h-5 w-5" />
                {label[selected]}
              </Link>
            </li>
          ))}

          {/* Language toggle (full width row) */}
          <li className="col-span-3">
            <button
              type="button"
              role="switch"
              aria-checked={selected === "ar"}
              aria-label="Arabic / العربية"
              onClick={toggle}
              dir="ltr"
              className="relative grid h-12 w-full cursor-pointer touch-manipulation select-none grid-cols-2 rounded-full border border-white/60 bg-white/40 p-1 text-xs font-semibold [-webkit-tap-highlight-color:transparent] focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-slate-900 shadow-md transition-transform duration-300 ease-out motion-reduce:transition-none ${
                  selected === "ar" ? "translate-x-full" : "translate-x-0"
                }`}
              />
              {(["en", "ar"] as const).map((code) => (
                <span
                  key={code}
                  className={`relative place-self-center whitespace-nowrap transition-colors duration-300 motion-reduce:transition-none ${
                    selected === code ? "text-white" : "text-[#34495f]"
                  }`}
                >
                  {code === "en" ? "EN" : "العربية"}
                </span>
              ))}
            </button>
          </li>
        </ul>

        {/* Bottom bar */}
        <nav className={`${glass} h-17 rounded-full p-1.5`}>
          {/* dir="ltr" keeps the sliding pill aligned with the tabs even in Arabic (RTL) */}
          <div
            dir="ltr"
            className="relative grid h-full grid-cols-4"
            onPointerLeave={() => setHovered(null)}
          >
            {/* Sliding glass highlight */}
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1/4 rounded-full border border-white bg-white/70 shadow-[0_4px_14px_rgba(65,105,225,0.18),inset_0_1px_2px_white] transition-transform duration-500 ease-[cubic-bezier(0.34,1.3,0.64,1)] motion-reduce:transition-none"
              style={{ transform: `translateX(${pillIndex * 100}%)` }}
            />

            {mainLinks.map(({ label, href, icon: Icon }, index) => (
              <Link
                key={href}
                href={href}
                onClick={close}
                aria-current={isActive(href) ? "page" : undefined}
                className={`${itemClass} ${color(activeIndex === index)} relative hover:text-[#290c69]`}
                {...hoverProps(index)}
              >
                <Icon className="h-5 w-5" />
                {label[selected]}
              </Link>
            ))}

            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              className={`${itemClass} ${color(activeIndex === mainLinks.length)} relative cursor-pointer hover:text-[#290c69]`}
              {...hoverProps(mainLinks.length)}
            >
              {open ? (
                <FiX className="h-5 w-5" />
              ) : (
                <FiMenu className="h-5 w-5" />
              )}
              {selected === "ar" ? "القائمة" : "Menu"}
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default MobileMenu;
