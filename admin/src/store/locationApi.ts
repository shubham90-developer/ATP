// admin/src/store/locationApi.ts
import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

export type Language = 'en' | 'ar'
export type LocationMediaTarget = 'video' | 'poster'

export interface ILocalizedString {
  en: string
  ar: string
}

export interface IMedia {
  url: string
  publicId: string
}

export type ILocalizedMedia = Record<Language, IMedia>

export interface ILocationBanner {
  title: ILocalizedString
  highlightedTitle: ILocalizedString
  description: ILocalizedString
  video: ILocalizedMedia
  poster: ILocalizedMedia
}

export interface ILocationControls {
  playVideo: ILocalizedString
  pauseVideo: ILocalizedString
  soundOn: ILocalizedString
  soundOff: ILocalizedString
}

export interface ILocationSeo {
  title: ILocalizedString
  description: ILocalizedString
  keywords: Record<Language, string[]>
  openGraph: {
    title: ILocalizedString
    description: ILocalizedString
    type: 'website'
  }
}

export interface ILocationContent {
  banner: ILocationBanner
  controls: ILocationControls
  seo: ILocationSeo
}

export interface UpdateLocationInput {
  banner?: Partial<Omit<ILocationBanner, 'video' | 'poster'>>
  controls?: Partial<ILocationControls>
  seo?: Partial<Omit<ILocationSeo, 'openGraph'>> & {
    openGraph?: Partial<ILocationSeo['openGraph']>
  }
}

export interface UpdateLocationMediaInput {
  target: LocationMediaTarget
  language: Language
  file: File
}

interface ApiResponse<T> {
  success: boolean
  statusCode: number
  data: T
}

export const locationApi = createApi({
  reducerPath: 'locationApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Location'],
  endpoints: (builder) => ({
    getLocation: builder.query<ILocationContent, void>({
      query: () => '/location',
      transformResponse: (response: ApiResponse<ILocationContent>) => response.data,
      providesTags: ['Location'],
    }),

    getLocationSection: builder.query<ILocationContent, void>({
      query: () => '/location/section',
      transformResponse: (response: ApiResponse<ILocationContent>) => response.data,
      providesTags: ['Location'],
    }),

    updateLocation: builder.mutation<ILocationContent, UpdateLocationInput>({
      query: (body) => ({
        url: '/location/section',
        method: 'PATCH',
        body,
      }),
      transformResponse: (response: ApiResponse<ILocationContent>) => response.data,
      invalidatesTags: ['Location'],
    }),

    updateLocationMedia: builder.mutation<ILocationContent, UpdateLocationMediaInput>({
      query: ({ target, language, file }) => {
        const body = new FormData()
        body.append('target', target)
        body.append('language', language)
        body.append('file', file)
        return {
          url: '/location/media',
          method: 'PATCH',
          body,
        }
      },
      transformResponse: (response: ApiResponse<ILocationContent>) => response.data,
      invalidatesTags: ['Location'],
    }),
  }),
})

export const { useGetLocationQuery, useGetLocationSectionQuery, useUpdateLocationMutation, useUpdateLocationMediaMutation } = locationApi
