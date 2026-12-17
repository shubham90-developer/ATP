/* eslint-disable @next/next/no-img-element */
import React from "react";
import Link from "next/link";
import { Fraunces, Manrope } from "next/font/google";
import { FiCalendar, FiUser } from "react-icons/fi";
import ThemeBtn from "../components/ThemeBtn";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

// Sample data. Replace with your blog posts.
const blogs = [
  {
    id: 1,
    slug: "buying-property-in-abu-dhabi",
    title: "A Guide to Buying Property in Abu Dhabi",
    image: "/img/blog/1.avif",
    date: "2026-11-20",
    author: "Al Tharwaneya",
    category: "Real Estate",
  },
  {
    id: 2,
    slug: "home-maintenance-checklist",
    title: "Essential Home Maintenance Checklist for Owners",
    image: "/img/blog/2.avif",
    date: "2026-11-12",
    author: "Al Tharwaneya",
    category: "Maintenance",
  },
  {
    id: 3,
    slug: "property-management-benefits",
    title: "How Property Management Helps Landlords",
    image: "/img/blog/3.avif",
    date: "2026-11-05",
    author: "Al Tharwaneya",
    category: "Property Management",
  },
];

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

const Blog = () => {
  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="bg-white px-5 py-10 sm:px-10 lg:px-20 lg:py-16">
        {/* Header */}
        <div className="text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            Our Blog
          </p>

          <h2
            className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] `}
          >
            Latest news,{" "}
            <span className="font-semibold text-[#290c69]"> and insights</span>
          </h2>
          <p className="mx-auto mt-4 max-w-165 text-base leading-relaxed text-[#555]">
            Explore articles on real estate, property management and maintenance
            in Abu Dhabi.
          </p>
        </div>

        {/* Blog cards */}
        <div className="mt-14 grid gap-x-7.5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {blogs.map((blog) => (
            <article key={blog.id}>
              <Link href={`/blog/${blog.slug}`} className="group block">
                <div className="relative aspect-203/162 overflow-hidden rounded-3xl bg-gray-200 shadow-sm">
                  <img
                    src={blog.image}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  {/* Category */}
                  <span className="absolute left-4 top-4 rounded-full bg-white px-4 py-1.5 text-xs font-bold text-[#1f2024] shadow-sm">
                    {blog.category}
                  </span>

                  {/* Date and author */}
                  <div className="absolute bottom-0 left-0 flex max-w-[90%] items-center gap-3 rounded-tr-3xl bg-white py-2.5 pl-4 pr-5 text-xs font-medium text-[#3f4249]">
                    <span className="flex shrink-0 items-center gap-1.5">
                      <FiCalendar aria-hidden="true" />
                      <time dateTime={blog.date}>{formatDate(blog.date)}</time>
                    </span>
                    <span className="h-3 w-px shrink-0 bg-gray-300" />
                    <span className="flex min-w-0 items-center gap-1.5">
                      <FiUser aria-hidden="true" className="shrink-0" />
                      <span className="truncate">{blog.author}</span>
                    </span>
                  </div>
                </div>

                {/* Title */}
                <h3 className="mt-4 line-clamp-2 text-xl font-semibold leading-snug text-[#17181c] transition-colors group-hover:text-[#290c69] xl:text-2xl">
                  {blog.title}
                </h3>
              </Link>
            </article>
          ))}
        </div>

        <div className="mt-10 lg:mt-20 flex justify-center items-center">
          <ThemeBtn
            text="View More insights"
            href="/blog"
            className="backdrop-blur-md text-[#290c69] border border-[#290c69]"
          />
        </div>
      </div>
    </section>
  );
};

export default Blog;
