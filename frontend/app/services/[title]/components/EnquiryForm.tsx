"use client";

/* eslint-disable @next/next/no-img-element */
import React, { useState } from "react";
import { Fraunces, Manrope } from "next/font/google";
import { FiMessageSquare } from "react-icons/fi";
import { LuShieldCheck } from "react-icons/lu";
import ThemeBtn from "@/app/components/ThemeBtn";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const manrope = Manrope({ subsets: ["latin"] });

const clientImages = [
  "/img/team/CEO STANDING.webp",
  "/img/team/ARSHAD.webp",
  "/img/team/GOHAR.webp",
];

// Left and right positions of the curves
const curves = ["left-[14%]", "left-[58%]"];

// Dropdown options weren't visible in the screenshot: edit to match yours
const projectTypes = [
  "Villa",
  "Residential building",
  "Commercial",
  "Industrial",
  "Other",
];
const projectStages = [
  "Design",
  "Tender",
  "Under construction",
  "Existing building",
];

const disciplines = [
  "Electrical",
  "Plumbing and drainage",
  "Fire fighting",
  "Fire alarm",
  "ELV and low current",
  "BMS and controls",
  "Not sure",
];
const needs = [
  "Design and drawings",
  "Supply and installation",
  "Testing and commissioning",
  "Authority approvals and NOCs",
  "Maintenance after handover",
];
const drawings = [
  "Architectural and MEP",
  "Architectural only",
  "No drawings yet",
];
const contactMethods = ["Phone call", "WhatsApp", "Email"];

const inputClass =
  "mt-2 w-full rounded-[14px] border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-[#17181c] outline-none focus:border-[#290c69]";
const labelClass = "block text-sm font-bold text-[#17181c]";
const groupTitle =
  "border-t border-gray-200 pt-5 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69] md:col-span-2";
const optional = (
  <span className="font-normal text-[#6b7280]"> (optional)</span>
);

type Status = "idle" | "sending" | "success" | "error";

type ChoicesProps = {
  title: string;
  name: string;
  options: string[];
  type?: "checkbox" | "radio";
  defaultValue?: string;
};

const Choices = ({
  title,
  name,
  options,
  type = "checkbox",
  defaultValue,
}: ChoicesProps) => (
  <fieldset className="md:col-span-2">
    <legend className={labelClass}>{title}</legend>
    <div className="mt-2 flex flex-wrap gap-2">
      {options.map((option) => (
        <label
          key={option}
          className="flex cursor-pointer items-center gap-2 rounded-[10px] border border-gray-200 px-3 py-2 text-sm font-semibold has-checked:border-[#290c69] has-checked:bg-[#290c69]/5"
        >
          <input
            type={type}
            name={name}
            value={option}
            defaultChecked={defaultValue === option}
            className="accent-[#290c69]"
          />
          {option}
        </label>
      ))}
    </div>
  </fieldset>
);

const EnquiryForm = () => {
  const [status, setStatus] = useState<Status>("idle");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");

    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        body: new FormData(form), // includes files
      });
      if (!response.ok) throw new Error("Request failed");
      form.reset();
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
              MEP inquiry
            </p>

            <h2
              className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
            >
              Make outsourcing a reality as quick as
              <span className="font-semibold text-[#290c69]"> 24 hours!</span>
            </h2>
            <p className="mx-auto mt-4 max-w-110 text-[15px] leading-relaxed text-[#4a4d55]">
              Tell us about the project. A site visit or a drawing review comes
              next, then a priced scope.
            </p>
          </div>

          {/* Quote form */}
          <form
            onSubmit={handleSubmit}
            className="mx-auto mt-6 max-w-4xl rounded-3xl border border-gray-200 bg-white p-5 shadow-[0_20px_45px_rgba(15,23,42,0.1)] sm:p-7"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#314760] text-xl text-white">
                <FiMessageSquare aria-hidden="true" />
              </span>
              <div>
                <h3
                  className={`${fraunces.className} text-xl font-semibold text-[#3f4249]`}
                >
                  Get A <span className="text-[#290c69]">Quote</span>
                </h3>
                <p className="text-xs font-semibold text-[#555]">
                  Make outsourcing a reality as quick as 24 hours!
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <p className={groupTitle}>Project</p>

              <label className={labelClass}>
                Project type
                <select
                  name="projectType"
                  required
                  defaultValue=""
                  className={inputClass}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  {projectTypes.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className={labelClass}>
                Location (area and emirate)
                <input
                  type="text"
                  name="location"
                  required
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Built-up area (sq ft){optional}
                <input
                  type="number"
                  min="0"
                  name="area"
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Project stage
                <select
                  name="stage"
                  required
                  defaultValue=""
                  className={inputClass}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  {projectStages.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className={labelClass}>
                Target start date{optional}
                <input type="date" name="startDate" className={inputClass} />
              </label>

              <p className={groupTitle}>Scope</p>

              <Choices
                title="Disciplines needed"
                name="disciplines"
                options={disciplines}
              />
              <Choices
                title="What you need from us"
                name="needs"
                options={needs}
              />
              <Choices
                title="Do you have drawings?"
                name="drawings"
                options={drawings}
                type="radio"
              />

              <label className={`${labelClass} md:col-span-2`}>
                Attach drawings or photos{optional}
                <input
                  type="file"
                  name="files"
                  multiple
                  accept=".pdf,.dwg,image/*"
                  className={inputClass}
                />
              </label>
              <label className={`${labelClass} md:col-span-2`}>
                Anything else we should know{optional}
                <textarea name="message" rows={4} className={inputClass} />
              </label>

              <p className={groupTitle}>Your details</p>

              <label className={labelClass}>
                Full name
                <input
                  type="text"
                  name="name"
                  required
                  autoComplete="name"
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Company{optional}
                <input
                  type="text"
                  name="company"
                  autoComplete="organization"
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Phone or WhatsApp number
                <input
                  type="tel"
                  name="mobile"
                  required
                  autoComplete="tel"
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                Email
                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  className={inputClass}
                />
              </label>

              <Choices
                title="Best way to reach you"
                name="contactBy"
                options={contactMethods}
                type="radio"
                defaultValue="Phone call"
              />

              <ThemeBtn
                text={
                  status === "sending" ? "Sending..." : "Prepare my inquiry"
                }
                type="submit"
                disabled={status === "sending"}
                className="m-0! flex! h-11.5! w-full! items-center! justify-center! rounded-[14px]! py-0! border border-[#290c69] bg-[#290c69] text-sm font-semibold text-white md:col-span-2"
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
