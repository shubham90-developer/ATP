"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useLanguage } from "@/app/components/LanguageToggle";
import {
  useGetHomeBlogsQuery,
  blogQueryOptions,
  blogText,
  blogImage,
  formatBlogDate,
} from "@/store/blogApi";
import { Fraunces, Manrope } from "next/font/google";
import { FiCalendar, FiUser } from "react-icons/fi";
import ThemeBtn from "../components/ThemeBtn";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const Blog = () => {
  const language = useLanguage();
  const { data, isLoading, isFetching, refetch } = useGetHomeBlogsQuery(
    undefined,
    blogQueryOptions,
  );
  const t = (value: Parameters<typeof blogText>[0]) =>
    blogText(value, language);
  const img = (value: Parameters<typeof blogImage>[0]) =>
    blogImage(value, language);
  if (!data) {
    return (
      <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
        <div className="bg-white px-5 py-14 text-center text-[#555]">
          {isLoading || isFetching ? (
            <p role="status">
              {language === "ar"
                ? "جارٍ تحميل المقالات..."
                : "Loading blogs..."}
            </p>
          ) : (
            <>
              <p role="alert">
                {language === "ar"
                  ? "تعذر تحميل المقالات."
                  : "Unable to load blogs."}
              </p>
              <button
                type="button"
                onClick={() => {
                  void refetch();
                }}
                className="mt-3 rounded-full border border-[#290c69] px-5 py-2 text-[#290c69]"
              >
                {language === "ar" ? "حاول مرة أخرى" : "Try again"}
              </button>
            </>
          )}
        </div>
      </section>
    );
  }
  const { home } = data.section;
  const blogs = data.articles;

  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="bg-white px-5 py-10 sm:px-10 lg:px-20 lg:py-16">
        {/* Header */}
        <div className="text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            {t(home.badge)}
          </p>

          <h2
            className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] `}
          >
            {t(home.title)}{" "}
            <span className="font-semibold text-[#290c69]">
              {t(home.highlightedTitle)}
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-165 text-base leading-relaxed text-[#555]">
            {t(home.description)}
          </p>
        </div>

        {!blogs.length && (
          <p className="mt-10 text-center text-[#555]">
            {language === "ar"
              ? "لا توجد مقالات متاحة."
              : "No blogs available."}
          </p>
        )}
        {/* Blog cards */}
        <div className="mt-14 grid gap-x-7.5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {blogs.map((blog) => (
            <article key={blog._id}>
              <Link
                href={`/blog/${encodeURIComponent(blog.slug)}`}
                className="group block"
              >
                <div className="relative aspect-203/162 overflow-hidden rounded-3xl bg-gray-200 shadow-sm">
                  {img(blog.image) && (
                    <img
                      src={img(blog.image)}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}

                  {/* Category */}
                  <span className="absolute start-4 top-4 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#1f2024] shadow-sm">
                    {t(blog.category)}
                  </span>

                  {/* Date and author */}
                  <div className="absolute bottom-0 start-0 flex max-w-[90%] items-center gap-3 rounded-se-3xl bg-white py-2.5 ps-4 pe-5 text-xs font-medium text-[#3f4249]">
                    <span className="flex shrink-0 items-center gap-1.5">
                      <FiCalendar aria-hidden="true" />
                      <time dateTime={blog.date}>
                        {formatBlogDate(blog.date, language)}
                      </time>
                    </span>
                    <span className="h-3 w-px shrink-0 bg-gray-300" />
                    <span className="flex min-w-0 items-center gap-1.5">
                      <FiUser aria-hidden="true" className="shrink-0" />
                      <span className="truncate">{t(blog.author)}</span>
                    </span>
                  </div>
                </div>

                {/* Title */}
                <h3 className="mt-4 line-clamp-2 text-xl font-semibold leading-snug text-[#17181c] transition-colors group-hover:text-[#290c69] xl:text-2xl">
                  {t(blog.title)}
                </h3>
              </Link>
            </article>
          ))}
        </div>

        <div className="mt-10 lg:mt-20 flex justify-center items-center">
          <ThemeBtn
            text={t(home.buttonLabel)}
            href="/blog"
            className="backdrop-blur-md text-[#290c69] border border-[#290c69]"
          />
        </div>
      </div>
    </section>
  );
};

export default Blog;
