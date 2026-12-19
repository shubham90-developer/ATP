import { Schema, model } from "mongoose";
import type {
  FooterColumn,
  FooterLink,
  Localized,
  Media,
  SiteSettings,
} from "./interface";
import { DEFAULT_SITE_SETTINGS as d, SITE_SETTINGS_ID } from "./default";

const copy = <T>(value: T): T => structuredClone(value);

const localized = new Schema<Localized>(
  {
    en: { type: String, trim: true, default: "" },
    ar: { type: String, trim: true, default: "" },
  },
  { _id: false },
);

const media = new Schema<Media>(
  {
    url: { type: String, default: "" },
    publicId: { type: String, default: "" },
  },
  { _id: false },
);

const footerLink = new Schema<FooterLink>(
  {
    label: { type: localized, required: true },
    href: { type: String, trim: true, required: true },
  },
  { _id: false },
);

const footerColumn = new Schema<FooterColumn>(
  {
    title: { type: localized, required: true },
    links: { type: [footerLink], default: () => [] },
  },
  { _id: false },
);

const schema = new Schema<SiteSettings>(
  {
    singleton: {
      type: String,
      unique: true,
      immutable: true,
      default: SITE_SETTINGS_ID,
    },
    companyName: { type: localized, default: () => copy(d.companyName) },
    tagline: { type: localized, default: () => copy(d.tagline) },
    address: { type: localized, default: () => copy(d.address) },
    officeHours: { type: localized, default: () => copy(d.officeHours) },
    footerDescription: {
      type: localized,
      default: () => copy(d.footerDescription),
    },
    copyright: { type: localized, default: () => copy(d.copyright) },
    footerQuickLinksTitle: {
      type: localized,
      default: () => copy(d.footerQuickLinksTitle),
    },
    footerServicesTitle: {
      type: localized,
      default: () => copy(d.footerServicesTitle),
    },
    footerContactTitle: {
      type: localized,
      default: () => copy(d.footerContactTitle),
    },
    headerFollowTitle: {
      type: localized,
      default: () => copy(d.headerFollowTitle),
    },
    whatsappCta: { type: localized, default: () => copy(d.whatsappCta) },

    footerColumns: {
      type: [footerColumn],
      default: () => copy(d.footerColumns),
    },
    footerAddressHref: { type: String, default: d.footerAddressHref },
    footerLegalLinks: {
      type: [footerLink],
      default: () => copy(d.footerLegalLinks),
    },

    phone: { type: String, default: d.phone },
    alternatePhone: { type: String, default: d.alternatePhone },
    email: { type: String, default: d.email },
    whatsapp: { type: String, default: d.whatsapp },
    googleMapsUrl: { type: String, default: d.googleMapsUrl },
    mapEmbedUrl: { type: String, default: d.mapEmbedUrl },

    socials: {
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      tiktok: { type: String, default: "" },
      threads: { type: String, default: "" },
      youtube: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      x: { type: String, default: "" },
    },

    propertyPortals: {
      bayut: {
        label: { type: String, default: d.propertyPortals.bayut.label },
        href: { type: String, default: d.propertyPortals.bayut.href },
        logo: {
          type: media,
          default: () => copy(d.propertyPortals.bayut.logo),
        },
      },
      dubizzle: {
        label: { type: String, default: d.propertyPortals.dubizzle.label },
        href: { type: String, default: d.propertyPortals.dubizzle.href },
        logo: {
          type: media,
          default: () => copy(d.propertyPortals.dubizzle.logo),
        },
      },
    },

    logo: { type: media, default: () => copy(d.logo) },
    footerLogo: { type: media, default: () => copy(d.footerLogo) },
    favicon: { type: media, default: () => copy(d.favicon) },
  },
  { timestamps: true },
);

// Keep the original model name and collection; do not delete existing settings.
export const SiteSettingsModel = model<SiteSettings>("SiteSettings", schema);
