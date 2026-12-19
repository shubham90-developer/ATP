import type { Metadata } from "next";
import { cookies } from "next/headers";
import type { IWhyAtpContent } from "@/store/why-atpApi";
import TopBanner from "./components/TopBanner";
import WhyATP from "./components/WhyATP";
import Counter from "../about/components/Counter";
import WhoServe from "../about/components/WhoServe";
import Awards from "../pages/Awards";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const language =
      (await cookies()).get("atp_language")?.value === "ar" ? "ar" : "en";
    const baseUrl = (
      process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:5000/v1/api"
    ).replace(/\/+$/, "");

    const response = await fetch(`${baseUrl}/why-atp/section`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return {};

    const result: { data?: IWhyAtpContent } = await response.json();
    const seo = result.data?.seo;
    if (!seo) return {};

    return {
      title: seo.title[language],
      description: seo.description[language],
      keywords: seo.keywords[language],
      openGraph: {
        title: seo.openGraph.title[language],
        description: seo.openGraph.description[language],
        type: seo.openGraph.type,
      },
    };
  } catch {
    return {};
  }
}

// Counter, WhoServe and Awards reuse their existing About Us API integration.
export default function WhyATPPage() {
  return (
    <main>
      <TopBanner />
      <WhyATP />
      <Counter />
      <WhoServe />
      <Awards />
    </main>
  );
}
