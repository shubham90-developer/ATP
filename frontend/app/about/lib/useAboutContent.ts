"use client";

import {
  createContext,
  createElement,
  useContext,
  type ReactNode,
  type ComponentType,
} from "react";

import {
  useGetAboutUsQuery,
  type IAboutContent,
  type ILocalizedMedia,
  type ILocalizedString,
} from "@/store/aboutUsApi";

import { useLanguage } from "@/app/components/LanguageToggle";

import {
  LuCompass,
  LuDiamond,
  LuHandshake,
  LuShield,
  LuLanguages,
} from "react-icons/lu";

import { FiAward, FiMapPin, FiHome } from "react-icons/fi";

const icons = {
  LuCompass,
  LuDiamond,
  LuHandshake,
  LuShield,
  LuLanguages,
  FiAward,
  FiMapPin,
  FiHome,
};

export const aboutIcon = (name: string | undefined) =>
  name && Object.prototype.hasOwnProperty.call(icons, name)
    ? icons[name as keyof typeof icons]
    : LuDiamond;

const AboutContext = createContext<IAboutContent | null>(null);

function AboutContentRequest({ children }: { children: ReactNode }) {
  const language = useLanguage();

  const { data, isLoading, isFetching, isError, refetch } = useGetAboutUsQuery(
    undefined,
    {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    },
  );

  if (!data) {
    if (isLoading || isFetching) {
      return createElement(
        "div",
        {
          className: "py-16 text-center",
          role: "status",
        },
        language === "ar" ? "جارٍ تحميل المحتوى..." : "Loading content...",
      );
    }

    return createElement(
      "div",
      {
        className: "py-16 text-center",
        role: "alert",
      },
      createElement(
        "p",
        null,
        isError
          ? language === "ar"
            ? "تعذر تحميل المحتوى"
            : "Failed to load content"
          : language === "ar"
            ? "المحتوى غير متاح"
            : "Content unavailable",
      ),
      createElement(
        "button",
        {
          type: "button",
          className: "mt-4 rounded-full bg-[#290c69] px-6 py-2 text-white",
          onClick: () => refetch(),
        },
        language === "ar" ? "إعادة المحاولة" : "Try Again",
      ),
    );
  }

  return createElement(AboutContext.Provider, { value: data }, children);
}

export function AboutContentBoundary({ children }: { children: ReactNode }) {
  const existing = useContext(AboutContext);

  if (existing) {
    return createElement(AboutContext.Provider, { value: existing }, children);
  }

  return createElement(AboutContentRequest, { children });
}

export function withAboutContent(Component: ComponentType) {
  function ConnectedComponent() {
    return createElement(AboutContentBoundary, {
      children: createElement(Component),
    });
  }

  return ConnectedComponent;
}

export function useAboutContent() {
  const content = useContext(AboutContext);
  const language = useLanguage();

  if (!content) {
    throw new Error("useAboutContent must be used inside AboutContentBoundary");
  }

  const t = (value: ILocalizedString | undefined) => value?.[language] ?? "";

  const images = (value: ILocalizedMedia | undefined) =>
    (value?.[language] ?? [])
      .filter((item) => !!item.url)
      .map((item) => item.url);

  const img = (value: ILocalizedMedia | undefined) => images(value)[0] ?? "";

  const ui = (en: string, ar: string) => (language === "ar" ? ar : en);

  return {
    content,
    t,
    img,
    images,
    ui,
    language,
  };
}
