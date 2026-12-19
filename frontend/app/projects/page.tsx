import { Metadata } from "next";
import React from "react";
import TopBanner from "./components/TopBanner";
import Projects from "./components/Projects";

import { cookies } from "next/headers";
import type { IProjectsSection } from "@/store/projectsApi";
import { ProjectsBoundary } from "@/app/projects/lib/useProjectsContent";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const language =
      (await cookies()).get("atp_language")?.value === "ar" ? "ar" : "en";
    const base = (
      process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:5000/v1/api"
    ).replace(/\/+$/, "");
    const response = await fetch(base + "/projects/section", {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return {};
    const body: { data?: IProjectsSection } = await response.json();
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

const ProjectsPage = () => {
  return (
    <main>
      <ProjectsBoundary>
        <TopBanner />
        <Projects />
      </ProjectsBoundary>
    </main>
  );
};

export default ProjectsPage;
