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

export interface ILocationBanner {
  title: ILocalizedString;
  highlightedTitle: ILocalizedString;
  description: ILocalizedString;
  video: ILocalizedMedia;
  poster: ILocalizedMedia;
}

export interface ILocationControls {
  playVideo: ILocalizedString;
  pauseVideo: ILocalizedString;
  soundOn: ILocalizedString;
  soundOff: ILocalizedString;
}

export interface ILocationSeo {
  title: ILocalizedString;
  description: ILocalizedString;
  keywords: { en: string[]; ar: string[] };
  openGraph: {
    title: ILocalizedString;
    description: ILocalizedString;
    type: "website";
  };
}

export interface ILocationContent {
  banner: ILocationBanner;
  controls: ILocationControls;
  seo: ILocationSeo;
}

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  data: T;
}

const baseUrl = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api"
).replace(/\/+$/, "");

export const locationApi = createApi({
  reducerPath: "locationApi",
  baseQuery: fetchBaseQuery({ baseUrl }),
  endpoints: (builder) => ({
    getLocation: builder.query<ILocationContent, void>({
      query: () => "/location",
      transformResponse: (response: ApiResponse<ILocationContent>) =>
        response.data,
    }),
    getLocationSection: builder.query<ILocationContent, void>({
      query: () => "/location/section",
      transformResponse: (response: ApiResponse<ILocationContent>) =>
        response.data,
    }),
  }),
});

export const { useGetLocationQuery, useGetLocationSectionQuery } = locationApi;
