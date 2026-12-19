"use client";

import {
  createContext,
  createElement,
  useContext,
  type ComponentType,
  type ReactNode,
} from "react";
import { useLanguage } from "@/app/components/LanguageToggle";
import {
  useGetProjectsQuery,
  type IProjectsPage,
  type IProject,
  type ILocalizedString,
  type ILocalizedMedia,
} from "@/store/projectsApi";

const Context = createContext<{
  page: IProjectsPage;
  project?: IProject;
} | null>(null);
export function useProjectLanguage() {
  const language = useLanguage();
  const t = (value?: ILocalizedString) => value?.[language] ?? "";
  const img = (value?: ILocalizedMedia) => value?.[language]?.url ?? "";
  const ui = (en: string, ar: string) => (language === "ar" ? ar : en);
  return { language, t, img, ui };
}
export const projectHref = (project: Pick<IProject, "slug" | "id">) =>
  `/projects/${encodeURIComponent(project.slug)}/${encodeURIComponent(project.id)}`;
export const normalizeProjectSlug = (title: string) =>
  title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function ProjectsBoundary({
  children,
  slug,
}: {
  children: ReactNode;
  slug?: string;
}) {
  const { ui } = useProjectLanguage();
  const { data, isLoading, isFetching, isError, refetch } = useGetProjectsQuery(
    undefined,
    {
      refetchOnMountOrArgChange: 30,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    },
  );
  if (!data) {
    if (isLoading || isFetching)
      return createElement(
        "p",
        { role: "status", className: "py-16 text-center" },
        ui("Loading projects...", "جارٍ تحميل المشاريع..."),
      );
    return createElement(
      "div",
      { role: "alert", className: "py-16 text-center" },
      createElement(
        "p",
        null,
        isError
          ? ui("Unable to load projects.", "تعذر تحميل المشاريع.")
          : ui("Projects unavailable.", "المشاريع غير متاحة."),
      ),
      createElement(
        "button",
        {
          type: "button",
          className: "mt-4 rounded-full bg-[#290c69] px-6 py-2 text-white",
          onClick: () => {
            void refetch();
          },
        },
        ui("Try again", "حاول مرة أخرى"),
      ),
    );
  }
  // Original Navbar IDs disagreed with listing IDs. The immutable canonical
  // slug resolves legacy links safely; never show a different project's ID data.
  const project =
    slug === undefined
      ? undefined
      : data.projects.find((p) => p.slug === normalizeProjectSlug(slug));
  if (slug !== undefined && !project)
    return createElement(
      "div",
      { className: "py-16 text-center" },
      createElement("p", null, ui("Project not found.", "المشروع غير موجود.")),
      createElement(
        "a",
        { href: "/projects", className: "mt-3 inline-block underline" },
        ui("View all projects", "عرض جميع المشاريع"),
      ),
    );
  return createElement(
    Context.Provider,
    { value: { page: data, project } },
    children,
  );
}

export function withProjectsContent(Component: ComponentType) {
  function ConnectedSection() {
    const context = useContext(Context);
    return context
      ? createElement(Component)
      : createElement(ProjectsBoundary, { children: createElement(Component) });
  }
  return ConnectedSection;
}

export function useProjectsContent() {
  const context = useContext(Context);
  const localization = useProjectLanguage();
  if (!context)
    throw new Error(
      "Projects content must be rendered within ProjectsBoundary",
    );
  return { ...context.page, project: context.project, ...localization };
}
export function useProjectContent() {
  const content = useProjectsContent();
  if (!content.project)
    throw new Error("Project details require ProjectsBoundary with a slug");
  return { ...content, project: content.project };
}
