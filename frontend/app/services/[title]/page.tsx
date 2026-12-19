import type { Metadata } from "next";
import { cookies } from "next/headers";
import type { IService } from "@/store/servicesApi";
import { ServicesBoundary } from "../lib/useServicesContent";
import TopBanner from "./components/TopBanner";
import ServicesDetails from "./components/ServicesDetails";
import EnquiryForm from "./components/EnquiryForm";
import Whathelps from "./components/Whathelps";
import HowItWorks from "./components/HowItWorks";
import Faq from "./components/Faq";

type Props = { params: Promise<{ title: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title } = await params;
  try {
    const language =
      (await cookies()).get("atp_language")?.value === "ar" ? "ar" : "en";
    const base = (
      process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:5000/v1/api"
    ).replace(/\/+$/, "");
    const response = await fetch(
      base + "/services/" + encodeURIComponent(title),
      { cache: "no-store", signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok) return {};
    const body: { data?: IService } = await response.json();
    const seo = body.data?.seo;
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

export default async function ServicesDetailsPage({ params }: Props) {
  const { title } = await params;
  return (
    <main>
      <ServicesBoundary slug={title} key={title}>
        <TopBanner />
        <ServicesDetails />
        <EnquiryForm />
        <Whathelps />
        <HowItWorks />
        <Faq />
      </ServicesBoundary>
    </main>
  );
}
