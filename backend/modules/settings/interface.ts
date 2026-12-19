export type Localized = { en: string; ar: string };
export type Media = { url: string; publicId: string };

export interface FooterLink {
  label: Localized;
  href: string;
}

export interface FooterColumn {
  title: Localized;
  links: FooterLink[];
}

export interface PropertyPortal {
  label: string;
  href: string;
  logo: Media;
}

export interface SiteSettings {
  singleton: string;
  companyName: Localized;
  tagline: Localized;
  address: Localized;
  officeHours: Localized;
  footerDescription: Localized;
  copyright: Localized;

  // Kept for compatibility with the existing admin settings API.
  footerQuickLinksTitle: Localized;
  footerServicesTitle: Localized;
  footerContactTitle: Localized;
  headerFollowTitle: Localized;
  whatsappCta: Localized;

  // The first three footer columns, office address link and legal links.
  footerColumns: FooterColumn[];
  footerAddressHref: string;
  footerLegalLinks: FooterLink[];

  phone: string;
  alternatePhone: string;
  email: string;
  whatsapp: string;
  googleMapsUrl: string;
  mapEmbedUrl: string;

  socials: {
    facebook: string;
    instagram: string;
    tiktok: string;
    threads: string;
    youtube: string;
    linkedin: string;
    x: string;
  };

  propertyPortals: {
    bayut: PropertyPortal;
    dubizzle: PropertyPortal;
  };

  // Separate images for the navbar, footer and favicon.
  logo: Media;
  footerLogo: Media;
  favicon: Media;
}
