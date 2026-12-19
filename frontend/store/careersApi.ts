import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type Language = "en" | "ar";
export type ILocalizedString = Record<Language, string>;

export interface IHeading {
  badge: ILocalizedString;
  title: ILocalizedString;
  highlightedTitle: ILocalizedString;
}
export interface ITextItem {
  title: ILocalizedString;
  description: ILocalizedString;
}
export interface ICareersSection {
  banner: IHeading & {
    description: ILocalizedString;
    counters: { value: ILocalizedString; label: ILocalizedString }[];
  };
  hiring: IHeading & {
    steps: ITextItem[];
  };
  listing: { badge: ILocalizedString; title: ILocalizedString };
  details: {
    responsibilitiesTitle: ILocalizedString;
    requirementsTitle: ILocalizedString;
    applyTitle: ILocalizedString;
    applyDescription: ILocalizedString;
    submitLabel: ILocalizedString;
    fields: Record<
      "name" | "email" | "phone" | "linkedin" | "note",
      {
        label: ILocalizedString;
        placeholder: ILocalizedString;
      }
    >;
  };
}
export interface ICareerRole {
  id: string;
  slug: string;
  department: ILocalizedString;
  title: ILocalizedString;
  description: ILocalizedString;
  location: ILocalizedString;
  type: ILocalizedString;
  summary: ILocalizedString;
  responsibilities: ITextItem[];
  requirements: ILocalizedString[];
  status: "draft" | "open" | "closed";
  order: number;
}

export interface ICareersContent {
  section: ICareersSection;
  roles: ICareerRole[];
}

export interface CareerApplicationInput {
  name: string;
  email: string;
  phone: string;
  linkedin?: string;
  note?: string;
  language?: Language;
}

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  data: T;
  message?: string;
}

const baseUrl = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api"
).replace(/\/+$/, "");

export const careersApi = createApi({
  reducerPath: "careersApi",
  baseQuery: fetchBaseQuery({ baseUrl }),
  endpoints: (builder) => ({
    getCareers: builder.query<ICareersContent, void>({
      query: () => "/careers",
      transformResponse: (response: ApiResponse<ICareersContent>) =>
        response.data,
    }),
    getCareerRole: builder.query<ICareerRole, string>({
      query: (slug) => "/careers/roles/" + encodeURIComponent(slug),
      transformResponse: (response: ApiResponse<ICareerRole>) => response.data,
    }),
    submitCareerApplication: builder.mutation<
      ApiResponse<{ _id: string }>,
      { slug: string; data: CareerApplicationInput }
    >({
      query: ({ slug, data }) => ({
        url: "/careers/roles/" + encodeURIComponent(slug) + "/apply",
        method: "POST",
        body: data,
      }),
    }),
  }),
});

export const {
  useGetCareersQuery,
  useGetCareerRoleQuery,
  useSubmitCareerApplicationMutation,
} = careersApi;

export const careersQueryOptions = {
  refetchOnMountOrArgChange: 30,
  refetchOnFocus: true,
  refetchOnReconnect: true,
};

export const careerText = (
  value: ILocalizedString | undefined,
  language: Language,
) => value?.[language] || value?.en || "";
