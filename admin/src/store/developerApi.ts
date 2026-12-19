// admin/src/store/developersApi.ts
import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

export interface ILocalizedString {
  en: string
  ar: string
}

export interface IMedia {
  url: string
  publicId: string
}

export interface ILocalizedMedia {
  en: IMedia
  ar: IMedia
}

export interface IDeveloper {
  id: string
  name: ILocalizedString
  city: ILocalizedString
  logo: ILocalizedMedia
  order: number
}

export interface IDevelopersSection {
  badge: ILocalizedString
  title: ILocalizedString
  highlightedTitle: ILocalizedString
  description: ILocalizedString
  searchPlaceholder: ILocalizedString
  emptyMessage: ILocalizedString
  seo: {
    title: ILocalizedString
    description: ILocalizedString
    keywords: { en: string[]; ar: string[] }
    openGraph: {
      title: ILocalizedString
      description: ILocalizedString
      type: 'website'
    }
  }
}

export interface IDevelopersPage {
  section: IDevelopersSection
  developers: IDeveloper[]
}

interface ApiResponse<T> {
  success: boolean
  statusCode: number
  data: T
}

// The backend generates id. Logo and order are optional on creation.
export type CreateDeveloperInput = Pick<IDeveloper, 'name' | 'city'> & Partial<Pick<IDeveloper, 'logo' | 'order'>>

export type UpdateDeveloperInput = {
  id: string
  data: Partial<Omit<IDeveloper, 'id'>>
}

export type DeveloperLogoInput = {
  id: string
  language: 'en' | 'ar'
  image: File
}

export interface DeleteDeveloperResponse {
  id: string
  message: string
}

const developerUrl = (id: string) => `/developers/${encodeURIComponent(id)}`

export const developersApi = createApi({
  reducerPath: 'developersApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Developers'],

  endpoints: (builder) => ({
    getDevelopers: builder.query<IDevelopersPage, void>({
      query: () => '/developers',
      transformResponse: (response: ApiResponse<IDevelopersPage>) => response.data,
      providesTags: ['Developers'],
    }),

    getDevelopersSection: builder.query<IDevelopersSection, void>({
      query: () => '/developers/section',
      transformResponse: (response: ApiResponse<IDevelopersSection>) => response.data,
      providesTags: ['Developers'],
    }),

    getDeveloper: builder.query<IDeveloper, string>({
      query: developerUrl,
      transformResponse: (response: ApiResponse<IDeveloper>) => response.data,
      providesTags: ['Developers'],
    }),

    createDeveloper: builder.mutation<IDeveloper, CreateDeveloperInput>({
      query: (data) => ({
        url: '/developers',
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: ApiResponse<IDeveloper>) => response.data,
      invalidatesTags: ['Developers'],
    }),

    updateDeveloper: builder.mutation<IDeveloper, UpdateDeveloperInput>({
      query: ({ id, data }) => ({
        url: developerUrl(id),
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: ApiResponse<IDeveloper>) => response.data,
      invalidatesTags: ['Developers'],
    }),

    deleteDeveloper: builder.mutation<DeleteDeveloperResponse, string>({
      query: (id) => ({
        url: developerUrl(id),
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<DeleteDeveloperResponse>) => response.data,
      invalidatesTags: ['Developers'],
    }),

    // Supply entire top-level groups when updating them (e.g. seo).
    updateDevelopersSection: builder.mutation<IDevelopersSection, Partial<IDevelopersSection>>({
      query: (data) => ({
        url: '/developers/section',
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: ApiResponse<IDevelopersSection>) => response.data,
      invalidatesTags: ['Developers'],
    }),

    // Save the developer first, then upload one image per language.
    updateDeveloperLogo: builder.mutation<IDeveloper, DeveloperLogoInput>({
      query: ({ id, language, image }) => {
        const formData = new FormData()
        formData.append('language', language)
        formData.append('image', image)
        return {
          url: `${developerUrl(id)}/logo`,
          method: 'PATCH',
          body: formData,
        }
      },
      transformResponse: (response: ApiResponse<IDeveloper>) => response.data,
      invalidatesTags: ['Developers'],
    }),
  }),
})

export const {
  useGetDevelopersQuery,
  useGetDevelopersSectionQuery,
  useGetDeveloperQuery,
  useCreateDeveloperMutation,
  useUpdateDeveloperMutation,
  useDeleteDeveloperMutation,
  useUpdateDevelopersSectionMutation,
  useUpdateDeveloperLogoMutation,
} = developersApi
