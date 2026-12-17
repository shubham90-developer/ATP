"use client";

import { Fraunces } from "next/font/google";
import React from "react";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });

const LAST_UPDATED = "2 December 2026";

type Section = {
  id: string;
  title: string;
  paragraphs?: string[];
  list?: string[];
};

const SECTIONS: Section[] = [
  {
    id: "information-we-collect",
    title: "Information We Collect",
    paragraphs: [
      "We collect information you give us directly when you enquire about a property, book a viewing, request a maintenance service or contact us. This may include:",
    ],
    list: [
      "Your name, phone number and email address",
      "Property preferences, budget and location requirements",
      "Details of the property or maintenance service you request",
      "Any other information you choose to share with us",
    ],
  },
  {
    id: "how-we-use-information",
    title: "How We Use Your Information",
    paragraphs: ["We use your information to:"],
    list: [
      "Respond to your enquiries and schedule viewings or service visits",
      "Provide property buying, selling, management and maintenance services",
      "Send updates about properties and services that match your needs",
      "Improve our website, services and customer experience",
      "Meet our legal and regulatory obligations",
    ],
  },
  {
    id: "sharing-information",
    title: "Sharing of Information",
    paragraphs: [
      "We do not sell your personal information. We may share it only with trusted partners such as developers, service providers and maintenance contractors, and only as needed to deliver the service you asked for. We may also disclose information where required by law or by a competent authority.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies",
    paragraphs: [
      "Our website may use cookies and similar technologies to remember your preferences and understand how visitors use the site. You can disable cookies in your browser settings, though some features may not work as intended.",
    ],
  },
  {
    id: "data-security",
    title: "Data Security",
    paragraphs: [
      "We take reasonable technical and organisational steps to protect your information from unauthorised access, loss or misuse. No method of transmission or storage is completely secure, so we cannot guarantee absolute security.",
    ],
  },
  {
    id: "data-retention",
    title: "Data Retention",
    paragraphs: [
      "We keep your information only for as long as needed to provide our services, resolve disputes and meet legal requirements. When it is no longer needed, we delete or anonymise it.",
    ],
  },
  {
    id: "your-rights",
    title: "Your Rights",
    paragraphs: ["Subject to applicable law, you may ask us to:"],
    list: [
      "Access the personal information we hold about you",
      "Correct information that is inaccurate or incomplete",
      "Delete your information or restrict how we use it",
      "Stop sending you marketing communications",
    ],
  },
  {
    id: "third-party-links",
    title: "Third-Party Links",
    paragraphs: [
      "Our website may link to third-party sites. We are not responsible for their content or privacy practices, so please read their policies before sharing your information.",
    ],
  },
  {
    id: "policy-changes",
    title: "Changes to This Policy",
    paragraphs: [
      "We may update this policy from time to time. Any changes will be posted on this page with a new “last updated” date.",
    ],
  },
  {
    id: "contact-us",
    title: "Contact Us",
    paragraphs: [
      "If you have questions about this policy or want to exercise your rights, contact AL Tharwaneya Property & General Maintenance, Abu Dhabi, UAE.",
      "Email: info@yourdomain.com  |  Phone: +971 00 000 0000",
    ],
  },
];

const PrivacyPolicy = () => {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
      <div className="relative mx-auto overflow-hidden rounded-[28px] bg-white">
        {/* ---------- Top (white) ---------- */}
        <div className="px-6 pb-14 pt-10 text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            Legal
          </p>

          <h2
            className={`${fraunces.className} relative mt-4 w-full text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
          >
            Privacy <span className="font-semibold text-[#290c69]">Policy</span>
          </h2>

          <p className="mx-auto mt-3 max-w-md text-base leading-[1.6] text-[#6b7078]">
            Last updated: {LAST_UPDATED}
          </p>
        </div>

        {/* ---------- Bottom (grey) ---------- */}
        <div className="relative bg-[#f3f4f5] px-4 pb-24 pt-16 sm:px-6 sm:pb-28 sm:pt-20">
          {/* two bumps rising into the white area */}
          <span className="pointer-events-none absolute -top-10 left-[14%] h-10 w-[29%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f3f4f5]" />
          <span className="pointer-events-none absolute -top-10 left-[60%] h-10 w-[29%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f3f4f5]" />

          <div className="relative mx-auto grid w-full max-w-7xl gap-8 lg:grid-cols-[280px_1fr] lg:gap-12">
            {/* Table of contents */}
            <aside className="self-start rounded-3xl border border-[#dcdfe3] bg-[#f8f9fb] p-5 lg:sticky lg:top-24">
              <p className="px-3 pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
                Contents
              </p>
              <nav className="flex flex-col gap-1">
                {SECTIONS.map((s, i) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="group flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-[#4a4f57] transition-all duration-300 hover:bg-white hover:text-[#290c69] hover:shadow-sm"
                  >
                    <span className="text-xs font-semibold text-[#9aa0a8] transition-colors group-hover:text-[#290c69]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {s.title}
                  </a>
                ))}
              </nav>
            </aside>

            {/* Policy content */}
            <div className="rounded-3xl border border-[#dcdfe3] bg-[#f8f9fb] p-6 sm:p-10">
              <p className="text-base leading-[1.8] text-[#6b7078]">
                AL Tharwaneya Property &amp; General Maintenance (“we”, “us”)
                respects your privacy. This policy explains what information we
                collect, how we use it and the choices you have.
              </p>

              <div className="mt-8 divide-y divide-[#e3e5e8]">
                {SECTIONS.map((s, i) => (
                  <article
                    key={s.id}
                    id={s.id}
                    className="scroll-mt-24 py-8 first:pt-0 last:pb-0"
                  >
                    <h3
                      className={`${fraunces.className} flex items-baseline gap-3 text-xl font-semibold text-[#3f4249] sm:text-2xl`}
                    >
                      <span className="text-sm font-bold text-[#290c69]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {s.title}
                    </h3>

                    {s.paragraphs?.map((p) => (
                      <p
                        key={p}
                        className="mt-3 text-[15px] leading-[1.8] text-[#6b7078]"
                      >
                        {p}
                      </p>
                    ))}

                    {s.list && (
                      <ul className="mt-3 space-y-2">
                        {s.list.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-3 text-[15px] leading-[1.7] text-[#6b7078]"
                          >
                            <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#290c69]" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PrivacyPolicy;
