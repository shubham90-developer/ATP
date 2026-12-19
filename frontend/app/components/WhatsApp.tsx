"use client";

import { useEffect, useState, type ReactNode } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { FiArrowUp, FiPhone } from "react-icons/fi";
import ChatBot from "./ChatBot";
import { useLanguage } from "./LanguageToggle";
import {
  contactQueryOptions,
  phoneHref,
  whatsappHref,
  useGetContactContentQuery,
} from "@/store/enquiriesApi";

/* ---------- Single floating button ---------- */

const Fab = ({
  href,
  label,
  external,
  className,
  children,
}: {
  href: string;
  label: string;
  external?: boolean;
  className: string;
  children: ReactNode;
}) => (
  <a
    href={href}
    aria-label={label}
    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    className="group relative flex items-center justify-end outline-none"
  >
    {/* Message bubble (left of the button) */}
    <span className="pointer-events-none absolute right-full mr-4 -translate-x-2 whitespace-nowrap rounded-lg bg-[#101b2d] px-4 py-2 text-xs font-semibold tracking-wide text-white opacity-0 shadow-xl transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100">
      {label}
    </span>

    <span className="relative grid place-items-center">
      <span
        className={`relative grid place-items-center overflow-hidden rounded-full text-white transition-all duration-300 group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-[#1a2d5e] group-focus-visible:ring-offset-2 ${className}`}
      >
        {children}
      </span>
    </span>
  </a>
);

/* ---------- Floating stack ---------- */

const WhatsApp = () => {
  const [showTop, setShowTop] = useState(false);
  const language = useLanguage();
  const { data } = useGetContactContentQuery(undefined, contactQueryOptions);
  const ui = (en: string, ar: string) => (language === "ar" ? ar : en);
  const wa = whatsappHref(data?.directLines.whatsapp);
  const tel = phoneHref(data?.directLines.phone);
  const message = ui(
    "Hello, I would like to know more about your services.",
    "مرحباً، أود معرفة المزيد عن خدماتكم.",
  );

  // Scroll to top button: visible after 300px of scrolling
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    // z-50: below the mobile menu overlay (z-60) and menu (z-70)
    <div className="fixed bottom-26 right-5 z-50 flex flex-col items-end gap-5 sm:bottom-8 sm:right-8">
      {/* Scroll to top (sits above the stack, so nothing shifts) */}
      <button
        type="button"
        aria-label={ui("Scroll to top", "العودة للأعلى")}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        tabIndex={showTop ? 0 : -1}
        className={`absolute bottom-full right-0 mb-5 grid h-12 w-12 cursor-pointer place-items-center rounded-full bg-white shadow-[0_8px_30px_rgba(0,0,0,0.18)] outline-none transition-all duration-300 hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#1a2d5e] focus-visible:ring-offset-2 sm:h-14 sm:w-14 ${
          showTop
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <FiArrowUp className="text-xl text-black sm:text-2xl" />
      </button>

      {/* WhatsApp */}
      {wa && (
        <Fab
          href={`${wa}?text=${encodeURIComponent(message)}`}
          label={ui("Chat on WhatsApp", "تواصل عبر واتساب")}
          external
          className="h-14 w-14 bg-[#25D366] shadow-[0_8px_30px_rgba(37,211,102,0.4)] group-hover:bg-[#20bd5a] sm:h-16 sm:w-16"
        >
          <FaWhatsapp className="text-3xl sm:text-4xl" />
        </Fab>
      )}

      {/* Call */}
      {tel && (
        <Fab
          href={tel}
          label={ui("Call us", "اتصل بنا")}
          className="h-14 w-14 bg-[#334a6b] shadow-[0_8px_30px_rgba(26,45,94,0.35)] group-hover:bg-[#1a2d5e] sm:h-16 sm:w-16"
        >
          <FiPhone className="text-2xl sm:text-3xl" />
        </Fab>
      )}

      {/* Chatbot (radar image + chatbox) */}
      <ChatBot />
    </div>
  );
};

export default WhatsApp;
