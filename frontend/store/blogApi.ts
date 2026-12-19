import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type Language = "en" | "ar";
export type ILocalized<T = string> = Record<Language, T>;
export type ILocalizedString = ILocalized<string>;

export interface IMedia {
  url: string;
  publicId: string;
}

export type ILocalizedMedia = ILocalized<IMedia>;

export interface IBlogArticle {
  _id: string;
  slug: string;
  title: ILocalizedString;
  category: ILocalizedString;
  author: ILocalizedString;
  date: string;
  readTime: ILocalizedString;
  description: ILocalizedString;
  subtitle: ILocalizedString;
  content: ILocalized<string[]>;
  image: ILocalizedMedia;
  featured: boolean;
  showOnHome: boolean;
  status: "draft" | "published";
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface IBlogHeading {
  badge: ILocalizedString;
  title: ILocalizedString;
  highlightedTitle: ILocalizedString;
  description: ILocalizedString;
}

export interface IBlogSection {
  home: IBlogHeading & { buttonLabel: ILocalizedString };
  listing: IBlogHeading & { readMoreLabel: ILocalizedString };
  labels: {
    home: ILocalizedString;
    insights: ILocalizedString;
    by: ILocalizedString;
  };
  seo: {
    title: ILocalizedString;
    description: ILocalizedString;
    keywords: ILocalized<string[]>;
    openGraph: {
      title: ILocalizedString;
      description: ILocalizedString;
    };
  };
}

export interface IBlogContent {
  section: IBlogSection;
  articles: IBlogArticle[];
}

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  data: T;
}

const baseUrl = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api"
).replace(/\/+$/, "");

export const blogApi = createApi({
  reducerPath: "blogApi",
  baseQuery: fetchBaseQuery({ baseUrl }),
  endpoints: (builder) => ({
    getBlogSection: builder.query<IBlogContent, void>({
      query: () => "/blog",
      transformResponse: (response: ApiResponse<IBlogContent>) => response.data,
    }),
    getHomeBlogs: builder.query<IBlogContent, void>({
      query: () => ({ url: "/blog", params: { home: "true" } }),
      transformResponse: (response: ApiResponse<IBlogContent>) => response.data,
    }),
    getPublishedArticle: builder.query<IBlogArticle, string>({
      query: (slug) => "/blog/articles/" + encodeURIComponent(slug),
      transformResponse: (response: ApiResponse<IBlogArticle>) => response.data,
    }),
  }),
});

export const {
  useGetBlogSectionQuery,
  useGetHomeBlogsQuery,
  useGetPublishedArticleQuery,
} = blogApi;

export const blogQueryOptions = {
  refetchOnMountOrArgChange: 30,
  refetchOnFocus: true,
  refetchOnReconnect: true,
};

// Localize values returned by the backend, not hardcoded article content.
export const blogText = (
  value: ILocalizedString | undefined,
  language: Language,
) => value?.[language] || value?.en || "";

export const blogImage = (
  value: ILocalizedMedia | undefined,
  language: Language,
) => value?.[language]?.url || value?.en?.url || "";

export const blogParagraphs = (
  value: ILocalized<string[]> | undefined,
  language: Language,
) => (value?.[language]?.length ? value[language] : value?.en || []);

export const formatBlogDate = (
  date: string,
  language: Language,
  long = false,
) => {
  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return "";
  return new Intl.DateTimeFormat(language === "ar" ? "ar-AE" : "en-GB", {
    day: "numeric",
    month: long ? "long" : "short",
    year: "numeric",
    timeZone: "UTC",
    calendar: "gregory",
  }).format(value);
};
