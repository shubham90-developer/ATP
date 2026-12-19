"use client";

import { useRef, useState, type FormEvent } from "react";
import { useLanguage } from "@/app/components/LanguageToggle";
import {
  useGetCareersQuery,
  useGetCareerRoleQuery,
  useSubmitCareerApplicationMutation,
  careersQueryOptions,
  careerText,
  type ICareersSection,
  type ICareerRole,
  type Language,
} from "@/store/careersApi";
import Link from "next/link";
import { Manrope } from "next/font/google";

const manrope = Manrope({ subsets: ["latin"] });

const curvePositions = ["left-[14%]", "left-[58%]"];

const label = "block text-xs font-bold uppercase tracking-[0.14em] text-[#555]";
const field =
  "mt-2 w-full border-b border-gray-300 bg-transparent py-3 text-base font-normal normal-case tracking-normal outline-none focus:border-[#290c69]";
const heading = "text-2xl font-bold text-[#1d1d1f] sm:text-3xl";

// Keep submission state local to the current job. Only send fields
// accepted by the public application endpoint.
function ApplicationForm({
  job,
  details,
  language,
}: {
  job: ICareerRole;
  details: ICareersSection["details"];
  language: Language;
}) {
  const [submitApplication, { isLoading, isSuccess }] =
    useSubmitCareerApplicationMutation();
  const submitting = useRef(false);
  const [formError, setFormError] = useState("");
  const t = (value: Parameters<typeof careerText>[0]) =>
    careerText(value, language);
  const ui = (en: string, ar: string) => (language === "ar" ? ar : en);
  const { fields } = details;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting.current || isSuccess) return;
    const form = e.currentTarget;
    const values = new FormData(form);
    const read = (key: string) => String(values.get(key) ?? "").trim();
    const data = {
      name: read("name"),
      email: read("email"),
      phone: read("phone"),
      linkedin: read("linkedin"),
      note: read("note"),
      language,
    };
    setFormError("");

    if (!data.name || !data.email || !data.phone) {
      setFormError(
        ui(
          "Please complete all required fields.",
          "يرجى إكمال جميع الحقول المطلوبة.",
        ),
      );
      return;
    }
    const digits = data.phone.replace(/\D/g, "");
    if (
      !/^[+\d\s().-]+$/.test(data.phone) ||
      digits.length < 7 ||
      digits.length > 15
    ) {
      setFormError(
        ui("Enter a valid phone number.", "يرجى إدخال رقم هاتف صالح."),
      );
      return;
    }
    if (data.linkedin) {
      try {
        const url = new URL(data.linkedin);
        if (
          url.protocol !== "https:" ||
          !(
            url.hostname === "linkedin.com" ||
            url.hostname.endsWith(".linkedin.com")
          )
        ) {
          throw new Error("Invalid LinkedIn URL");
        }
      } catch {
        setFormError(
          ui(
            "Enter a valid LinkedIn HTTPS profile URL.",
            "يرجى إدخال رابط HTTPS صالح لحساب لينكدإن.",
          ),
        );
        return;
      }
    }

    submitting.current = true;
    try {
      await submitApplication({ slug: job.slug, data }).unwrap();
      form.reset();
    } catch (error) {
      const status =
        error && typeof error === "object" && "status" in error
          ? error.status
          : undefined;
      const response =
        error && typeof error === "object" && "data" in error
          ? error.data
          : undefined;
      const message =
        response &&
        typeof response === "object" &&
        "message" in response &&
        typeof response.message === "string"
          ? response.message
          : "";
      setFormError(
        status === 404
          ? ui(
              "This role is no longer accepting applications.",
              "لم تعد هذه الوظيفة تستقبل الطلبات.",
            )
          : status === 429
            ? ui(
                "Too many applications. Please try again later.",
                "تم إرسال عدد كبير من الطلبات. حاول مرة أخرى لاحقاً.",
              )
            : status === 400
              ? ui(
                  message || "Please check your application details.",
                  "يرجى التحقق من بيانات الطلب.",
                )
              : ui(
                  "Unable to submit your application. Please try again.",
                  "تعذر إرسال الطلب. يرجى المحاولة مرة أخرى.",
                ),
      );
    } finally {
      submitting.current = false;
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-3xl border border-gray-200 bg-white p-6 shadow-lg sm:p-8 lg:sticky lg:top-24"
    >
      <div>
        <h2 className="text-2xl font-bold text-[#1d1d1f]">
          {t(details.applyTitle)}
        </h2>
        <p className="mt-2 text-base text-[#555]">
          {t(details.applyDescription)}
        </p>
      </div>
      {isSuccess ? (
        <p
          role="status"
          className="rounded-xl bg-green-50 p-4 text-sm text-green-800"
        >
          {ui(
            "Your application has been submitted successfully.",
            "تم إرسال طلبك بنجاح.",
          )}
        </p>
      ) : (
        <fieldset disabled={isLoading} className="min-w-0 space-y-5">
          <label className={label}>
            {t(fields.name.label)}
            <input
              name="name"
              required
              maxLength={150}
              autoComplete="name"
              placeholder={t(fields.name.placeholder)}
              className={field}
            />
          </label>
          <label className={label}>
            {t(fields.email.label)}
            <input
              type="email"
              name="email"
              required
              maxLength={254}
              autoComplete="email"
              placeholder={t(fields.email.placeholder)}
              className={field}
            />
          </label>
          <label className={label}>
            {t(fields.phone.label)}
            <input
              type="tel"
              name="phone"
              required
              minLength={7}
              maxLength={30}
              autoComplete="tel"
              dir="ltr"
              placeholder={t(fields.phone.placeholder)}
              className={field}
            />
          </label>
          <label className={label}>
            {t(fields.linkedin.label)}
            <input
              type="url"
              name="linkedin"
              maxLength={500}
              dir="ltr"
              placeholder={t(fields.linkedin.placeholder)}
              className={field}
            />
          </label>
          <label className={label}>
            {t(fields.note.label)}
            <textarea
              name="note"
              rows={4}
              maxLength={5000}
              placeholder={t(fields.note.placeholder)}
              className={field}
            />
          </label>
          {formError && (
            <p
              role="alert"
              className="rounded-xl bg-red-50 p-3 text-sm text-red-700"
            >
              {formError}
            </p>
          )}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-full bg-[#290c69] px-8 py-4 text-sm font-bold uppercase tracking-wide text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading
              ? ui("Submitting...", "جارٍ الإرسال...")
              : t(details.submitLabel)}
          </button>
        </fieldset>
      )}
    </form>
  );
}

const CareerDetails = ({ slug }: { slug: string }) => {
  const language = useLanguage();
  const roleQuery = useGetCareerRoleQuery(slug, {
    ...careersQueryOptions,
    skip: !slug,
  });
  const sectionQuery = useGetCareersQuery(undefined, careersQueryOptions);
  const job = roleQuery.currentData;
  const details = sectionQuery.data?.section.details;
  const t = (value: Parameters<typeof careerText>[0]) =>
    careerText(value, language);
  const ui = (en: string, ar: string) => (language === "ar" ? ar : en);
  const notFound =
    !slug ||
    (roleQuery.error &&
      "status" in roleQuery.error &&
      roleQuery.error.status === 404);
  const loading =
    (!job && (roleQuery.isLoading || roleQuery.isFetching)) ||
    (!details && (sectionQuery.isLoading || sectionQuery.isFetching));

  if (!job || !details || notFound || job.status !== "open") {
    const unavailable = notFound || (job && job.status !== "open");
    return (
      <section className="mx-auto w-full max-w-screen-2xl px-4 py-6 sm:px-6 lg:px-10">
        <div className="rounded-3xl bg-white px-6 py-20 text-center text-[#555]">
          {!unavailable && loading ? (
            <p role="status">
              {ui("Loading job details...", "جارٍ تحميل تفاصيل الوظيفة...")}
            </p>
          ) : (
            <>
              <p role="alert">
                {unavailable
                  ? ui(
                      "This job is no longer available.",
                      "هذه الوظيفة لم تعد متاحة.",
                    )
                  : ui(
                      "Unable to load job details.",
                      "تعذر تحميل تفاصيل الوظيفة.",
                    )}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-3">
                {!unavailable && (
                  <button
                    type="button"
                    className="rounded-full border border-[#290c69] px-5 py-2 text-[#290c69]"
                    onClick={() => {
                      if (slug) void roleQuery.refetch();
                      void sectionQuery.refetch();
                    }}
                  >
                    {ui("Try again", "حاول مرة أخرى")}
                  </button>
                )}
                <Link
                  href="/careers"
                  className="rounded-full bg-[#290c69] px-5 py-2 text-white"
                >
                  {ui("Back to careers", "العودة إلى الوظائف")}
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 py-6 sm:px-6 lg:px-10`}
    >
      <div className="rounded-3xl bg-[#f2f3f5]">
        {/* Header */}
        <div className="rounded-t-3xl bg-white px-6 pb-20 pt-24 sm:px-10">
          <nav
            aria-label={ui("Breadcrumb", "مسار التنقل")}
            className="flex flex-wrap gap-2 text-sm text-[#6b7078]"
          >
            <Link href="/">{ui("Home", "الرئيسية")}</Link>
            <span aria-hidden="true">{language === "ar" ? "‹" : "›"}</span>
            <Link href="/careers">{ui("Careers", "الوظائف")}</Link>
            <span aria-hidden="true">{language === "ar" ? "‹" : "›"}</span>
            <span aria-current="page">{t(job.title)}</span>
          </nav>
          <p className="mt-6 text-sm font-bold uppercase tracking-[0.18em] text-[#290c69]">
            • {t(job.department)}
          </p>
          <h1 className="mt-3 text-3xl font-bold leading-tight text-[#1d1d1f] sm:text-5xl">
            {t(job.title)}
          </h1>
          <p className="mt-3 text-base text-[#555]">
            {t(job.location)} · {t(job.type)}
          </p>
          <p className="mt-5 text-lg text-[#555]">{t(job.summary)}</p>
        </div>

        {(roleQuery.isError || sectionQuery.isError) && (
          <div
            role="alert"
            className="mx-6 mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"
          >
            {ui(
              "Could not refresh job details. Showing the last loaded content.",
              "تعذر تحديث تفاصيل الوظيفة. يتم عرض آخر محتوى تم تحميله.",
            )}
            <button
              type="button"
              className="ms-2 underline"
              onClick={() => {
                void roleQuery.refetch();
                void sectionQuery.refetch();
              }}
            >
              {ui("Retry", "إعادة المحاولة")}
            </button>
          </div>
        )}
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
              <h2 className={heading}>{t(details.responsibilitiesTitle)}</h2>
              {!job.responsibilities.length && (
                <p className="mt-3 text-[#555]">
                  {ui(
                    "Responsibilities have not been specified.",
                    "لم يتم تحديد المسؤوليات.",
                  )}
                </p>
              )}
              <ul className="mt-5 list-disc space-y-4 ps-5 text-base leading-7 text-[#555]">
                {job.responsibilities.map((item, index) => (
                  <li key={index}>
                    <strong className="text-[#1d1d1f]">{t(item.title)}:</strong>{" "}
                    {t(item.description)}
                  </li>
                ))}
              </ul>

              <h2 className={`${heading} mt-10`}>
                {t(details.requirementsTitle)}
              </h2>
              {!job.requirements.length && (
                <p className="mt-3 text-[#555]">
                  {ui(
                    "Requirements have not been specified.",
                    "لم يتم تحديد المتطلبات.",
                  )}
                </p>
              )}
              <ul className="mt-5 list-disc space-y-3 ps-5 text-base leading-7 text-[#555]">
                {job.requirements.map((item, index) => (
                  <li key={index}>{t(item)}</li>
                ))}
              </ul>
            </div>

            {/* Apply form */}
            <ApplicationForm
              key={job.slug}
              job={job}
              details={details}
              language={language}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default CareerDetails;
