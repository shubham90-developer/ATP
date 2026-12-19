"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect } from "react";
import Link from "next/link";
import { useLanguage } from "./LanguageToggle";
import {
  DEFAULT_SITE_SETTINGS,
  safeSiteHref,
  settingsLogo,
  settingsText,
  siteSettingsQueryOptions,
  useGetSiteSettingsQuery,
} from "@/store/siteSettingApi";

interface LogoProps {
  manageFavicon?: boolean;
}

const Logo = ({ manageFavicon = false }: LogoProps) => {
  const language = useLanguage();
  const { data } = useGetSiteSettingsQuery(undefined, siteSettingsQueryOptions);
  const settings = data ?? DEFAULT_SITE_SETTINGS;
  const src = settingsLogo(settings, language);
  const alt = settingsText(settings.companyName, language) || "Al Tharwaneya";
  const fallbackLogo = DEFAULT_SITE_SETTINGS.logo.url;

  // Manage the favicon once, from the navbar's Logo instance. Leave the
  // default favicon intact until an admin uploads one.
  const favicon = safeSiteHref(data?.favicon?.url);
  useEffect(() => {
    if (!manageFavicon || !favicon) return;

    const existing = Array.from(
      document.head.querySelectorAll<HTMLLinkElement>(
        'link[rel="icon"], link[rel="shortcut icon"]',
      ),
    );

    if (existing.length === 0) {
      const icon = document.createElement("link");
      icon.rel = "icon";
      icon.href = favicon;
      document.head.appendChild(icon);
      return () => icon.remove();
    }

    const previous = existing.map((icon) => ({
      icon,
      href: icon.getAttribute("href"),
      type: icon.getAttribute("type"),
      sizes: icon.getAttribute("sizes"),
    }));
    existing.forEach((icon) => {
      icon.href = favicon;
      // Old ICO type/sizes may be incorrect for uploaded PNG or WebP.
      icon.removeAttribute("type");
      icon.removeAttribute("sizes");
    });

    return () => {
      previous.forEach(({ icon, href, type, sizes }) => {
        for (const [key, value] of [
          ["href", href],
          ["type", type],
          ["sizes", sizes],
        ] as const) {
          if (value === null) icon.removeAttribute(key);
          else icon.setAttribute(key, value);
        }
      });
    };
  }, [favicon, manageFavicon]);

  return (
    <Link href="/" className="inline-flex items-center">
      {/* A plain img supports uploaded Cloudinary URLs without a Next.js
          remotePatterns configuration change. Existing navbar sizing remains. */}
      <img
        key={src}
        src={src}
        alt={alt}
        width={150}
        height={100}
        className="h-18 w-auto object-contain"
        onError={(event) => {
          if (event.currentTarget.getAttribute("src") !== fallbackLogo) {
            event.currentTarget.src = fallbackLogo;
          }
        }}
      />
    </Link>
  );
};

export default Logo;
