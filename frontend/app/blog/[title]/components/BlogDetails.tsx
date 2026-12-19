"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useLanguage } from "@/app/components/LanguageToggle";
import {
  useGetBlogSectionQuery,
  useGetPublishedArticleQuery,
  blogQueryOptions,
  blogText,
  blogImage,
  blogParagraphs,
} from "@/store/blogApi";
import { Fraunces } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });

const BlogDetails = ({ slug }: { slug: string }) => {
  const language = useLanguage();
  const {
    currentData: blog,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetPublishedArticleQuery(slug, { ...blogQueryOptions, skip: !slug });
  const { data: sectionData } = useGetBlogSectionQuery(
    undefined,
    blogQueryOptions,
  );
  const labels = sectionData?.section.labels;
  const t = (value: Parameters<typeof blogText>[0]) =>
    blogText(value, language);
  const image = blogImage(blog?.image, language);
  const notFound =
    !slug || (error && "status" in error && error.status === 404);

  if (!blog || notFound) {
    const ui = (en: string, ar: string) => (language === "ar" ? ar : en);
    return (
      <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
        <div className="rounded-[28px] bg-white px-5 py-20 text-center text-[#555]">
          {isLoading || isFetching ? (
            <p role="status">
              {ui("Loading article...", "جارٍ تحميل المقال...")}
            </p>
          ) : (
            <>
              <p role="alert">
                {notFound
                  ? ui("Article not found.", "المقال غير موجود.")
                  : ui("Unable to load article.", "تعذر تحميل المقال.")}
              </p>
              <div className="mt-4 flex justify-center gap-3">
                {!notFound && (
                  <button
                    type="button"
                    onClick={() => {
                      void refetch();
                    }}
                    className="rounded-full border border-[#290c69] px-5 py-2 text-[#290c69]"
                  >
                    {ui("Try again", "حاول مرة أخرى")}
                  </button>
                )}
                <Link
                  href="/blog"
                  className="rounded-full bg-[#290c69] px-5 py-2 text-white"
                >
                  {ui("Back to blogs", "العودة إلى المدونة")}
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full  max-w-screen-2xl px-4 sm:px-6 lg:px-10">
      <article className="relative mx-auto overflow-hidden rounded-[28px] bg-white pb-30">
        {/* Breadcrumb */}
        {labels && (
          <nav
            aria-label={language === "ar" ? "مسار التنقل" : "Breadcrumb"}
            className="flex flex-wrap pt-20 mx-6 sm:mx-20 items-center gap-2 text-xs tracking-wide text-[#6b7078]"
          >
            <Link href="/" className="hover:text-[#290c69]">
              {t(labels.home)}
            </Link>
            <span aria-hidden="true">{language === "ar" ? "‹" : "›"}</span>
            <Link href="/blog" className="hover:text-[#290c69]">
              {t(labels.insights)}
            </Link>
            <span aria-hidden="true">{language === "ar" ? "‹" : "›"}</span>
            <span aria-current="page" className="text-[#3f4249]">
              {t(blog.title)}
            </span>
          </nav>
        )}

        {/* Centered column */}
        <div className="mx-auto mt-8 max-w-4xl px-6 sm:px-10">
          {/* Category, title, author */}
          <header className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
              {t(blog.category)}
            </p>
            <h1
              className={`${fraunces.className} mx-auto mt-3 max-w-2xl text-balance text-3xl font-light leading-tight text-[#1d1d1f] sm:text-4xl lg:text-5xl`}
            >
              {t(blog.title)}
            </h1>
            <p className="mt-4 flex justify-center gap-3 text-xs font-bold uppercase tracking-wider text-[#555]">
              <span>
                {t(labels?.by)} {t(blog.author)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{t(blog.readTime)}</span>
            </p>
          </header>

          {/* Main image */}
          {image && (
            <img
              src={image}
              alt={t(blog.title)}
              className="mt-8 aspect-4/3 w-full rounded-2xl object-cover sm:aspect-video sm:rounded-3xl"
            />
          )}

          {/* Description */}
          <div className="mt-8">
            <h2
              className={`${fraunces.className} text-2xl font-semibold text-[#3f4249] sm:text-3xl`}
            >
              {t(blog.subtitle)}
            </h2>
            {blogParagraphs(blog.content, language).map((paragraph, index) => (
              <p
                key={index}
                className="mt-4 text-base leading-8 text-[#555] sm:text-lg"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </article>
    </section>
  );
};

export default BlogDetails;
