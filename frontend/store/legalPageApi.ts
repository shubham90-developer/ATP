import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type Language = "en" | "ar";
export type LegalPageKind = "privacy-policy" | "terms-and-conditions";
export type ILocalizedText = Record<Language, string>;

export interface IMedia {
  url: string;
  publicId: string;
}

export interface ILegalSection {
  _id?: string;
  title: ILocalizedText;
  body: ILocalizedText;
  bullets: ILocalizedText[];
  order: number;
}

export interface ILegalPage {
  _id: string;
  kind: LegalPageKind;
  heroTitle: ILocalizedText;
  heroDescription: ILocalizedText;
  heroImage: Record<Language, IMedia>;
  intro: ILocalizedText;
  sidebarTitle: ILocalizedText;
  sections: ILegalSection[];
  createdAt?: string;
  updatedAt?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const legalPageApi = createApi({
  reducerPath: "legalPageApi",
  baseQuery: fetchBaseQuery({
    baseUrl: (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api"
    ).replace(/\/+$/, ""),
  }),
  endpoints: (builder) => ({
    getLegalPage: builder.query<ILegalPage, LegalPageKind>({
      query: (kind) => "/legal-pages/" + kind,
      transformResponse: (response: ApiResponse<ILegalPage>) => response.data,
    }),
  }),
});

export const { useGetLegalPageQuery } = legalPageApi;

export const legalQueryOptions = {
  refetchOnMountOrArgChange: 30,
  refetchOnFocus: true,
  refetchOnReconnect: true,
};
