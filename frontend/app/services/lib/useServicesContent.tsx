"use client";

import {
  createContext,
  createElement,
  useContext,
  type ReactNode,
  type ComponentType,
} from "react";
import { useLanguage } from "@/app/components/LanguageToggle";
import {
  useGetServicesQuery,
  type IServicesPage,
  type IService,
  type ILocalizedString,
  type ILocalizedMedia,
} from "@/store/servicesApi";

const ContentContext = createContext<{
  page: IServicesPage;
  service?: IService;
} | null>(null);

// Use the website's existing language toggle without requesting content twice.
export function useServiceLanguage() {
  const language = useLanguage();
  const t = (value?: ILocalizedString) => value?.[language] ?? "";
  const img = (value?: ILocalizedMedia) => value?.[language]?.url ?? "";
  const ui = (en: string, ar: string) => (language === "ar" ? ar : en);
  return { language, t, img, ui };
}
export const serviceHref = (slug: string) =>
  `/services/${encodeURIComponent(slug)}`;
const normalizeSlug = (slug: string) =>
  slug.trim().toLowerCase().replace(/\s+/g, "-");

export function ServicesBoundary({
  children,
  slug,
}: {
  children: ReactNode;
  slug?: string;
}) {
  const { ui } = useServiceLanguage();
  const { data, isLoading, isFetching, isError, refetch } = useGetServicesQuery(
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
        ui("Loading services...", "جارٍ تحميل الخدمات..."),
      );
    return createElement(
      "div",
      { role: "alert", className: "py-16 text-center" },
      createElement(
        "p",
        null,
        isError
          ? ui("Unable to load services.", "تعذر تحميل الخدمات.")
          : ui("Services unavailable.", "الخدمات غير متاحة."),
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

  const service =
    slug === undefined
      ? undefined
      : data.services.find((item) => item.slug === normalizeSlug(slug));
  if (slug !== undefined && !service)
    return createElement(
      "div",
      { className: "py-16 text-center" },
      createElement("p", null, ui("Service not found.", "الخدمة غير موجودة.")),
      createElement(
        "a",
        { href: "/services", className: "mt-3 inline-block underline" },
        ui("View all services", "عرض جميع الخدمات"),
      ),
    );

  return createElement(
    ContentContext.Provider,
    { value: { page: data, service } },
    children,
  );
}

// Homepage section can run independently; no hardcoded data or fallback content.
export function withServicesContent(Component: ComponentType) {
  function ConnectedSection() {
    return createElement(ServicesBoundary, {
      children: createElement(Component),
    });
  }
  return ConnectedSection;
}
export function useServicesContent() {
  const context = useContext(ContentContext);
  const localization = useServiceLanguage();
  if (!context)
    throw new Error(
      "Services content must be rendered within ServicesBoundary",
    );
  return { ...context.page, ...localization };
}
export function useServiceContent() {
  const context = useContext(ContentContext);
  const localization = useServiceLanguage();
  if (!context?.service)
    throw new Error(
      "Service details must be rendered within ServicesBoundary with a slug",
    );
  return { ...context.page, service: context.service, ...localization };
}
