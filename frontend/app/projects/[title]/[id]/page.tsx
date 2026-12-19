import { Metadata } from "next";
import React from "react";
import ProjectDetails from "./components/ProjectDetails";
import TopBanner from "./components/TopBanner";
import EnquiryForm from "@/app/pages/EnquiryForm";
import Amenities from "./components/Amenities";
import NumberOfUnits from "./components/NumberOfUnits";
import AvalibleUints from "./components/AvalibleUints";
import Testimonials from "./components/Testimonials";

import { cookies } from "next/headers";
import type { IProject } from "@/store/projectsApi";
import { ProjectsBoundary } from "@/app/projects/lib/useProjectsContent";

type Props = { params: Promise<{ title: string; id: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title } = await params;
  const slug = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  try {
    const language =
      (await cookies()).get("atp_language")?.value === "ar" ? "ar" : "en";
    const base = (
      process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:5000/v1/api"
    ).replace(/\/+$/, "");
    const response = await fetch(
      base + "/projects/" + encodeURIComponent(slug),
      { cache: "no-store", signal: AbortSignal.timeout(5000) },
    );
    if (!response.ok) return {};
    const body: { data?: IProject } = await response.json();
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

const ProjectDetailsPage = async ({ params }: Props) => {
  const { title } = await params;
  return (
    <main>
      <ProjectsBoundary slug={title} key={title}>
        <TopBanner />
        <ProjectDetails />
        <EnquiryForm />
        <Amenities />
        <NumberOfUnits />
        <AvalibleUints />
        <Testimonials />
      </ProjectsBoundary>
    </main>
  );
};

export default ProjectDetailsPage;
