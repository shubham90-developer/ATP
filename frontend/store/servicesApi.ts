import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedString {
  en: string;
  ar: string;
}
export interface IMedia {
  url: string;
  publicId: string;
}
export interface ILocalizedMedia {
  en: IMedia;
  ar: IMedia;
}
export interface IHeading {
  badge: ILocalizedString;
  title: ILocalizedString;
  highlightedTitle: ILocalizedString;
}
export interface ITextItem {
  title: ILocalizedString;
  text: ILocalizedString;
}
export interface IFaqItem {
  question: ILocalizedString;
  answer: ILocalizedString;
}
export interface ISeo {
  title: ILocalizedString;
  description: ILocalizedString;
  keywords: { en: string[]; ar: string[] };
  openGraph: {
    title: ILocalizedString;
    description: ILocalizedString;
    type: "website";
  };
}

export interface IService {
  slug: string;
  title: ILocalizedString;
  text: ILocalizedString;
  tags: ILocalizedString;
  cardImage: ILocalizedMedia;
  homeImage: ILocalizedMedia;
  showOnHome: boolean;
  homeOrder: number;
  order: number;
  banner: IHeading & { description: ILocalizedString };
  coverage: IHeading & {
    items: ITextItem[];
    image: ILocalizedMedia;
    imageAlt: ILocalizedString;
  };
  whatHelps: IHeading & { items: ITextItem[] };
  howItWorks: IHeading & { steps: ITextItem[] };
  faq: IHeading & { items: IFaqItem[] };
  enquiry: {
    badge: ILocalizedString;
    disciplines: ILocalizedString[];
    needs: ILocalizedString[];
  };
  seo: ISeo;
}

export interface IServicesSection {
  watermark: ILocalizedMedia;
  menu: {
    heading: ILocalizedString;
    viewAll: ILocalizedString;
    label: ILocalizedString;
    title: ILocalizedString;
    cta: ILocalizedString;
    image: ILocalizedMedia;
  };
  banner: IHeading & { description: ILocalizedString };
  listing: IHeading & {
    description: ILocalizedString;
    exploreLabel: ILocalizedString;
    viewAllLabel: ILocalizedString;
  };
  howWeWork: IHeading & { steps: ITextItem[] };
  areas: IHeading & { locations: ILocalizedString[] };
  enquiryForm: IHeading & {
    description: ILocalizedString;
    quoteTitle: ILocalizedString;
    quoteSubtitle: ILocalizedString;
    projectTypes: ILocalizedString[];
    projectStages: ILocalizedString[];
    drawings: ILocalizedString[];
    contactMethods: ILocalizedString[];
    clientImages: ILocalizedMedia[];
    trustedTitle: ILocalizedString;
    trustedText: ILocalizedString;
    labels: Record<string, ILocalizedString>;
  };
  seo: ISeo;
}
export interface IServicesPage {
  section: IServicesSection;
  services: IService[];
}

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  data: T;
}

export interface ServiceEnquiryInput {
  name: string;
  companyName: string;
  email: string;
  countryCode: string;
  mobile: string;
  service: string;
  requirements: string;
  language: "en" | "ar";
}
export const SERVICES_API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api"
).replace(/\/+$/, "");
export const servicesApi = createApi({
  reducerPath: "servicesApi",
  baseQuery: fetchBaseQuery({ baseUrl: SERVICES_API_URL }),
  endpoints: (builder) => ({
    getServices: builder.query<IServicesPage, void>({
      query: () => "/services",
      transformResponse: (response: ApiResponse<IServicesPage>) =>
        response.data,
    }),
    getServicesSection: builder.query<IServicesSection, void>({
      query: () => "/services/section",
      transformResponse: (response: ApiResponse<IServicesSection>) =>
        response.data,
    }),
    getService: builder.query<IService, string>({
      query: (slug) => `/services/${encodeURIComponent(slug)}`,
      transformResponse: (response: ApiResponse<IService>) => response.data,
    }),
    submitServiceEnquiry: builder.mutation<
      { _id: string },
      ServiceEnquiryInput
    >({
      query: (body) => ({ url: "/enquiries", method: "POST", body }),
      transformResponse: (response: {
        success: boolean;
        data: { _id: string };
      }) => response.data,
    }),
  }),
});
export const {
  useGetServicesQuery,
  useGetServicesSectionQuery,
  useGetServiceQuery,
  useSubmitServiceEnquiryMutation,
} = servicesApi;
