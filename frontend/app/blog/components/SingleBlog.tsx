"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useLanguage } from "@/app/components/LanguageToggle";
import {
  useGetBlogSectionQuery,
  blogQueryOptions,
  blogText,
  blogImage,
  formatBlogDate,
} from "@/store/blogApi";
import { Fraunces, Manrope } from "next/font/google";
import { FiArrowRight, FiCalendar } from "react-icons/fi";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });
const manrope = Manrope({ subsets: ["latin"] });

const curvePositions = ["left-[14%]", "left-[58%]"];

const SingleBlog = () => {
  const language = useLanguage();
  const { data } = useGetBlogSectionQuery(undefined, blogQueryOptions);
  const blog = data?.articles.find((article) => article.featured);
  if (!data || !blog) return null;

  const t = (value: Parameters<typeof blogText>[0]) =>
    blogText(value, language);
  const image = blogImage(blog.image, language);

  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="bg-white py-11">
        {/* Gray area */}
        <div className="relative isolate bg-[#f2f3f5] px-6 py-16 sm:px-10 lg:px-12.75 lg:pb-28 lg:pt-20">
          {/* Top curve (gray bumps rising into the white area) */}
          {curvePositions.map((position) => (
            <span
              key={`top-${position}`}
              aria-hidden="true"
              className={`absolute bottom-full hidden h-11 w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-[#f2f3f5] sm:block ${position}`}
            />
          ))}

          {/* Bottom curve (white bumps rising into the gray area) */}
          {curvePositions.map((position) => (
            <span
              key={`bottom-${position}`}
              aria-hidden="true"
              className={`absolute bottom-0 hidden h-11 w-[28%] rounded-[50%_50%_0_0/100%_100%_0_0] bg-white sm:block ${position}`}
            />
          ))}

          {/* Logo watermark */}
          <img
            src="/img/logo.webp"
            alt=""
            className="pointer-events-none absolute bottom-3.5 left-5 -z-10 hidden h-47.5 w-40 object-contain opacity-60 lg:block"
          />

          {/* Blog card */}
          <article className="group grid w-full overflow-hidden rounded-4xl bg-white shadow-[0_22px_44px_rgba(40,44,52,0.1)] lg:grid-cols-2">
            {/* Left image */}
            <div className="relative min-h-64 overflow-hidden bg-gray-200 lg:min-h-105">
              {image && (
                <img
                  src={image}
                  alt={t(blog.title)}
                  className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              )}
            </div>

            {/* Right content */}
            <div className="flex flex-col items-start justify-center p-6 sm:p-10 lg:p-14">
              <div className="flex flex-wrap items-center gap-4">
                <span className="rounded-full bg-[#290c69]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#290c69]">
                  {t(blog.category)}
                </span>
                <time
                  dateTime={blog.date}
                  className="flex items-center gap-2 text-sm text-[#555]"
                >
                  <FiCalendar aria-hidden="true" />
                  {formatBlogDate(blog.date, language, true)}
                </time>
              </div>

              <h2
                className={`${fraunces.className} mt-5 text-3xl font-semibold leading-tight text-[#3f4249] sm:text-[40px]`}
              >
                {t(blog.title)}
              </h2>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#555]">
                {t(blog.description)}
              </p>

              <Link
                href={`/blog/${encodeURIComponent(blog.slug)}`}
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#290c69] px-7 py-3.5 text-sm font-bold text-white transition hover:opacity-90"
              >
                {t(data.section.listing.readMoreLabel)}
                <FiArrowRight
                  aria-hidden="true"
                  className={language === "ar" ? "rotate-180" : ""}
                />
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};

export default SingleBlog;
