import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const standardEnquirySources = [
  "general",
  "home",
  "project",
  "location",
  "service",
] as const;
export const contactMethods = ["email", "phone", "whatsapp"] as const;

export type ContactMethod = (typeof contactMethods)[number];
export type Language = "en" | "ar";
export type ILocalizedString = Record<Language, string>;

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

export type StandardEnquirySource = (typeof standardEnquirySources)[number];
export type ContactEnquirySource = "contact" | "quote";

interface BasicEnquiryInput {
  name: string;
  companyName?: string;
  email: string;
  language?: Language;
}

export interface StandardEnquiryInput extends BasicEnquiryInput {
  source?: StandardEnquirySource;
  countryCode?: string;
  mobile: string;
  service: string;
  requirements: string;
}

export interface ContactEnquiryInput extends BasicEnquiryInput {
  source: ContactEnquirySource;
  phone?: string;
  message: string;
  preferredContact?: ContactMethod;
}

export type EnquiryInput = StandardEnquiryInput | ContactEnquiryInput;

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

const baseUrl = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api"
).replace(/\/+$/, "");

export const enquiriesApi = createApi({
  reducerPath: "enquiriesApi",
  baseQuery: fetchBaseQuery({ baseUrl }),
  endpoints: (builder) => ({
    getContactContent: builder.query<IContactContent, void>({
      query: () => "/contact-content",
      transformResponse: (response: ApiResponse<IContactContent>) =>
        response.data,
    }),
    submitEnquiry: builder.mutation<{ _id: string }, EnquiryInput>({
      query: (body) => ({
        url: "/enquiries",
        method: "POST",
        body,
      }),
      transformResponse: (response: ApiResponse<{ _id: string }>) =>
        response.data,
    }),
  }),
});

export const { useGetContactContentQuery, useSubmitEnquiryMutation } =
  enquiriesApi;

export const contactQueryOptions = {
  refetchOnMountOrArgChange: 30,
  refetchOnFocus: true,
  refetchOnReconnect: true,
};

export const contactText = (
  value: ILocalizedString | undefined,
  language: Language,
) => value?.[language] || value?.en || "";

// Build working links from admin-managed contact details, never from placeholders.
export function phoneHref(value: string | undefined): string | undefined {
  const raw = (value || "").trim();
  const digits = raw.replace(/\D/g, "");
  if (!/^\d{7,15}$/.test(digits)) return undefined;
  return "tel:" + (raw.startsWith("+") ? "+" : "") + digits;
}

export function whatsappHref(value: string | undefined): string | undefined {
  const digits = (value || "").replace(/\D/g, "");
  if (!/^[1-9]\d{6,14}$/.test(digits)) return undefined;
  return "https://wa.me/" + digits;
}

export function mapsHref(value: string | undefined): string | undefined {
  try {
    const url = new URL(value || "");
    return url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}
