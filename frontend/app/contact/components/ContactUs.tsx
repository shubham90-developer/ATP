"use client";

import { useRef, useState, type FormEvent } from "react";
import { Fraunces, Manrope } from "next/font/google";
import type { IconType } from "react-icons";
import { FaWhatsapp } from "react-icons/fa";
import { FiClock, FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import ThemeBtn from "@/app/components/ThemeBtn";
import { useLanguage } from "@/app/components/LanguageToggle";
import {
  contactMethods,
  contactQueryOptions,
  contactText,
  mapsHref,
  phoneHref,
  whatsappHref,
  useGetContactContentQuery,
  useSubmitEnquiryMutation,
  type ContactEnquirySource,
  type ContactMethod,
} from "@/store/enquiriesApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const curvePositions = ["left-[14%]", "left-[58%]"];

const label = "block text-xs font-bold uppercase tracking-[0.16em] text-[#555]";
const field =
  "mt-2 w-full border-b border-gray-300 bg-transparent py-3 text-base font-normal normal-case tracking-normal outline-none focus:border-[#2f4a63]";

type FormStatus =
  | "idle"
  | "success"
  | "error"
  | "required"
  | "invalid_phone"
  | "rate_limit";

const ContactUs = ({
  source = "contact",
}: {
  source?: ContactEnquirySource;
}) => {
  const language = useLanguage();
  const {
    data,
    isLoading: loadingContent,
    isFetching,
    isError,
    refetch,
  } = useGetContactContentQuery(undefined, contactQueryOptions);
  const [submitEnquiry, { isLoading }] = useSubmitEnquiryMutation();
  const [method, setMethod] = useState<ContactMethod>("email");
  const [status, setStatus] = useState<FormStatus>("idle");
  const submitting = useRef(false);
  const t = (value: Parameters<typeof contactText>[0]) =>
    contactText(value, language);
  const ui = (en: string, ar: string) => (language === "ar" ? ar : en);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current || isLoading) return;
    const form = e.currentTarget;
    const values = new FormData(form);
    const read = (key: string) => String(values.get(key) ?? "").trim();
    const name = read("name");
    const email = read("email");
    const phone = read("phone");
    const message = read("message");
    setStatus("idle");
    if (!name || !email || !message || (method !== "email" && !phone)) {
      setStatus("required");
      return;
    }
    const digits = phone.replace(/\D/g, "");
    if (
      phone &&
      (!/^\+?[\d\s().-]+$/.test(phone) ||
        digits.length < 7 ||
        digits.length > 15)
    ) {
      setStatus("invalid_phone");
      return;
    }
    submitting.current = true;
    try {
      await submitEnquiry({
        source,
        name,
        email,
        phone,
        message,
        preferredContact: method,
        language,
      }).unwrap();
      form.reset();
      setMethod("email");
      setStatus("success");
    } catch (error) {
      const code =
        error && typeof error === "object" && "status" in error
          ? error.status
          : undefined;
      setStatus(code === 429 ? "rate_limit" : "error");
    } finally {
      submitting.current = false;
    }
  }

  if (!data) {
    return (
      <section className="mx-auto w-full max-w-screen-2xl px-4 py-6 sm:px-6 lg:px-10">
        <div className="rounded-3xl bg-white px-6 py-20 text-center text-[#555]">
          {loadingContent || isFetching ? (
            <p role="status">
              {ui("Loading contact details...", "جارٍ تحميل بيانات التواصل...")}
            </p>
          ) : (
            <>
              <p role="alert">
                {ui(
                  "Unable to load contact details.",
                  "تعذر تحميل بيانات التواصل.",
                )}
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 rounded-full border border-[#290c69] px-6 py-2 text-[#290c69]"
              >
                {ui("Try again", "حاول مرة أخرى")}
              </button>
            </>
          )}
        </div>
      </section>
    );
  }

  const { banner, form: content, directLines: direct } = data;
  const directLines: {
    key: string;
    icon: IconType;
    label: string;
    value: string;
    href?: string;
  }[] = [
    {
      key: "email",
      icon: FiMail,
      label: t(direct.labels.email),
      value: direct.email,
      href: direct.email ? "mailto:" + direct.email : undefined,
    },
    {
      key: "phone",
      icon: FiPhone,
      label: t(direct.labels.phone),
      value: direct.phone,
      href: phoneHref(direct.phone),
    },
    {
      key: "whatsapp",
      icon: FaWhatsapp,
      label: t(direct.labels.whatsapp),
      value: direct.whatsapp,
      href: whatsappHref(direct.whatsapp),
    },
    {
      key: "office",
      icon: FiMapPin,
      label: t(direct.labels.office),
      value: t(direct.address),
      href: mapsHref(direct.googleMapsUrl),
    },
    {
      key: "hours",
      icon: FiClock,
      label: t(direct.labels.hours),
      value: t(direct.officeHours),
    },
  ];

  const feedback =
    status === "success"
      ? t(content.successMessage)
      : status === "required"
        ? ui(
            "Please fill in all required fields.",
            "يرجى إكمال جميع الحقول المطلوبة.",
          )
        : status === "invalid_phone"
          ? ui("Enter a valid phone number.", "يرجى إدخال رقم هاتف صالح.")
          : status === "rate_limit"
            ? ui(
                "Too many enquiries. Please try again later.",
                "تم إرسال عدد كبير من الاستفسارات. يرجى المحاولة لاحقاً.",
              )
            : status === "error"
              ? t(content.errorMessage)
              : "";

  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 py-6 sm:px-6 lg:px-10`}
    >
      <div className="overflow-hidden rounded-3xl bg-[#f2f3f5]">
        {/* Header */}
        <div className="bg-white px-6 pb-20 pt-12 text-center">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#2f4a63]">
            {t(banner.badge)}
          </p>
          <h2
            className={`${fraunces.className} mx-auto mt-4 max-w-xl text-5xl leading-tight text-[#3f4249] sm:text-7xl`}
          >
            {t(banner.title)}{" "}
            <span className="font-semibold text-[#290c69]">
              {t(banner.highlightedTitle)}
            </span>
          </h2>
          <p className="mt-4 text-base text-[#555] sm:text-lg">
            {t(banner.description)}
          </p>
        </div>

        {isError && (
          <div
            className="mx-6 mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"
            role="alert"
          >
            {ui(
              "Could not refresh contact details. Showing the last loaded content.",
              "تعذر تحديث بيانات التواصل. يتم عرض آخر محتوى تم تحميله.",
            )}
            <button
              type="button"
              onClick={() => void refetch()}
              className="ms-2 underline"
            >
              {ui("Retry", "إعادة المحاولة")}
            </button>
          </div>
        )}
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
            <form onSubmit={handleSubmit} aria-busy={isLoading}>
              <fieldset disabled={isLoading} className="min-w-0 space-y-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <label className={label}>
                    {t(content.fields.name.label)}
                    <input
                      name="name"
                      required
                      maxLength={150}
                      autoComplete="name"
                      placeholder={t(content.fields.name.placeholder)}
                      className={field}
                    />
                  </label>
                  <label className={label}>
                    {t(content.fields.email.label)}
                    <input
                      name="email"
                      type="email"
                      required
                      maxLength={254}
                      autoComplete="email"
                      placeholder={t(content.fields.email.placeholder)}
                      className={field}
                    />
                  </label>
                </div>

                <label className={label}>
                  {t(content.fields.phone.label)}
                  <input
                    name="phone"
                    type="tel"
                    required={method !== "email"}
                    maxLength={30}
                    autoComplete="tel"
                    dir="ltr"
                    placeholder={t(content.fields.phone.placeholder)}
                    className={field}
                  />
                </label>

                <label className={label}>
                  {t(content.fields.message.label)}
                  <textarea
                    name="message"
                    rows={3}
                    required
                    maxLength={5000}
                    placeholder={t(content.fields.message.placeholder)}
                    className={field}
                  />
                </label>

                <fieldset>
                  <legend className={label}>{t(content.methodLabel)}</legend>
                  <div className="mt-3 flex flex-wrap gap-3">
                    {contactMethods.map((item) => (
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
                        {t(content.methods[item])}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <ThemeBtn
                  text={t(
                    isLoading ? content.sendingLabel : content.submitLabel,
                  )}
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex! disabled:cursor-not-allowed disabled:opacity-60"
                />
              </fieldset>
              {feedback && (
                <p
                  role={status === "success" ? "status" : "alert"}
                  className={`mt-4 rounded-xl p-3 text-sm ${status === "success" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}
                >
                  {feedback}
                </p>
              )}
            </form>

            {/* Direct lines */}
            <aside className="rounded-3xl bg-white p-6 sm:p-8">
              <p className={label}>{t(direct.title)}</p>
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
                    <li key={item.key}>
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
