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

export type BadgeColor =
  | "blue"
  | "green"
  | "yellow"
  | "purple"
  | "red"
  | "gray";
export interface IProjectBadge {
  label: ILocalizedString;
  color: BadgeColor;
}
export interface IAmenity {
  title: ILocalizedString;
  image: ILocalizedMedia;
}
export interface IStat {
  label: ILocalizedString;
  value: ILocalizedString;
}
export interface IAvailableUnit {
  code: string;
  community: ILocalizedString;
  property: ILocalizedString;
  status: ILocalizedString;
  type: ILocalizedString;
  bedroom: ILocalizedString;
  view: ILocalizedString;
}
export interface IProjectTestimonial {
  name: ILocalizedString;
  role: ILocalizedString;
  text: ILocalizedString;
  rating: number;
  image: ILocalizedMedia;
}

export interface IProject {
  id: string;
  slug: string;
  title: ILocalizedString;
  description: ILocalizedString;
  destination: ILocalizedString;
  image: ILocalizedMedia;
  video: ILocalizedMedia;
  order: number;
  showInMenu: boolean;
  banner: IHeading & {
    description: ILocalizedString;
    video: ILocalizedMedia;
    poster: ILocalizedMedia;
    badges: IProjectBadge[];
  };
  details: IHeading & {
    paragraphs: ILocalizedString[];
    image: ILocalizedMedia;
    imageAlt: ILocalizedString;
  };
  amenities: IHeading & { enabled: boolean; items: IAmenity[] };
  unitSummary: IHeading & { enabled: boolean; counters: IStat[] };
  availableUnits: IHeading & { enabled: boolean; items: IAvailableUnit[] };
  testimonials: IHeading & { enabled: boolean; items: IProjectTestimonial[] };
  seo: ISeo;
}

export interface IProjectsSection {
  watermark: ILocalizedMedia;
  banner: IHeading & { description: ILocalizedString };
  listing: {
    filterLabel: ILocalizedString;
    allLabel: ILocalizedString;
    exploreLabel: ILocalizedString;
    emptyMessage: ILocalizedString;
  };
  menu: {
    heading: ILocalizedString;
    viewAll: ILocalizedString;
    label: ILocalizedString;
    title: ILocalizedString;
    cta: ILocalizedString;
    image: ILocalizedMedia;
  };
  home: IHeading & {
    cta: ILocalizedString;
    galleryTitle: ILocalizedString;
    showcaseLabel: ILocalizedString;
    gallery: ILocalizedMedia[];
    showcase: ILocalizedMedia[];
    showStats: boolean;
    stats: IStat[];
  };
  unitTable: {
    columns: Record<
      | "community"
      | "property"
      | "code"
      | "status"
      | "type"
      | "bedroom"
      | "view",
      ILocalizedString
    >;
    pageSizes: number[];
    show: ILocalizedString;
    entries: ILocalizedString;
    searchPlaceholder: ILocalizedString;
    emptyMessage: ILocalizedString;
    showing: ILocalizedString;
    to: ILocalizedString;
    of: ILocalizedString;
    previous: ILocalizedString;
    next: ILocalizedString;
  };
  controls: {
    playVideo: ILocalizedString;
    pauseVideo: ILocalizedString;
    soundOn: ILocalizedString;
    soundOff: ILocalizedString;
    previousReview: ILocalizedString;
    nextReview: ILocalizedString;
    openPhoto: ILocalizedString;
    closeGallery: ILocalizedString;
    previousPhoto: ILocalizedString;
    nextPhoto: ILocalizedString;
    galleryLabel: ILocalizedString;
  };
  enquiryForm: IHeading & {
    description: ILocalizedString;
    quoteTitle: ILocalizedString;
    quoteSubtitle: ILocalizedString;
    countryCode: string;
    locations: ILocalizedString[];
    interests: ILocalizedString[];
    clientImages: ILocalizedMedia[];
    trustedTitle: ILocalizedString;
    trustedText: ILocalizedString;
    labels: Record<string, ILocalizedString>;
  };
  seo: ISeo;
}
export interface IProjectsPage {
  section: IProjectsSection;
  projects: IProject[];
}

export type ProjectMediaTarget =
  | "watermark"
  | "menuImage"
  | "homeGallery"
  | "homeShowcase"
  | "clientImage"
  | "projectImage"
  | "projectVideo"
  | "bannerVideo"
  | "bannerPoster"
  | "detailsImage"
  | "amenityImage"
  | "testimonialImage";

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  data: T;
}
export interface ProjectEnquiryInput {
  name: string;
  email: string;
  countryCode: string;
  mobile: string;
  service: string;
  requirements: string;
  language: "en" | "ar";
}
export const PROJECTS_API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api"
).replace(/\/+$/, "");
export const projectsApi = createApi({
  reducerPath: "projectsApi",
  baseQuery: fetchBaseQuery({ baseUrl: PROJECTS_API_URL }),
  endpoints: (builder) => ({
    getProjects: builder.query<IProjectsPage, void>({
      query: () => "/projects",
      transformResponse: (response: ApiResponse<IProjectsPage>) =>
        response.data,
    }),
    getProjectsSection: builder.query<IProjectsSection, void>({
      query: () => "/projects/section",
      transformResponse: (response: ApiResponse<IProjectsSection>) =>
        response.data,
    }),
    getProject: builder.query<IProject, string>({
      query: (id) => `/projects/${encodeURIComponent(id)}`,
      transformResponse: (response: ApiResponse<IProject>) => response.data,
    }),
    submitProjectEnquiry: builder.mutation<
      { _id: string },
      ProjectEnquiryInput
    >({
      query: (body) => ({ url: "/enquiries", method: "POST", body }),
      transformResponse: (response: ApiResponse<{ _id: string }>) =>
        response.data,
    }),
  }),
});
export const {
  useGetProjectsQuery,
  useGetProjectsSectionQuery,
  useGetProjectQuery,
  useSubmitProjectEnquiryMutation,
} = projectsApi;
