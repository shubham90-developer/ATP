"use client";

/* eslint-disable @next/next/no-img-element */
import React, { useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Fraunces, Manrope } from "next/font/google";
import { FiMail, FiMessageSquare, FiUser } from "react-icons/fi";
import { LuBuilding2, LuShieldCheck } from "react-icons/lu";
import {
  useProjectsContent,
  withProjectsContent,
} from "@/app/projects/lib/useProjectsContent";
import {
  useSubmitEnquiryMutation,
  type StandardEnquirySource,
} from "@/store/enquiriesApi";
import ThemeBtn from "../components/ThemeBtn";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const manrope = Manrope({ subsets: ["latin"] });

// Left and right positions of the curves
const curves = ["left-[14%]", "left-[58%]"];

const fieldBox =
  "flex h-[46px] items-center gap-3 rounded-[14px] border border-gray-200 bg-white px-4 transition focus-within:border-[#bfad80]";
const fieldInput =
  "h-full w-full min-w-0 bg-transparent text-sm font-semibold text-[#17181c] outline-none placeholder:text-[#6b7280]";
const fieldIcon = "shrink-0 text-lg text-[#290c69]";

const EnquiryForm = () => {
  const { section, project, t, img, language } = useProjectsContent();
  const content = section.enquiryForm;
  const label = (key: string) => t(content.labels[key]);
  const [submit, { isLoading }] = useSubmitEnquiryMutation();
  const pathname = usePathname();
  const submitting = useRef(false);
  const source: StandardEnquirySource = project
    ? "project"
    : pathname === "/"
      ? "home"
      : pathname === "/location" || pathname?.startsWith("/location/")
        ? "location"
        : "general";
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting.current || isLoading) return;
    const form = e.currentTarget;
    const values = new FormData(form);
    const get = (key: string) => String(values.get(key) ?? "").trim();
    const service =
      project?.title.en ||
      get("interest") ||
      content.interests[0]?.en ||
      "General enquiry";
    setStatus("idle");
    submitting.current = true;
    try {
      await submit({
        source,
        name: get("name"),
        email: get("email"),
        countryCode: content.countryCode,
        mobile: get("mobile").replace(/\D/g, ""),
        service,
        requirements: [get("location"), get("message")]
          .filter(Boolean)
          .join("\n"),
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
              {t(content.badge)}
            </p>

            <h2
              className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] `}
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
                  {t(content.quoteTitle)}
                </h2>
                <p className="text-xs font-semibold text-[#555]">
                  {t(content.quoteSubtitle)}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <label className={fieldBox}>
                <FiUser aria-hidden="true" className={fieldIcon} />
                <input
                  type="text"
                  name="name"
                  maxLength={150}
                  required
                  autoComplete="name"
                  placeholder={label("name")}
                  aria-label={label("name")}
                  className={fieldInput}
                />
              </label>

              <label className={fieldBox}>
                <FiMail aria-hidden="true" className={fieldIcon} />
                <input
                  type="email"
                  name="email"
                  maxLength={254}
                  required
                  autoComplete="email"
                  placeholder={label("email")}
                  aria-label={label("email")}
                  className={fieldInput}
                />
              </label>

              <div className="flex gap-2">
                <span className="flex h-11.5 w-14.75 shrink-0 items-center justify-center rounded-[14px] border border-gray-200 bg-[#f3f4f6] text-sm font-bold text-[#290c69]">
                  {content.countryCode}
                </span>
                <label className={`${fieldBox} min-w-0 flex-1`}>
                  <input
                    type="tel"
                    name="mobile"
                    required
                    inputMode="tel"
                    autoComplete="tel-national"
                    pattern="[0-9]{7,15}"
                    title={label("mobileHint")}
                    placeholder={label("mobile")}
                    aria-label={label("mobileHint")}
                    className={fieldInput}
                  />
                </label>
              </div>

              <label className={fieldBox}>
                <LuBuilding2 aria-hidden="true" className={fieldIcon} />
                <select
                  name="location"
                  required
                  defaultValue=""
                  aria-label={label("location")}
                  className={fieldInput}
                >
                  <option value="" disabled>
                    {label("location")}
                  </option>
                  {content.locations.map((location, i) => (
                    <option key={i} value={location.en}>
                      {t(location)}
                    </option>
                  ))}
                </select>
              </label>
              {!project && content.interests.length > 0 && (
                <label className={fieldBox}>
                  <select
                    name="interest"
                    aria-label={language === "ar" ? "الاهتمام" : "Interest"}
                    className={fieldInput}
                  >
                    {content.interests.map((interest, i) => (
                      <option key={i} value={interest.en}>
                        {t(interest)}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label className={`${fieldBox} md:col-span-2 lg:col-span-3`}>
                <input
                  type="text"
                  name="message"
                  maxLength={4500}
                  required
                  placeholder={label("message")}
                  aria-label={label("message")}
                  className={fieldInput}
                />
              </label>

              <ThemeBtn
                text={label(isLoading ? "sending" : "submit")}
                type="submit"
                disabled={isLoading}
                className="m-0! flex! h-11.5! w-full! items-center! justify-center! rounded-[14px]! py-0! border border-[#290c69] bg-[#290c69] text-sm font-semibold text-white md:col-span-2 lg:col-span-1"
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
              {status === "error" && label("error")}
            </p>
          </form>

          {/* Trusted by */}
          <div className="mx-auto mt-6 flex w-fit items-center gap-3 rounded-full bg-white py-2 pl-2.5 pr-5 shadow-[0_10px_30px_rgba(15,23,42,0.08)]">
            <div className="flex -space-x-2">
              {content.clientImages
                .map(img)
                .filter(Boolean)
                .map((src, i) => (
                  <img
                    key={src + i}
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

export default withProjectsContent(EnquiryForm);
