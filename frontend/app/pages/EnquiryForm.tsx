"use client";

/* eslint-disable @next/next/no-img-element */
import React, { useState } from "react";
import { Fraunces, Manrope } from "next/font/google";
import { FiChevronDown, FiMail, FiMessageSquare, FiUser } from "react-icons/fi";
import { LuBuilding2, LuShieldCheck } from "react-icons/lu";
import ThemeBtn from "../components/ThemeBtn";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const manrope = Manrope({ subsets: ["latin"] });

const tabs = ["Residences", "Projects", "All"];
const locations = ["Abu Dhabi", "Dubai", "Sharjah", "Ajman", "Al Ain", "Other"];
const clientImages = [
  "/img/team/CEO STANDING.webp",
  "/img/team/ARSHAD.webp",
  "/img/team/GOHAR.webp",
];

// Left and right positions of the curves
const curves = ["left-[14%]", "left-[58%]"];

const fieldBox =
  "flex h-[46px] items-center gap-3 rounded-[14px] border border-gray-200 bg-white px-4 transition focus-within:border-[#bfad80]";
const fieldInput =
  "h-full w-full min-w-0 bg-transparent text-sm font-semibold text-[#17181c] outline-none placeholder:text-[#6b7280]";
const fieldIcon = "shrink-0 text-lg text-[#290c69]";

type Status = "idle" | "sending" | "success" | "error";

type LocationSelectProps = {
  value: string;
  onChange: (value: string) => void;
};

const LocationSelect = ({ value, onChange }: LocationSelectProps) => {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);

  const openList = () => {
    setHighlighted(Math.max(locations.indexOf(value), 0));
    setOpen(true);
  };

  const selectItem = (item: string) => {
    onChange(item);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return setOpen(false);
    if (e.key === "Tab") return;

    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return openList();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setHighlighted((i) => (i + step + locations.length) % locations.length);
    }

    if (open && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      selectItem(locations[highlighted]);
    }
  };

  return (
    <div className="relative" onBlur={() => setOpen(false)}>
      <button
        type="button"
        role="combobox"
        aria-label="Select a location"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls="location-list"
        aria-activedescendant={open ? `location-${highlighted}` : undefined}
        onClick={(e) => {
          e.currentTarget.focus(); // Safari does not focus buttons on click
          if (open) setOpen(false);
          else openList();
        }}
        onKeyDown={handleKeyDown}
        className={`${fieldBox} w-full cursor-pointer text-left outline-none focus-visible:border-[#290c69] ${
          open ? "border-[#290c69]!" : ""
        }`}
      >
        <LuBuilding2 aria-hidden="true" className={fieldIcon} />
        <span
          className={`flex-1 truncate text-sm font-semibold ${
            value ? "text-[#17181c]" : "text-[#6b7280]"
          }`}
        >
          {value || "Select a Location"}
        </span>
        <FiChevronDown
          aria-hidden="true"
          className={`shrink-0 text-lg text-[#290c69] transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Keeps the "required" form check working */}
      <input
        name="location"
        value={value}
        onChange={() => {}}
        required
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 h-px w-px opacity-0"
      />

      {open && (
        <ul
          id="location-list"
          role="listbox"
          aria-label="Locations"
          className="absolute inset-x-0 top-full z-20 mt-2 max-h-60 overflow-y-auto rounded-[14px] border border-gray-200 bg-white p-1.5 shadow-[0_16px_35px_rgba(15,23,42,0.14)]"
        >
          {locations.map((item, index) => (
            <li
              key={item}
              id={`location-${index}`}
              role="option"
              aria-selected={value === item}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setHighlighted(index)}
              onClick={() => selectItem(item)}
              className={`cursor-pointer rounded-[10px] px-3 py-2 text-sm font-semibold ${
                value === item
                  ? "bg-[#290c69] text-white"
                  : highlighted === index
                    ? "bg-[#f3f4f6] text-[#290c69]"
                    : "text-[#17181c]"
              }`}
            >
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const EnquiryForm = () => {
  const [activeTab] = useState(tabs[0]);
  const [location, setLocation] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("sending");

    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, interest: activeTab }),
      });
      if (!response.ok) throw new Error("Request failed");
      form.reset();
      setLocation("");
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="overflow-hidden bg-white">
        {/* Top curves */}
        <div aria-hidden="true" className="relative h-17">
          {curves.map((position) => (
            <span
              key={position}
              className={`absolute bottom-0 h-13.5 w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f3f4f6] ${position}`}
            />
          ))}
        </div>

        {/* Gray area */}
        <div className="relative isolate bg-[#f3f4f6] px-4 py-16 sm:px-8 lg:py-20">
          {/* Logo watermark */}
          <img
            src="/img/logo.webp"
            alt=""
            className="pointer-events-none absolute bottom-6 left-6 -z-10 h-45 w-31.25 object-contain lg:h-71.25 lg:w-49.5"
          />

          {/* Heading */}
          <div className="text-center">
            <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#290c69]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
              Get A Quote
            </p>

            <h2
              className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] `}
            >
              Make outsourcing a reality as quick as
              <span className="font-semibold text-[#290c69]"> 24 hours!</span>
            </h2>
            <p className="mx-auto mt-4 max-w-110 text-[15px] leading-relaxed text-[#4a4d55]">
              Get reliable outsourcing solutions tailored to your business
              needs, with fast and seamless service delivery within 24 hours.
            </p>
          </div>

          {/* Quote form */}
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-6 max-w-304 rounded-3xl border border-gray-200 bg-white p-5 shadow-[0_20px_45px_rgba(15,23,42,0.1)] sm:p-7"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#314760] text-xl text-white">
                <FiMessageSquare aria-hidden="true" />
              </span>
              <div>
                <h2
                  className={`${fraunces.className} mt-4 text-xl font-semibold text-[#3f4249] sm:text-[20px] `}
                >
                  Get A{" "}
                  <span className="font-semibold text-[#290c69]">Quote</span>
                </h2>
                <p className="text-xs font-semibold text-[#555]">
                  Make outsourcing a reality as quick as 24 hours!
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <label className={fieldBox}>
                <FiUser aria-hidden="true" className={fieldIcon} />
                <input
                  type="text"
                  name="name"
                  required
                  autoComplete="name"
                  placeholder="Your Name"
                  aria-label="Your name"
                  className={fieldInput}
                />
              </label>

              <label className={fieldBox}>
                <FiMail aria-hidden="true" className={fieldIcon} />
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder="Email Address"
                  aria-label="Email address"
                  className={fieldInput}
                />
              </label>

              <div className="flex gap-2">
                <span className="flex h-11.5 w-14.75 shrink-0 items-center justify-center rounded-[14px] border border-gray-200 bg-[#f3f4f6] text-sm font-bold text-[#290c69]">
                  +971
                </span>
                <label className={`${fieldBox} min-w-0 flex-1`}>
                  <input
                    type="tel"
                    name="mobile"
                    required
                    inputMode="tel"
                    autoComplete="tel-national"
                    pattern="[0-9 ]{7,12}"
                    title="Enter your number without +971"
                    placeholder="Mobile"
                    aria-label="Mobile number without +971"
                    className={fieldInput}
                  />
                </label>
              </div>

              <LocationSelect value={location} onChange={setLocation} />

              <label className={`${fieldBox} md:col-span-2 lg:col-span-3`}>
                <input
                  type="text"
                  name="message"
                  required
                  placeholder="How can we help you?"
                  aria-label="How can we help you?"
                  className={fieldInput}
                />
              </label>

              <ThemeBtn
                text={status === "sending" ? "Sending..." : "Send Message"}
                type="submit"
                disabled={status === "sending"}
                className="m-0! flex! h-11.5! w-full! items-center! justify-center! rounded-[14px]! py-0! border border-[#290c69] bg-[#290c69] text-sm font-semibold text-white md:col-span-2 lg:col-span-1"
              />
            </div>

            <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-[#555]">
              <LuShieldCheck
                aria-hidden="true"
                className="shrink-0 text-base text-[#290c69]"
              />
              No obligation. Your information is secure and confidential.
            </p>

            <p aria-live="polite" className="text-sm font-bold text-[#314760]">
              {status === "success" && "Thank you! Your message has been sent."}
              {status === "error" && "Message not sent. Please try again."}
            </p>
          </form>

          {/* Trusted by */}
          <div className="mx-auto mt-6 flex w-fit items-center gap-3 rounded-full bg-white py-2 pl-2.5 pr-5 shadow-[0_10px_30px_rgba(15,23,42,0.08)]">
            <div className="flex -space-x-2">
              {clientImages.map((src) => (
                <img
                  key={src}
                  src={src}
                  alt=""
                  className="h-7 w-7 rounded-full border-2 border-white bg-[#314760] object-cover object-top"
                />
              ))}
            </div>
            <div>
              <p className="text-xs font-bold text-[#17181c]">Trusted by</p>
              <p className="text-[10px] text-[#555]">
                +300 clients across the Abu Dhabi.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom curves */}
        <div aria-hidden="true" className="relative h-12 bg-white">
          {curves.map((position) => (
            <span
              key={position}
              className={`absolute bottom-full h-13.5 w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-white ${position}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default EnquiryForm;
