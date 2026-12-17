"use client";

import React from "react";
import Link from "next/link";
import { Manrope } from "next/font/google";

const manrope = Manrope({ subsets: ["latin"] });

const job = {
  department: "Marketing",
  title: "S. Media/Content Specialist",
  location: "Abu Dhabi",
  type: "Full Time",
  summary: "Social Media/Content Specialist",
};

const responsibilities = [
  [
    "Content Planning",
    "Own and maintain the content calendar across all companies, aligned to campaigns, launches and key dates.",
  ],
  [
    "Copywriting",
    "Write captions and short-form copy for Instagram, LinkedIn, Facebook and TikTok, adapting tone per brand.",
  ],
  [
    "Scheduling",
    "Schedule and publish approved content via Hootsuite or Buffer, keeping queues clean and consistent.",
  ],
  [
    "Community Management",
    "Monitor channels daily, respond to comments and DMs, and escalate anything needing sales or management input.",
  ],
  [
    "Optimisation",
    "Optimise profiles, hashtags and posting strategies using platform data.",
  ],
  [
    "Reporting",
    "Deliver weekly and monthly performance reports with clear recommendations.",
  ],
  [
    "Approvals",
    "Coordinate content sign-off before scheduling and follow briefing processes.",
  ],
];

const requirements = [
  "3-5 years of social media experience, ideally in real estate or a related sector",
  "Hands-on with social media management tools",
  "Strong copywriter, consistent across multiple brands and platforms",
  "Data-literate: reads analytics and turns them into actions",
  "UAE market familiarity is a strong advantage",
  "English proficient",
];

const curvePositions = ["left-[14%]", "left-[58%]"];

const label = "block text-xs font-bold uppercase tracking-[0.14em] text-[#555]";
const field =
  "mt-2 w-full border-b border-gray-300 bg-transparent py-3 text-base font-normal normal-case tracking-normal outline-none focus:border-[#290c69]";
const heading = "text-2xl font-bold text-[#1d1d1f] sm:text-3xl";

const CareerDetails = () => {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    // TODO: send this to your API. Nothing is sent yet.
    console.log({ ...data, role: job.title });
  };

  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 py-6 sm:px-6 lg:px-10`}
    >
      <div className="rounded-3xl bg-[#f2f3f5]">
        {/* Header */}
        <div className="rounded-t-3xl bg-white px-6 pb-20 pt-24 sm:px-10">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap gap-2 text-sm text-[#6b7078]"
          >
            <Link href="/">Home</Link>
            <span aria-hidden="true">›</span>
            <Link href="/career">Careers</Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page">{job.title}</span>
          </nav>
          <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-[#290c69]">
            • {job.department}
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight text-[#1d1d1f] sm:text-5xl">
            {job.title}
          </h1>
          <p className="mt-3 text-base text-[#555]">
            {job.location} · {job.type}
          </p>
          <p className="mt-5 text-lg text-[#555]">{job.summary}</p>
        </div>

        {/* Gray area */}
        <div className="relative px-6 py-14 sm:px-10">
          {curvePositions.map((position) => (
            <span
              key={position}
              aria-hidden="true"
              className={`absolute bottom-full hidden h-9 w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f2f3f5] sm:block ${position}`}
            />
          ))}

          <div className="grid items-start gap-10 lg:grid-cols-[1fr_440px] lg:gap-16">
            {/* Left */}
            <div>
              <h2 className={heading}>Responsibilities</h2>
              <ul className="mt-5 list-disc space-y-4 ps-5 text-base leading-7 text-[#555]">
                {responsibilities.map(([title, text]) => (
                  <li key={title}>
                    <strong className="text-[#1d1d1f]">{title}:</strong> {text}
                  </li>
                ))}
              </ul>

              <h2 className={`${heading} mt-10`}>Requirements</h2>
              <ul className="mt-5 list-disc space-y-3 ps-5 text-base leading-7 text-[#555]">
                {requirements.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            {/* Apply form */}
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-3xl border border-gray-200 bg-white p-6 shadow-lg sm:p-8 lg:sticky lg:top-24"
            >
              <div>
                <h2 className="text-2xl font-bold text-[#1d1d1f]">
                  Apply for this role
                </h2>
                <p className="mt-2 text-base text-[#555]">
                  Share your details and we&apos;ll be in touch.
                </p>
              </div>
              <label className={label}>
                Full name
                <input
                  name="name"
                  required
                  autoComplete="name"
                  placeholder="Your full name"
                  className={field}
                />
              </label>
              <label className={label}>
                Email address
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={field}
                />
              </label>
              <label className={label}>
                Phone number
                <input
                  type="tel"
                  name="phone"
                  required
                  autoComplete="tel"
                  placeholder="+971 50 000 0000"
                  className={field}
                />
              </label>
              <label className={label}>
                LinkedIn profile (optional)
                <input
                  type="url"
                  name="linkedin"
                  placeholder="https://linkedin.com/in/your-profile"
                  className={field}
                />
              </label>
              <label className={label}>
                Cover note (optional)
                <textarea
                  name="note"
                  rows={4}
                  placeholder="Tell us what excites you about this role."
                  className={field}
                />
              </label>
              <button
                type="submit"
                className="w-full rounded-full bg-[#290c69] px-8 py-4 text-sm font-bold uppercase tracking-wide text-white hover:opacity-90"
              >
                Submit application
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CareerDetails;
