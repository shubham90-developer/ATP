"use client";

import React, { useState } from "react";
import { Fraunces, Manrope } from "next/font/google";
import type { IconType } from "react-icons";
import { FaWhatsapp } from "react-icons/fa";
import { FiClock, FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import ThemeBtn from "@/app/components/ThemeBtn";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

// Replace with your own details. Links use digits with country code, no spaces.
const directLines: {
  icon: IconType;
  label: string;
  value: string;
  href?: string;
}[] = [
  {
    icon: FiMail,
    label: "Email",
    value: "info@atpuae.com",
    href: "mailto:your@email.com",
  },
  {
    icon: FiPhone,
    label: "Phone",
    value: "+971 54 139 2060",
    href: "tel:+971XXXXXXXXX",
  },
  {
    icon: FaWhatsapp,
    label: "WhatsApp",
    value: "+971 54 139 2060",
    href: "https://wa.me/971XXXXXXXXX",
  },
  {
    icon: FiMapPin,
    label: "Office",
    value:
      "F8CW+4M8 - Khalidiyah St - Al Khalidiyah - W9 - Abu Dhabi - United Arab Emirates",
    href: "https://www.google.com/maps/search/?api=1&query=Abu+Dhabi",
  },
  {
    icon: FiClock,
    label: "Hours",
    value: "Monday - Saturday : 9:00 Am -  9:00Pm",
  },
];

const methods = ["Email", "Phone", "WhatsApp"];
const curvePositions = ["left-[14%]", "left-[58%]"];

const label = "block text-xs font-bold uppercase tracking-[0.16em] text-[#555]";
const field =
  "mt-2 w-full border-b border-gray-300 bg-transparent py-3 text-base font-normal normal-case tracking-normal outline-none focus:border-[#2f4a63]";

const ContactUs = () => {
  const [method, setMethod] = useState("Email");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    // TODO: send this to your API. Nothing is sent yet.
    console.log({ ...data, method });
  };

  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 py-6 sm:px-6 lg:px-10`}
    >
      <div className="overflow-hidden rounded-3xl bg-[#f2f3f5]">
        {/* Header */}
        <div className="bg-white px-6 pb-20 pt-12 text-center">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#2f4a63]">
            Contact Us
          </p>
          <h2
            className={`${fraunces.className} mx-auto mt-4 max-w-xl text-5xl leading-tight text-[#3f4249] sm:text-7xl`}
          >
            Speak with{" "}
            <span className="font-semibold text-[#290c69]">an advisor.</span>
          </h2>
          <p className="mt-4 text-base text-[#555] sm:text-lg">
            Get in touch with ATP for expert real estate advice and professional
            property services. Our team is always ready to assist you with your
            inquiries and requirements.
          </p>
        </div>

        {/* Gray area */}
        <div className="relative px-6 py-12 sm:px-10 lg:px-14">
          {curvePositions.map((position) => (
            <span
              key={position}
              aria-hidden="true"
              className={`absolute bottom-full hidden h-8 w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f2f3f5] sm:block ${position}`}
            />
          ))}

          <div className="grid items-start gap-10 lg:grid-cols-[1fr_400px]">
            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <label className={label}>
                  Name
                  <input
                    name="name"
                    required
                    placeholder="Your full name"
                    className={field}
                  />
                </label>
                <label className={label}>
                  Email
                  <input
                    name="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    className={field}
                  />
                </label>
              </div>

              <label className={label}>
                Phone
                <input
                  name="phone"
                  type="tel"
                  placeholder="+971 50 000 0000"
                  className={field}
                />
              </label>

              <label className={label}>
                Message
                <input
                  name="message"
                  placeholder="Tell us a little about what you're looking for."
                  className={field}
                />
              </label>

              <fieldset>
                <legend className={label}>How should we contact you?</legend>
                <div className="mt-3 flex flex-wrap gap-3">
                  {methods.map((item) => (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={method === item}
                      onClick={() => setMethod(item)}
                      className={`rounded-full border border-[#2f4a63]/40 px-5 py-2 text-sm ${
                        method === item
                          ? "bg-[#290c69] text-white"
                          : "text-[#3f4249]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </fieldset>

              <ThemeBtn
                text="Submit Message"
                type="submit"
                className="hidden! xl:inline-flex!"
              />
            </form>

            {/* Direct lines */}
            <aside className="rounded-3xl bg-white p-6 sm:p-8">
              <p className={label}>Direct Lines</p>
              <ul className="mt-4 divide-y divide-gray-100">
                {directLines.map((item) => {
                  const content = (
                    <>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f2f3f5] text-[#290c69]">
                        <item.icon aria-hidden="true" className="h-5 w-5" />
                      </span>
                      <span className="min-w-0">
                        <span className={label}>{item.label}</span>
                        <span className="mt-1 block wrap-break-word text-base text-[#290c69]">
                          {item.value}
                        </span>
                      </span>
                    </>
                  );

                  return (
                    <li key={item.label}>
                      {item.href ? (
                        <a
                          href={item.href}
                          target={
                            item.href.startsWith("http") ? "_blank" : undefined
                          }
                          rel="noopener noreferrer"
                          className="flex items-center gap-4 py-3.5 transition hover:opacity-70"
                        >
                          {content}
                        </a>
                      ) : (
                        <div className="flex items-center gap-4 py-3.5">
                          {content}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactUs;
