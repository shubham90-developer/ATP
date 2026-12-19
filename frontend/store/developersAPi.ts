// frontend/store/developersApi.ts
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

export interface IDeveloper {
  id: string;
  name: ILocalizedString;
  city: ILocalizedString;
  logo: ILocalizedMedia;
  order: number;
}

export interface IDevelopersSection {
  badge: ILocalizedString;
  title: ILocalizedString;
  highlightedTitle: ILocalizedString;
  description: ILocalizedString;
  searchPlaceholder: ILocalizedString;
  emptyMessage: ILocalizedString;
  seo: {
    title: ILocalizedString;
    description: ILocalizedString;
    keywords: { en: string[]; ar: string[] };
    openGraph: {
      title: ILocalizedString;
      description: ILocalizedString;
      type: "website";
    };
  };
}

export interface IDevelopersPage {
  section: IDevelopersSection;
  developers: IDeveloper[];
}

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  data: T;
}

export const DEVELOPERS_API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api"
).replace(/\/+$/, "");

export const developersApi = createApi({
  reducerPath: "developersApi",
  baseQuery: fetchBaseQuery({ baseUrl: DEVELOPERS_API_URL }),
  refetchOnReconnect: true,
  endpoints: (builder) => ({
    getDevelopers: builder.query<IDevelopersPage, void>({
      query: () => "/developers",
      transformResponse: (response: ApiResponse<IDevelopersPage>) =>
        response.data,
    }),

    getDevelopersSection: builder.query<IDevelopersSection, void>({
      query: () => "/developers/section",
      transformResponse: (response: ApiResponse<IDevelopersSection>) =>
        response.data,
    }),

    getDeveloper: builder.query<IDeveloper, string>({
      query: (id) => `/developers/${encodeURIComponent(id)}`,
      transformResponse: (response: ApiResponse<IDeveloper>) => response.data,
    }),
  }),
});

export const {
  useGetDevelopersQuery,
  useGetDevelopersSectionQuery,
  useGetDeveloperQuery,
} = developersApi;
