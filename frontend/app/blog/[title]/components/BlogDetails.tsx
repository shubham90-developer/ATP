/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Fraunces } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });

// Replace with your blog data
const blog = {
  category: "Lifestyle",
  title: "Yas Riva Reserve, Villas from AED 7.9M on Yas!",
  author: "Marketing Team",
  readTime: "4 min",
  image: "/img/blog/1.avif",
  subtitle: "A New Perspective on Waterfront Family Living",
  desc: [
    "A waterfront address can be easy to admire. Choosing one as a home requires a closer look: how the rooms work together, where children can spend time outdoors, and how comfortably the neighbourhood fits into a working week.",
    "For buyers exploring Yas Riva Reserve, those everyday questions offer a useful starting point. The appeal of a villa should extend beyond its launch imagery to the life it can accommodate, from quiet mornings at home to evenings spent with family and friends.",
  ],
};

const BlogDetails = () => {
  return (
    <section className="mx-auto w-full  max-w-screen-2xl px-4 sm:px-6 lg:px-10">
      <article className="relative mx-auto overflow-hidden rounded-[28px] bg-white pb-30">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap pt-20 mx-20 items-center gap-2 text-xs tracking-wide text-[#6b7078]"
        >
          <Link href="/" className="hover:text-[#290c69]">
            Home
          </Link>
          <span aria-hidden="true">›</span>
          <Link href="/blog" className="hover:text-[#290c69]">
            Insights
          </Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page" className="text-[#3f4249]">
            {blog.title}
          </span>
        </nav>

        {/* Centered column */}
        <div className="mx-auto mt-8 max-w-4xl">
          {/* Category, title, author */}
          <header className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
              {blog.category}
            </p>
            <h1
              className={`${fraunces.className} mx-auto mt-3 max-w-2xl text-balance text-3xl font-light leading-tight text-[#1d1d1f] sm:text-4xl lg:text-5xl`}
            >
              {blog.title}
            </h1>
            <p className="mt-4 flex justify-center gap-3 text-xs font-bold uppercase tracking-wider text-[#555]">
              <span>By {blog.author}</span>
              <span aria-hidden="true">·</span>
              <span>{blog.readTime}</span>
            </p>
          </header>

          {/* Main image */}
          <img
            src={blog.image}
            alt={blog.title}
            className="mt-8 aspect-4/3 w-full rounded-2xl object-cover sm:aspect-video sm:rounded-3xl"
          />

          {/* Description */}
          <div className="mt-8">
            <h2
              className={`${fraunces.className} text-2xl font-semibold text-[#3f4249] sm:text-3xl`}
            >
              {blog.subtitle}
            </h2>
            {blog.desc.map((paragraph) => (
              <p
                key={paragraph}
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
