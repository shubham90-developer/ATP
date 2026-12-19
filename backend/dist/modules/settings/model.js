"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SiteSettingsModel = void 0;
const mongoose_1 = require("mongoose");
const default_1 = require("./default");
const copy = (value) => structuredClone(value);
const localized = new mongoose_1.Schema({
    en: { type: String, trim: true, default: "" },
    ar: { type: String, trim: true, default: "" },
}, { _id: false });
const media = new mongoose_1.Schema({
    url: { type: String, default: "" },
    publicId: { type: String, default: "" },
}, { _id: false });
const footerLink = new mongoose_1.Schema({
    label: { type: localized, required: true },
    href: { type: String, trim: true, required: true },
}, { _id: false });
const footerColumn = new mongoose_1.Schema({
    title: { type: localized, required: true },
    links: { type: [footerLink], default: () => [] },
}, { _id: false });
const schema = new mongoose_1.Schema({
    singleton: {
        type: String,
        unique: true,
        immutable: true,
        default: default_1.SITE_SETTINGS_ID,
    },
    companyName: { type: localized, default: () => copy(default_1.DEFAULT_SITE_SETTINGS.companyName) },
    tagline: { type: localized, default: () => copy(default_1.DEFAULT_SITE_SETTINGS.tagline) },
    address: { type: localized, default: () => copy(default_1.DEFAULT_SITE_SETTINGS.address) },
    officeHours: { type: localized, default: () => copy(default_1.DEFAULT_SITE_SETTINGS.officeHours) },
    footerDescription: {
        type: localized,
        default: () => copy(default_1.DEFAULT_SITE_SETTINGS.footerDescription),
    },
    copyright: { type: localized, default: () => copy(default_1.DEFAULT_SITE_SETTINGS.copyright) },
    footerQuickLinksTitle: {
        type: localized,
        default: () => copy(default_1.DEFAULT_SITE_SETTINGS.footerQuickLinksTitle),
    },
    footerServicesTitle: {
        type: localized,
        default: () => copy(default_1.DEFAULT_SITE_SETTINGS.footerServicesTitle),
    },
    footerContactTitle: {
        type: localized,
        default: () => copy(default_1.DEFAULT_SITE_SETTINGS.footerContactTitle),
    },
    headerFollowTitle: {
        type: localized,
        default: () => copy(default_1.DEFAULT_SITE_SETTINGS.headerFollowTitle),
    },
    whatsappCta: { type: localized, default: () => copy(default_1.DEFAULT_SITE_SETTINGS.whatsappCta) },
    footerColumns: {
        type: [footerColumn],
        default: () => copy(default_1.DEFAULT_SITE_SETTINGS.footerColumns),
    },
    footerAddressHref: { type: String, default: default_1.DEFAULT_SITE_SETTINGS.footerAddressHref },
    footerLegalLinks: {
        type: [footerLink],
        default: () => copy(default_1.DEFAULT_SITE_SETTINGS.footerLegalLinks),
    },
    phone: { type: String, default: default_1.DEFAULT_SITE_SETTINGS.phone },
    alternatePhone: { type: String, default: default_1.DEFAULT_SITE_SETTINGS.alternatePhone },
    email: { type: String, default: default_1.DEFAULT_SITE_SETTINGS.email },
    whatsapp: { type: String, default: default_1.DEFAULT_SITE_SETTINGS.whatsapp },
    googleMapsUrl: { type: String, default: default_1.DEFAULT_SITE_SETTINGS.googleMapsUrl },
    mapEmbedUrl: { type: String, default: default_1.DEFAULT_SITE_SETTINGS.mapEmbedUrl },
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
            label: { type: String, default: default_1.DEFAULT_SITE_SETTINGS.propertyPortals.bayut.label },
            href: { type: String, default: default_1.DEFAULT_SITE_SETTINGS.propertyPortals.bayut.href },
            logo: {
                type: media,
                default: () => copy(default_1.DEFAULT_SITE_SETTINGS.propertyPortals.bayut.logo),
            },
        },
        dubizzle: {
            label: { type: String, default: default_1.DEFAULT_SITE_SETTINGS.propertyPortals.dubizzle.label },
            href: { type: String, default: default_1.DEFAULT_SITE_SETTINGS.propertyPortals.dubizzle.href },
            logo: {
                type: media,
                default: () => copy(default_1.DEFAULT_SITE_SETTINGS.propertyPortals.dubizzle.logo),
            },
        },
    },
    logo: { type: media, default: () => copy(default_1.DEFAULT_SITE_SETTINGS.logo) },
    footerLogo: { type: media, default: () => copy(default_1.DEFAULT_SITE_SETTINGS.footerLogo) },
    favicon: { type: media, default: () => copy(default_1.DEFAULT_SITE_SETTINGS.favicon) },
}, { timestamps: true });
// Keep the original model name and collection; do not delete existing settings.
exports.SiteSettingsModel = (0, mongoose_1.model)("SiteSettings", schema);
