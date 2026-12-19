import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

export type Language = 'en' | 'ar'
export type Localized<T = string> = Record<Language, T>

export interface BannerMedia {
  url: string
  publicId: string
}

export type LocalizedMedia = Localized<BannerMedia[]>

export interface CtaButton {
  label: Localized
  href: Localized
  variant: 'primary' | 'secondary'
}

export interface BannerControls {
  play: Localized
  pause: Localized
  soundOn: Localized
  soundOff: Localized
}

export interface BannerText {
  establishmentYear: Localized
  titleRest: Localized
  titleHighlight: Localized
  intro: Localized
  primaryCta: CtaButton
  controls: BannerControls
}

export interface Banner extends BannerText {
  _id: string
  site: 'atp'
  bgImages: LocalizedMedia
  bgVideos: LocalizedMedia
  posterImage: LocalizedMedia
  createdAt: string
  updatedAt: string
}

export type MediaFieldName = 'bgImagesEn' | 'bgImagesAr' | 'bgVideosEn' | 'bgVideosAr' | 'posterImageEn' | 'posterImageAr'

export type BannerFiles = Partial<Record<MediaFieldName, File[]>>

export interface CreateBannerArg {
  data: BannerText
  files?: BannerFiles
}

export interface UpdateBannerArg {
  id: string
  data?: Partial<BannerText>
  files?: BannerFiles
  removePublicIds?: string[]
}

interface ApiResponse<T> {
  status: 'success'
  success: boolean
  data: T
}

function buildFormData(data?: object, files?: BannerFiles) {
  const body = new FormData()
  for (const [key, value] of Object.entries(data ?? {})) {
    if (value !== undefined && value !== null) {
      body.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value))
    }
  }

  for (const [field, items] of Object.entries(files ?? {})) {
    items?.forEach((file) => body.append(field, file))
  }

  return body
}

export const bannerApi = createApi({
  reducerPath: 'bannerApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Banner'],
  endpoints: (builder) => ({
    getBanners: builder.query<Banner[], void>({
      query: () => '/banners',
      transformResponse: (res: ApiResponse<Banner[]>) => res.data,
      providesTags: ['Banner'],
    }),

    getBannerById: builder.query<Banner, string>({
      query: (id) => '/banners/' + id,
      transformResponse: (res: ApiResponse<Banner>) => res.data,
      providesTags: ['Banner'],
    }),

    createBanner: builder.mutation<Banner, CreateBannerArg>({
      query: ({ data, files }) => ({
        url: '/banners',
        method: 'POST',
        body: buildFormData(data, files),
      }),
      transformResponse: (res: ApiResponse<Banner>) => res.data,
      invalidatesTags: ['Banner'],
    }),

    updateBanner: builder.mutation<Banner, UpdateBannerArg>({
      query: ({ id, data, files, removePublicIds }) => ({
        url: '/banners/' + id,
        method: 'PATCH',
        body: buildFormData({ ...data, ...(removePublicIds?.length ? { removePublicIds } : {}) }, files),
      }),
      transformResponse: (res: ApiResponse<Banner>) => res.data,
      invalidatesTags: ['Banner'],
    }),

    deleteBanner: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: '/banners/' + id, method: 'DELETE' }),
      invalidatesTags: ['Banner'],
    }),
  }),
})

export const { useGetBannersQuery, useGetBannerByIdQuery, useCreateBannerMutation, useUpdateBannerMutation, useDeleteBannerMutation } = bannerApi
