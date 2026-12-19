// admin/src/store/servicesApi.ts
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
export interface IHeading {
  badge: ILocalizedString
  title: ILocalizedString
  highlightedTitle: ILocalizedString
}
export interface ITextItem {
  title: ILocalizedString
  text: ILocalizedString
}
export interface IFaqItem {
  question: ILocalizedString
  answer: ILocalizedString
}
export interface ISeo {
  title: ILocalizedString
  description: ILocalizedString
  keywords: { en: string[]; ar: string[] }
  openGraph: { title: ILocalizedString; description: ILocalizedString; type: 'website' }
}

export interface IService {
  slug: string
  title: ILocalizedString
  text: ILocalizedString
  tags: ILocalizedString
  cardImage: ILocalizedMedia
  homeImage: ILocalizedMedia
  showOnHome: boolean
  homeOrder: number
  order: number
  banner: IHeading & { description: ILocalizedString }
  coverage: IHeading & { items: ITextItem[]; image: ILocalizedMedia; imageAlt: ILocalizedString }
  whatHelps: IHeading & { items: ITextItem[] }
  howItWorks: IHeading & { steps: ITextItem[] }
  faq: IHeading & { items: IFaqItem[] }
  enquiry: { badge: ILocalizedString; disciplines: ILocalizedString[]; needs: ILocalizedString[] }
  seo: ISeo
}

export interface IServicesSection {
  watermark: ILocalizedMedia
  menu: {
    heading: ILocalizedString
    viewAll: ILocalizedString
    label: ILocalizedString
    title: ILocalizedString
    cta: ILocalizedString
    image: ILocalizedMedia
  }
  banner: IHeading & { description: ILocalizedString }
  listing: IHeading & { description: ILocalizedString; exploreLabel: ILocalizedString; viewAllLabel: ILocalizedString }
  howWeWork: IHeading & { steps: ITextItem[] }
  areas: IHeading & { locations: ILocalizedString[] }
  enquiryForm: IHeading & {
    description: ILocalizedString
    quoteTitle: ILocalizedString
    quoteSubtitle: ILocalizedString
    projectTypes: ILocalizedString[]
    projectStages: ILocalizedString[]
    drawings: ILocalizedString[]
    contactMethods: ILocalizedString[]
    clientImages: ILocalizedMedia[]
    trustedTitle: ILocalizedString
    trustedText: ILocalizedString
    labels: Record<string, ILocalizedString>
  }
  seo: ISeo
}
export interface IServicesPage {
  section: IServicesSection
  services: IService[]
}

interface ApiResponse<T> {
  success: boolean
  statusCode: number
  data: T
}

export type UpdateServiceInput = {
  slug: string
  data: Partial<Omit<IService, 'slug'>>
}

export type ServiceImageTarget = 'watermark' | 'menuImage' | 'clientImage' | 'cardImage' | 'homeImage' | 'coverageImage'

type ImageInput = { language: 'en' | 'ar'; image: File }

export type ServiceImageInput = ImageInput &
  (
    | { target: 'watermark' | 'menuImage'; slug?: never; index?: never }
    | { target: 'clientImage'; index: number; slug?: never }
    | { target: 'cardImage' | 'homeImage' | 'coverageImage'; slug: string; index?: never }
  )

export interface ServiceImageResponse {
  target: ServiceImageTarget
  language: 'en' | 'ar'
  slug?: string
  index?: number
  image: IMedia
}

const serviceUrl = (slug: string) => `/services/${encodeURIComponent(slug)}`

export const servicesApi = createApi({
  reducerPath: 'servicesApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Services'],

  endpoints: (builder) => ({
    // Includes common section content and the ordered list of services.
    getServices: builder.query<IServicesPage, void>({
      query: () => '/services',
      transformResponse: (response: ApiResponse<IServicesPage>) => response.data,
      providesTags: ['Services'],
    }),

    getServicesSection: builder.query<IServicesSection, void>({
      query: () => '/services/section',
      transformResponse: (response: ApiResponse<IServicesSection>) => response.data,
      providesTags: ['Services'],
    }),

    getService: builder.query<IService, string>({
      query: serviceUrl,
      transformResponse: (response: ApiResponse<IService>) => response.data,
      providesTags: ['Services'],
    }),

    createService: builder.mutation<IService, IService>({
      query: (data) => ({
        url: '/services',
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: ApiResponse<IService>) => response.data,
      invalidatesTags: ['Services'],
    }),

    // Each supplied top-level group replaces that group; omitted groups stay unchanged.
    updateService: builder.mutation<IService, UpdateServiceInput>({
      query: ({ slug, data }) => ({
        url: serviceUrl(slug),
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: ApiResponse<IService>) => response.data,
      invalidatesTags: ['Services'],
    }),

    deleteService: builder.mutation<{ message: string }, string>({
      query: (slug) => ({
        url: serviceUrl(slug),
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<{ message: string }>) => response.data,
      invalidatesTags: ['Services'],
    }),

    updateServicesSection: builder.mutation<IServicesSection, Partial<IServicesSection>>({
      query: (data) => ({
        url: '/services/section',
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: ApiResponse<IServicesSection>) => response.data,
      invalidatesTags: ['Services'],
    }),

    // Cloudinary upload, one image per target and language.
    updateServiceImage: builder.mutation<ServiceImageResponse, ServiceImageInput>({
      query: ({ target, language, image, slug, index }) => {
        const formData = new FormData()
        formData.append('target', target)
        formData.append('language', language)
        formData.append('image', image)
        if (slug !== undefined) formData.append('slug', slug)
        if (index !== undefined) formData.append('index', String(index))

        return {
          url: '/services/image',
          method: 'PATCH',
          body: formData,
        }
      },
      transformResponse: (response: ApiResponse<ServiceImageResponse>) => response.data,
      invalidatesTags: ['Services'],
    }),
  }),
})

export const {
  useGetServicesQuery,
  useGetServicesSectionQuery,
  useGetServiceQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
  useUpdateServicesSectionMutation,
  useUpdateServiceImageMutation,
} = servicesApi
