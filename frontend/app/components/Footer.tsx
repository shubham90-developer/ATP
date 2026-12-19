"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import type { ReactNode } from "react";
import { Manrope } from "next/font/google";
import {
  FaFacebookF,
  FaInstagram,
  FaThreads,
  FaTiktok,
  FaYoutube,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import { FiMail, FiPhone } from "react-icons/fi";
import Logo from "./Logo";
import { useLanguage } from "./LanguageToggle";
import {
  DEFAULT_SITE_SETTINGS,
  safeExternalUrl,
  safeSiteHref,
  settingsPhoneHref,
  settingsText,
  siteSettingsQueryOptions,
  useGetSiteSettingsQuery,
  type SiteSettings,
} from "@/store/siteSettingApi";

const manrope = Manrope({ subsets: ["latin"] });

const socialFields = [
  { key: "facebook", label: "Facebook", icon: FaFacebookF },
  { key: "instagram", label: "Instagram", icon: FaInstagram },
  { key: "tiktok", label: "TikTok", icon: FaTiktok },
  { key: "threads", label: "Threads", icon: FaThreads },
  { key: "youtube", label: "YouTube", icon: FaYoutube },
  { key: "linkedin", label: "LinkedIn", icon: FaLinkedinIn },
  { key: "x", label: "X", icon: FaXTwitter },
] as const satisfies ReadonlyArray<{
  key: keyof SiteSettings["socials"];
  label: string;
  icon: typeof FaFacebookF;
}>;

const socialLink =
  "flex h-8 items-center justify-center transition-opacity hover:opacity-70";
const footerTextLink =
  "text-[13px] text-white/75 transition-colors hover:text-white";

// New or edited links can point to internal pages or external URLs.
// Invalid or empty links are not exposed as clickable navigation.
function FooterLink({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  const target = safeSiteHref(href);
  if (!target) return <span className={className}>{children}</span>;
  if (target.startsWith("/")) {
    return (
      <Link href={target} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={target}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
    </a>
  );
}

const Footer = () => {
  const language = useLanguage();
  const { data } = useGetSiteSettingsQuery(undefined, siteSettingsQueryOptions);

  // Keep the footer visible if the API is loading or temporarily unavailable.
  // As soon as GET /settings succeeds, all current content comes from the API.
  const settings = data ?? DEFAULT_SITE_SETTINGS;
  const t = (value: Parameters<typeof settingsText>[0]) =>
    settingsText(value, language);

  const description = t(settings.footerDescription);
  const address = t(settings.address);
  const addressTitle = t(settings.footerContactTitle);
  const copyright = t(settings.copyright);

  const email = settings.email?.trim() || "";
  const emailHref = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)
    ? "mailto:" + email
    : undefined;

  const phones = [...new Set([settings.phone, settings.alternatePhone])]
    .filter(
      (phone): phone is string =>
        typeof phone === "string" && Boolean(phone.trim()),
    )
    .map((phone) => ({ phone, href: settingsPhoneHref(phone) }))
    .filter((item) => Boolean(item.href));

  const socials = socialFields.flatMap((item) => {
    const href = safeExternalUrl(settings.socials[item.key]);
    return href ? [{ ...item, href }] : [];
  });

  const portals = (["bayut", "dubizzle"] as const).flatMap((key) => {
    const portal = settings.propertyPortals[key];
    if (!portal) return [];
    const logo = safeSiteHref(portal.logo?.url);
    const href = safeExternalUrl(portal.href);
    return logo || href ? [{ key, label: portal.label, logo, href }] : [];
  });

  const columns = settings.footerColumns;
  const legalLinks = settings.footerLegalLinks;

  // Retain the original five-column desktop footer. If the admin creates more
  // columns they wrap naturally, and empty configured columns are safe.
  return (
    <footer
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10 pb-0 lg:pb-0`}
    >
      <div className="bg-linear-to-b from-[#290c69] to-[#10052e] px-6 pb-14 pt-14 text-white sm:px-10 lg:px-13 lg:pb-15 lg:pt-16">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 lg:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-4 lg:col-span-1 lg:pr-4">
            <Logo />
            {description && (
              <p className="mt-5 max-w-65 text-sm leading-relaxed text-white/70">
                {description}
              </p>
            )}

            {(socials.length > 0 || portals.length > 0) && (
              <ul className="mt-5 flex w-full max-w-95 flex-wrap items-center divide-x divide-gray-200 rounded-2xl bg-white px-1 py-2.5 shadow-[0_8px_20px_rgba(0,0,0,0.15)]">
                {socials.map(({ key, label, icon: Icon, href }) => (
                  <li key={key} className="min-w-9 flex-[1_1_0]">
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className={`${socialLink} w-full text-[17px] text-[#290c69]`}
                    >
                      <Icon aria-hidden="true" />
                    </a>
                  </li>
                ))}

                {portals.map(({ key, label, logo, href }) => {
                  const portalContent = logo ? (
                    <img
                      src={logo}
                      alt={label}
                      className="max-h-5 w-full object-contain"
                    />
                  ) : (
                    <span className="text-xs font-semibold text-[#290c69]">
                      {label}
                    </span>
                  );

                  return (
                    <li key={key} className="min-w-20 flex-[1.9_1_0]">
                      {href ? (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={label}
                          className={`${socialLink} w-full px-1.5`}
                        >
                          {portalContent}
                        </a>
                      ) : (
                        <span className={`${socialLink} w-full px-1.5`}>
                          {portalContent}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {columns.map((column, columnIndex) => (
            <nav key={columnIndex} aria-label={t(column.title)}>
              <h3 className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/80">
                {t(column.title)}
              </h3>
              <ul className="mt-5 space-y-3">
                {column.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <FooterLink href={link.href} className={footerTextLink}>
                      {t(link.label)}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {(addressTitle || address) && (
            <nav
              aria-label={
                addressTitle || (language === "ar" ? "العنوان" : "Address")
              }
            >
              {addressTitle && (
                <h3 className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-white/80">
                  {addressTitle}
                </h3>
              )}
              {address && (
                <div className="mt-5 text-[13px] text-white/75">
                  <FooterLink
                    href={settings.footerAddressHref}
                    className={footerTextLink}
                  >
                    {address}
                  </FooterLink>
                </div>
              )}
            </nav>
          )}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-white/70">
            {copyright && (
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/60">
                {copyright}
              </p>
            )}

            {emailHref && (
              <a
                href={emailHref}
                dir="ltr"
                className="flex items-center gap-2 transition-colors hover:text-white"
              >
                <FiMail aria-hidden="true" className="shrink-0 text-sm" />
                {email}
              </a>
            )}

            {phones.map(({ phone, href }) => (
              <a
                key={phone}
                href={href}
                dir="ltr"
                className="flex items-center gap-2 transition-colors hover:text-white"
              >
                <FiPhone aria-hidden="true" className="shrink-0 text-sm" />
                {phone}
              </a>
            ))}
          </div>

          <ul className="flex flex-wrap gap-5 text-[11px] font-semibold tracking-[0.08em] text-white/60">
            {legalLinks.map((link, index) => (
              <li key={index}>
                <FooterLink
                  href={link.href}
                  className="transition-colors hover:text-white"
                >
                  {t(link.label)}
                </FooterLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
