import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

export const enquiryStatuses = ['new', 'contacted', 'in_progress', 'closed'] as const
export const enquirySources = ['general', 'home', 'project', 'location', 'service', 'contact', 'quote'] as const
export const standardEnquirySources = ['general', 'home', 'project', 'location', 'service'] as const
export const contactMethods = ['email', 'phone', 'whatsapp'] as const

export type EnquiryStatus = (typeof enquiryStatuses)[number]
export type EnquirySource = (typeof enquirySources)[number]
export type ContactMethod = (typeof contactMethods)[number]
export type Language = 'en' | 'ar'
export type ILocalizedString = Record<Language, string>

export interface IEnquiry {
  _id: string
  name: string
  companyName: string
  email: string
  countryCode: string
  mobile: string
  phone: string
  service: string
  requirements: string
  source: EnquirySource
  preferredContact: ContactMethod | 'unspecified'
  language: Language
  status: EnquiryStatus
  adminNotes: string
  createdAt?: string
  updatedAt?: string
}

export interface IContactField {
  label: ILocalizedString
  placeholder: ILocalizedString
}

export interface IContactContent {
  banner: {
    badge: ILocalizedString
    title: ILocalizedString
    highlightedTitle: ILocalizedString
    description: ILocalizedString
  }
  form: {
    fields: Record<'name' | 'email' | 'phone' | 'message', IContactField>
    methodLabel: ILocalizedString
    methods: Record<ContactMethod, ILocalizedString>
    submitLabel: ILocalizedString
    sendingLabel: ILocalizedString
    successMessage: ILocalizedString
    errorMessage: ILocalizedString
  }
  directLines: {
    title: ILocalizedString
    labels: Record<'email' | 'phone' | 'whatsapp' | 'office' | 'hours', ILocalizedString>
    email: string
    phone: string
    whatsapp: string
    address: ILocalizedString
    officeHours: ILocalizedString
    googleMapsUrl: string
  }
}

export interface EnquiryFilters {
  page?: number
  limit?: number
  status?: EnquiryStatus
  source?: EnquirySource
}

interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface EnquiriesResponse extends ApiResponse<IEnquiry[]> {
  pagination: { page: number; limit: number; total: number; pages: number }
}

export interface UpdateEnquiryInput {
  id: string
  data: Partial<Pick<IEnquiry, 'status' | 'adminNotes'>>
}

export const enquiriesApi = createApi({
  reducerPath: 'enquiriesApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Enquiries', 'ContactContent'],
  endpoints: (builder) => ({
    getEnquiries: builder.query<EnquiriesResponse, EnquiryFilters>({
      query: (params) => ({ url: '/enquiries', method: 'GET', params }),
      providesTags: ['Enquiries'],
    }),

    getEnquiry: builder.query<IEnquiry, string>({
      query: (id) => '/enquiries/' + encodeURIComponent(id),
      transformResponse: (response: ApiResponse<IEnquiry>) => response.data,
      providesTags: ['Enquiries'],
    }),

    updateEnquiry: builder.mutation<IEnquiry, UpdateEnquiryInput>({
      query: ({ id, data }) => ({
        url: '/enquiries/' + encodeURIComponent(id),
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: ApiResponse<IEnquiry>) => response.data,
      invalidatesTags: ['Enquiries'],
    }),

    deleteEnquiry: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({ url: '/enquiries/' + encodeURIComponent(id), method: 'DELETE' }),
      invalidatesTags: ['Enquiries'],
    }),

    getContactContent: builder.query<IContactContent, void>({
      query: () => '/contact-content',
      transformResponse: (response: ApiResponse<IContactContent>) => response.data,
      providesTags: ['ContactContent'],
    }),

    // PUT requires the entire content object. Do not send partial groups.
    updateContactContent: builder.mutation<IContactContent, IContactContent>({
      query: (body) => ({ url: '/contact-content', method: 'PUT', body }),
      transformResponse: (response: ApiResponse<IContactContent>) => response.data,
      invalidatesTags: ['ContactContent'],
    }),
  }),
})

export const {
  useGetEnquiriesQuery,
  useGetEnquiryQuery,
  useLazyGetEnquiryQuery,
  useUpdateEnquiryMutation,
  useDeleteEnquiryMutation,
  useGetContactContentQuery,
  useUpdateContactContentMutation,
} = enquiriesApi
