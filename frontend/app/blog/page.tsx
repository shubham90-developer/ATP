import type { Metadata } from "next";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import type { IBlogContent } from "@/store/blogApi";
import TopBanner from "./components/TopBanner";
import SingleBlog from "./components/SingleBlog";
import BlogList from "./components/BlogList";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const language =
      (await cookies()).get("atp_language")?.value === "ar" ? "ar" : "en";
    const base = (
      process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:5000/v1/api"
    ).replace(/\/+$/, "");
    const response = await fetch(base + "/blog", {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return {};
    const result: { data?: IBlogContent } = await response.json();
    const seo = result.data?.section?.seo;
    if (!seo) return {};
    return {
      title: seo.title[language] || seo.title.en,
      description: seo.description[language] || seo.description.en,
      keywords: seo.keywords[language]?.length
        ? seo.keywords[language]
        : seo.keywords.en,
      openGraph: {
        title: seo.openGraph.title[language] || seo.openGraph.title.en,
        description:
          seo.openGraph.description[language] || seo.openGraph.description.en,
        type: "website",
      },
    };
  } catch {
    return {};
  }
}

async function BlogContent() {
  // This page's metadata depends on the request language and backend.
  await connection();
  return (
    <>
      <TopBanner />
      <SingleBlog />
      <BlogList />
    </>
  );
}

export default function BlogPage() {
  return (
    <main>
      <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
        <BlogContent />
      </Suspense>
    </main>
  );
}
