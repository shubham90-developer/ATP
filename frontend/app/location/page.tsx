import type { Metadata } from "next";
import { cookies } from "next/headers";
import type { ILocationContent } from "@/store/locationApi";
import TopBanner from "./components/TopBanner";
import GlobalFootprint from "../about/components/GlobalFootprint";
import QuoteSection from "../about/components/QuoteSection";
import Faq from "../about/components/Faq";
import CurrentServices from "../pages/CurrentServices";
import EnquiryForm from "../pages/EnquiryForm";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const language =
      (await cookies()).get("atp_language")?.value === "ar" ? "ar" : "en";
    const baseUrl = (
      process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:5000/v1/api"
    ).replace(/\/+$/, "");

    const response = await fetch(`${baseUrl}/location/section`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return {};

    const result: { data?: ILocationContent } = await response.json();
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

// The shared components already fetch their data through their existing
// About Us, Projects and Services content wrappers. No duplicated queries/data.
export default function LocationPage() {
  return (
    <main>
      <TopBanner />
      <GlobalFootprint />
      <EnquiryForm />
      <CurrentServices />
      <QuoteSection />
      <Faq />
    </main>
  );
}
