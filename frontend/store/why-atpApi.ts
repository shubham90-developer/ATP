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

export interface IWhyAtpBanner {
  title: ILocalizedString;
  highlightedTitle: ILocalizedString;
  description: ILocalizedString;
  video: ILocalizedMedia;
  poster: ILocalizedMedia;
}

export interface IWhyAtpControls {
  playVideo: ILocalizedString;
  pauseVideo: ILocalizedString;
  soundOn: ILocalizedString;
  soundOff: ILocalizedString;
}

export interface IWhyAtpSeo {
  title: ILocalizedString;
  description: ILocalizedString;
  keywords: { en: string[]; ar: string[] };
  openGraph: {
    title: ILocalizedString;
    description: ILocalizedString;
    type: "website";
  };
}

export type WhyAtpIcon = "FiAward" | "FiUsers" | "FiTarget" | "FiBriefcase";

export interface IWhyAtpPoint {
  id: string;
  icon: WhyAtpIcon;
  title: ILocalizedString;
  description: ILocalizedString;
}

export interface IWhyAtpSection {
  badge: ILocalizedString;
  title: ILocalizedString;
  highlightedTitle: ILocalizedString;
  image: ILocalizedMedia;
  imageAlt: ILocalizedString;
  points: IWhyAtpPoint[];
}

export interface IWhyAtpContent {
  banner: IWhyAtpBanner;
  controls: IWhyAtpControls;
  whyChooseUs: IWhyAtpSection;
  seo: IWhyAtpSeo;
}

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  data: T;
}

const baseUrl = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api"
).replace(/\/+$/, "");

export const whyAtpApi = createApi({
  reducerPath: "whyAtpApi",
  baseQuery: fetchBaseQuery({ baseUrl }),
  endpoints: (builder) => ({
    getWhyAtp: builder.query<IWhyAtpContent, void>({
      query: () => "/why-atp",
      transformResponse: (response: ApiResponse<IWhyAtpContent>) =>
        response.data,
    }),
    getWhyAtpSection: builder.query<IWhyAtpContent, void>({
      query: () => "/why-atp/section",
      transformResponse: (response: ApiResponse<IWhyAtpContent>) =>
        response.data,
    }),
  }),
});

export const { useGetWhyAtpQuery, useGetWhyAtpSectionQuery } = whyAtpApi;
