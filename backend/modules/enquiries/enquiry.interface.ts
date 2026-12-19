export const enquiryStatuses = [
  "new",
  "contacted",
  "in_progress",
  "closed",
] as const;
export const enquirySources = [
  "general",
  "home",
  "project",
  "location",
  "service",
  "contact",
  "quote",
] as const;
export const standardEnquirySources = [
  "general",
  "home",
  "project",
  "location",
  "service",
] as const;
export const contactMethods = ["email", "phone", "whatsapp"] as const;

export type EnquiryStatus = (typeof enquiryStatuses)[number];
export type EnquirySource = (typeof enquirySources)[number];
export type ContactMethod = (typeof contactMethods)[number];
export type Language = "en" | "ar";
export type ILocalizedString = Record<Language, string>;

export interface IEnquiry {
  name: string;
  companyName: string;
  email: string;
  countryCode: string;
  mobile: string;
  phone: string;
  service: string;
  requirements: string;
  source: EnquirySource;
  preferredContact: ContactMethod | "unspecified";
  language: Language;
  status: EnquiryStatus;
  adminNotes: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IContactField {
  label: ILocalizedString;
  placeholder: ILocalizedString;
}

export interface IContactContent {
  banner: {
    badge: ILocalizedString;
    title: ILocalizedString;
    highlightedTitle: ILocalizedString;
    description: ILocalizedString;
  };
  form: {
    fields: Record<"name" | "email" | "phone" | "message", IContactField>;
    methodLabel: ILocalizedString;
    methods: Record<ContactMethod, ILocalizedString>;
    submitLabel: ILocalizedString;
    sendingLabel: ILocalizedString;
    successMessage: ILocalizedString;
    errorMessage: ILocalizedString;
  };
  directLines: {
    title: ILocalizedString;
    labels: Record<
      "email" | "phone" | "whatsapp" | "office" | "hours",
      ILocalizedString
    >;
    email: string;
    phone: string;
    whatsapp: string;
    address: ILocalizedString;
    officeHours: ILocalizedString;
    googleMapsUrl: string;
  };
}

export const CONTACT_CONTENT_ID = "contact";
