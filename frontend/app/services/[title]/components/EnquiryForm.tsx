"use client";

/* eslint-disable @next/next/no-img-element */
import React, { useRef, useState } from "react";
import { Fraunces, Manrope } from "next/font/google";
import { FiMessageSquare } from "react-icons/fi";
import { LuShieldCheck } from "react-icons/lu";
import { useServiceContent } from "../../lib/useServicesContent";
import { useSubmitEnquiryMutation } from "@/store/enquiriesApi";
import ThemeBtn from "@/app/components/ThemeBtn";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const manrope = Manrope({ subsets: ["latin"] });

// Left and right positions of the curves
const curves = ["left-[14%]", "left-[58%]"];

const inputClass =
  "mt-2 w-full rounded-[14px] border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-[#17181c] outline-none focus:border-[#290c69]";
const labelClass = "block text-sm font-bold text-[#17181c]";
const groupTitle =
  "border-t border-gray-200 pt-5 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69] md:col-span-2";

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
}: ChoicesProps) =>
  options.length ? (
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
  ) : null;

const EnquiryForm = () => {
  const { section, service, t, img, ui, language } = useServiceContent();
  const content = section.enquiryForm;
  const label = (key: string) => t(content.labels[key]);
  const clientImages = content.clientImages.map(img).filter(Boolean);
  const projectTypes = content.projectTypes.map(t);
  const projectStages = content.projectStages.map(t);
  const disciplines = service.enquiry.disciplines.map(t);
  const needs = service.enquiry.needs.map(t);
  const drawings = content.drawings.map(t);
  const contactMethods = content.contactMethods.map(t);
  const optional = (
    <span className="font-normal text-[#6b7280]"> {label("optional")}</span>
  );
  const [status, setStatus] = useState<Status>("idle");
  const [submitError, setSubmitError] = useState("");
  const [submitEnquiry, { isLoading }] = useSubmitEnquiryMutation();
  const submitting = useRef(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting.current || isLoading) return;
    const form = e.currentTarget;
    const values = new FormData(form);
    const value = (key: string) => String(values.get(key) ?? "").trim();
    const countryCode = value("countryCode");
    const mobile = value("mobile").replace(/[\s()-]/g, "");
    setSubmitError("");
    if (!/^\+\d{1,4}$/.test(countryCode) || !/^\d{7,15}$/.test(mobile)) {
      setStatus("error");
      setSubmitError(
        ui(
          "Enter a country code and a valid local phone number.",
          "أدخل رمز الدولة ورقم هاتف محلي صالح.",
        ),
      );
      return;
    }
    const fields = [
      "projectType",
      "location",
      "area",
      "stage",
      "startDate",
      "disciplines",
      "needs",
      "drawings",
      "message",
      "contactBy",
    ];
    const requirements = fields
      .map((key) => {
        const selected = values
          .getAll(key)
          .map(String)
          .filter(Boolean)
          .join(", ");
        return selected ? `${label(key) || key}: ${selected}` : "";
      })
      .filter(Boolean)
      .join("\n");
    if (!requirements || requirements.length > 5000) {
      setStatus("error");
      setSubmitError(
        ui(
          "Please provide project details (up to 5,000 characters).",
          "يرجى إدخال تفاصيل المشروع (حتى 5000 حرف).",
        ),
      );
      return;
    }
    setStatus("sending");
    submitting.current = true;
    try {
      await submitEnquiry({
        source: "service",
        name: value("name"),
        companyName: value("company"),
        email: value("email"),
        countryCode,
        mobile,
        service: service.title.en || service.slug,
        requirements,
        language,
      }).unwrap();
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    } finally {
      submitting.current = false;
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
            src={img(section.watermark) || undefined}
            alt=""
            className="pointer-events-none absolute bottom-6 left-6 -z-10 h-45 w-31.25 object-contain lg:h-71.25 lg:w-49.5"
          />

          {/* Heading */}
          <div className="text-center">
            <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#290c69]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
              {t(service.enquiry.badge) || t(content.badge)}
            </p>

            <h2
              className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px]`}
            >
              {t(content.title)}{" "}
              <span className="font-semibold text-[#290c69]">
                {t(content.highlightedTitle)}
              </span>
            </h2>
            <p className="mx-auto mt-4 max-w-110 text-[15px] leading-relaxed text-[#4a4d55]">
              {t(content.description)}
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
                  {t(content.quoteTitle)}
                </h3>
                <p className="text-xs font-semibold text-[#555]">
                  {t(content.quoteSubtitle)}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <p className={groupTitle}>{label("project")}</p>

              <label className={labelClass}>
                {label("projectType")}
                <select
                  name="projectType"
                  required={projectTypes.length > 0}
                  defaultValue=""
                  className={inputClass}
                >
                  <option value="" disabled>
                    {label("select")}
                  </option>
                  {projectTypes.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className={labelClass}>
                {label("location")}
                <input
                  type="text"
                  name="location"
                  required
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                {label("area")}
                {optional}
                <input
                  type="number"
                  min="0"
                  name="area"
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                {label("stage")}
                <select
                  name="stage"
                  required={projectStages.length > 0}
                  defaultValue=""
                  className={inputClass}
                >
                  <option value="" disabled>
                    {label("select")}
                  </option>
                  {projectStages.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className={labelClass}>
                {label("startDate")}
                {optional}
                <input type="date" name="startDate" className={inputClass} />
              </label>

              <p className={groupTitle}>{label("scope")}</p>

              <Choices
                title={label("disciplines")}
                name="disciplines"
                options={disciplines}
              />
              <Choices title={label("needs")} name="needs" options={needs} />
              <Choices
                title={label("drawings")}
                name="drawings"
                options={drawings}
                type="radio"
              />
              <label className={`${labelClass} md:col-span-2`}>
                {label("message")}
                {optional}
                <textarea
                  name="message"
                  rows={4}
                  maxLength={4000}
                  className={inputClass}
                />
              </label>

              <p className={groupTitle}>{label("yourDetails")}</p>

              <label className={labelClass}>
                {label("name")}
                <input
                  type="text"
                  name="name"
                  maxLength={150}
                  required
                  autoComplete="name"
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                {label("company")}
                {optional}
                <input
                  type="text"
                  name="company"
                  maxLength={200}
                  autoComplete="organization"
                  className={inputClass}
                />
              </label>
              <label className={labelClass}>
                {label("mobile")}
                <span className="flex gap-2">
                  <input
                    name="countryCode"
                    type="tel"
                    defaultValue="+971"
                    aria-label={ui("Country code", "رمز الدولة")}
                    required
                    className={inputClass + " max-w-24"}
                  />
                  <input
                    type="tel"
                    name="mobile"
                    aria-label={label("mobile")}
                    required
                    autoComplete="tel-national"
                    className={inputClass}
                  />
                </span>
              </label>
              <label className={labelClass}>
                {label("email")}
                <input
                  type="email"
                  name="email"
                  maxLength={254}
                  required
                  autoComplete="email"
                  className={inputClass}
                />
              </label>

              <Choices
                title={label("contactBy")}
                name="contactBy"
                options={contactMethods}
                type="radio"
                defaultValue={contactMethods[0]}
              />

              <ThemeBtn
                text={status === "sending" ? label("sending") : label("submit")}
                type="submit"
                disabled={isLoading || status === "sending"}
                className="m-0! flex! h-11.5! w-full! items-center! justify-center! rounded-[14px]! py-0! border border-[#290c69] bg-[#290c69] text-sm font-semibold text-white md:col-span-2"
              />
            </div>

            <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-[#555]">
              <LuShieldCheck
                aria-hidden="true"
                className="shrink-0 text-base text-[#290c69]"
              />
              {label("privacy")}
            </p>

            <p aria-live="polite" className="text-sm font-bold text-[#314760]">
              {status === "success" && label("success")}
              {status === "error" && (submitError || label("error"))}
            </p>
          </form>

          {/* Trusted by */}
          <div className="mx-auto mt-6 flex w-fit items-center gap-3 rounded-full bg-white py-2 pl-2.5 pr-5 shadow-[0_10px_30px_rgba(15,23,42,0.08)]">
            <div className="flex -space-x-2">
              {clientImages.map((src, index) => (
                <img
                  key={index}
                  src={src}
                  alt=""
                  className="h-7 w-7 rounded-full border-2 border-white bg-[#314760] object-cover object-top"
                />
              ))}
            </div>
            <div>
              <p className="text-xs font-bold text-[#17181c]">
                {t(content.trustedTitle)}
              </p>
              <p className="text-[10px] text-[#555]">
                {t(content.trustedText)}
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
