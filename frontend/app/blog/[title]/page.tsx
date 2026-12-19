import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import type { IBlogArticle } from "@/store/blogApi";
import BlogDetails from "./components/BlogDetails";

type Props = {
  params: Promise<{ title: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { title: slug } = await params;
    const language =
      (await cookies()).get("atp_language")?.value === "ar" ? "ar" : "en";
    const base = (
      process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:5000/v1/api"
    ).replace(/\/+$/, "");
    const response = await fetch(
      base + "/blog/articles/" + encodeURIComponent(slug),
      {
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      },
    );
    if (response.status === 404)
      return { robots: { index: false, follow: false } };
    if (!response.ok) return {};
    const result: { data?: IBlogArticle } = await response.json();
    const article = result.data;
    if (!article) return {};
    const title = article.title[language] || article.title.en;
    const description = article.description[language] || article.description.en;
    return {
      title,
      description,
      openGraph: { title, description, type: "article" },
    };
  } catch {
    return {};
  }
}

async function ArticleContent({ params }: Props) {
  const { title: slug } = await params;
  return <BlogDetails slug={slug} />;
}

export default function BlogDetailsPage({ params }: Props) {
  return (
    <main>
      <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
        <ArticleContent params={params} />
      </Suspense>
    </main>
  );
}
