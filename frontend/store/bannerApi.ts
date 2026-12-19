import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type Language = "en" | "ar";
export type Localized<T = string> = Record<Language, T>;

export interface BannerMedia {
  url: string;
  publicId: string;
}

export type LocalizedMedia = Localized<BannerMedia[]>;

export interface CtaButton {
  label: Localized;
  href: Localized;
  variant: "primary" | "secondary";
}

export interface BannerControls {
  play: Localized;
  pause: Localized;
  soundOn: Localized;
  soundOff: Localized;
}

export interface BannerText {
  establishmentYear: Localized;
  titleRest: Localized;
  titleHighlight: Localized;
  intro: Localized;
  primaryCta: CtaButton;
  controls: BannerControls;
}

export interface Banner extends BannerText {
  _id: string;
  site: "atp";
  bgImages: LocalizedMedia;
  bgVideos: LocalizedMedia;
  posterImage: LocalizedMedia;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  status: "success";
  success: boolean;
  data: T;
}

const baseUrl = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api"
).replace(/\/+$/, "");

export const bannerApi = createApi({
  reducerPath: "bannerApi",
  baseQuery: fetchBaseQuery({ baseUrl }),
  endpoints: (builder) => ({
    getBanners: builder.query<Banner[], void>({
      query: () => "/banners",
      transformResponse: (response: ApiResponse<Banner[]>) => response.data,
    }),
  }),
});

export const { useGetBannersQuery } = bannerApi;
