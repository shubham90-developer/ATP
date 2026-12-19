import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

export type Language = 'en' | 'ar'
export type LegalPageKind = 'privacy-policy' | 'terms-and-conditions'
export type ILocalizedText = Record<Language, string>

export interface IMedia {
  url: string
  publicId: string
}

export interface ILegalSection {
  _id?: string
  title: ILocalizedText
  body: ILocalizedText
  bullets: ILocalizedText[]
  order: number
}

export interface LegalPagePayload {
  heroTitle: ILocalizedText
  heroDescription: ILocalizedText
  intro: ILocalizedText
  sidebarTitle: ILocalizedText
  sections: ILegalSection[]
}

export interface ILegalPage extends LegalPagePayload {
  _id: string
  kind: LegalPageKind
  heroImage: Record<Language, IMedia>
  createdAt?: string
  updatedAt?: string
}

export interface UpdateLegalPageInput {
  kind: LegalPageKind
  data: LegalPagePayload
  heroImageEn?: File
  heroImageAr?: File
}

interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

export const legalPageApi = createApi({
  reducerPath: 'legalPageApi',
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/v1/api',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as { auth?: { token?: string | null } }).auth?.token
      if (token) headers.set('Authorization', 'Bearer ' + token)
      // Do not set Content-Type manually; the browser supplies the multipart boundary.
      return headers
    },
  }),
  tagTypes: ['LegalPage'],
  endpoints: (builder) => ({
    getLegalPage: builder.query<ILegalPage, LegalPageKind>({
      query: (kind) => '/legal-pages/' + kind,
      transformResponse: (res: ApiResponse<ILegalPage>) => res.data,
      providesTags: (_result, _error, kind) => [{ type: 'LegalPage', id: kind }],
    }),

    updateLegalPage: builder.mutation<ILegalPage, UpdateLegalPageInput>({
      query: ({ kind, data, heroImageEn, heroImageAr }) => {
        const body = new FormData()
        body.append('data', JSON.stringify(data))
        if (heroImageEn) body.append('heroImageEn', heroImageEn)
        if (heroImageAr) body.append('heroImageAr', heroImageAr)
        return {
          url: '/legal-pages/' + kind,
          method: 'PUT',
          body,
        }
      },
      transformResponse: (res: ApiResponse<ILegalPage>) => res.data,
      invalidatesTags: (_result, error, { kind }) => (error ? [] : [{ type: 'LegalPage', id: kind }]),
    }),
  }),
})

export const { useGetLegalPageQuery, useUpdateLegalPageMutation } = legalPageApi
