// admin/src/store/whyAtpApi.ts
import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

export type Language = 'en' | 'ar'
export type WhyAtpMediaTarget = 'video' | 'poster' | 'image'

export interface ILocalizedString {
  en: string
  ar: string
}

export interface IMedia {
  url: string
  publicId: string
}

export type ILocalizedMedia = Record<Language, IMedia>

export interface IWhyAtpBanner {
  title: ILocalizedString
  highlightedTitle: ILocalizedString
  description: ILocalizedString
  video: ILocalizedMedia
  poster: ILocalizedMedia
}

export interface IWhyAtpControls {
  playVideo: ILocalizedString
  pauseVideo: ILocalizedString
  soundOn: ILocalizedString
  soundOff: ILocalizedString
}

export interface IWhyAtpSeo {
  title: ILocalizedString
  description: ILocalizedString
  keywords: Record<Language, string[]>
  openGraph: {
    title: ILocalizedString
    description: ILocalizedString
    type: 'website'
  }
}

export type WhyAtpIcon = 'FiAward' | 'FiUsers' | 'FiTarget' | 'FiBriefcase'

export interface IWhyAtpPoint {
  id: string
  icon: WhyAtpIcon
  title: ILocalizedString
  description: ILocalizedString
}

export interface IWhyAtpSection {
  badge: ILocalizedString
  title: ILocalizedString
  highlightedTitle: ILocalizedString
  image: ILocalizedMedia
  imageAlt: ILocalizedString
  points: IWhyAtpPoint[]
}

export interface IWhyAtpContent {
  banner: IWhyAtpBanner
  controls: IWhyAtpControls
  whyChooseUs: IWhyAtpSection
  seo: IWhyAtpSeo
}

export interface UpdateWhyAtpInput {
  banner?: Partial<Omit<IWhyAtpBanner, 'video' | 'poster'>>
  controls?: Partial<IWhyAtpControls>
  whyChooseUs?: Partial<Omit<IWhyAtpSection, 'image'>>
  seo?: Partial<Omit<IWhyAtpSeo, 'openGraph'>> & {
    openGraph?: Partial<IWhyAtpSeo['openGraph']>
  }
}

export interface UpdateWhyAtpMediaInput {
  target: WhyAtpMediaTarget
  language: Language
  file: File
}

interface ApiResponse<T> {
  success: boolean
  statusCode: number
  data: T
}

export const whyAtpApi = createApi({
  reducerPath: 'whyAtpApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['WhyAtp'],
  endpoints: (builder) => ({
    getWhyAtp: builder.query<IWhyAtpContent, void>({
      query: () => '/why-atp',
      transformResponse: (response: ApiResponse<IWhyAtpContent>) => response.data,
      providesTags: ['WhyAtp'],
    }),

    getWhyAtpSection: builder.query<IWhyAtpContent, void>({
      query: () => '/why-atp/section',
      transformResponse: (response: ApiResponse<IWhyAtpContent>) => response.data,
      providesTags: ['WhyAtp'],
    }),

    updateWhyAtp: builder.mutation<IWhyAtpContent, UpdateWhyAtpInput>({
      query: (body) => ({
        url: '/why-atp/section',
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<IWhyAtpContent>) => response.data,
      invalidatesTags: ['WhyAtp'],
    }),

    updateWhyAtpMedia: builder.mutation<IWhyAtpContent, UpdateWhyAtpMediaInput>({
      query: ({ target, language, file }) => {
        const body = new FormData()
        body.append('target', target)
        body.append('language', language)
        body.append('file', file)
        return {
          url: '/why-atp/media',
          method: 'PATCH',
          body,
        }
      },
      transformResponse: (response: ApiResponse<IWhyAtpContent>) => response.data,
      invalidatesTags: ['WhyAtp'],
    }),
  }),
})

export const { useGetWhyAtpQuery, useGetWhyAtpSectionQuery, useUpdateWhyAtpMutation, useUpdateWhyAtpMediaMutation } = whyAtpApi
