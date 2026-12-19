import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

export type Language = 'en' | 'ar'
export type ILocalizedString = Record<Language, string>

export interface IHeading {
  badge: ILocalizedString
  title: ILocalizedString
  highlightedTitle: ILocalizedString
}
export interface ITextItem {
  title: ILocalizedString
  description: ILocalizedString
}
export interface ICareersSection {
  banner: IHeading & {
    description: ILocalizedString
    counters: { value: ILocalizedString; label: ILocalizedString }[]
  }
  hiring: IHeading & {
    steps: ITextItem[]
  }
  listing: { badge: ILocalizedString; title: ILocalizedString }
  details: {
    responsibilitiesTitle: ILocalizedString
    requirementsTitle: ILocalizedString
    applyTitle: ILocalizedString
    applyDescription: ILocalizedString
    submitLabel: ILocalizedString
    fields: Record<
      'name' | 'email' | 'phone' | 'linkedin' | 'note',
      {
        label: ILocalizedString
        placeholder: ILocalizedString
      }
    >
  }
}
export interface ICareerRole {
  id: string
  slug: string
  department: ILocalizedString
  title: ILocalizedString
  description: ILocalizedString
  location: ILocalizedString
  type: ILocalizedString
  summary: ILocalizedString
  responsibilities: ITextItem[]
  requirements: ILocalizedString[]
  status: 'draft' | 'open' | 'closed'
  order: number
}
export interface ICareersPage {
  section: ICareersSection
  roles: ICareerRole[]
}
export type ApplicationStatus = 'new' | 'reviewing' | 'shortlisted' | 'rejected' | 'hired'
export interface ICareerApplication {
  _id: string
  roleId: string
  roleSlug: string
  roleTitle: ILocalizedString
  name: string
  email: string
  phone: string
  linkedin: string
  note: string
  language: Language
  status: ApplicationStatus
  adminNotes: string
  createdAt?: string
  updatedAt?: string
}

export const roleStatuses = ['draft', 'open', 'closed'] as const
export const applicationStatuses = ['new', 'reviewing', 'shortlisted', 'rejected', 'hired'] as const

export type CreateCareerRoleInput = Omit<ICareerRole, 'id'>
export type UpdateCareerRoleInput = { id: string; data: Partial<CreateCareerRoleInput> }
export type UpdateCareerApplicationInput = {
  id: string
  data: Partial<Pick<ICareerApplication, 'status' | 'adminNotes'>>
}
export interface CareerApplicationFilters {
  page?: number
  limit?: number
  status?: ApplicationStatus
  roleId?: string
}

interface ApiResponse<T> {
  success: boolean
  statusCode: number
  data: T
  message?: string
}

export interface CareerApplicationsResponse extends ApiResponse<ICareerApplication[]> {
  pagination: { page: number; limit: number; total: number; pages: number }
}

const pathId = (id: string) => encodeURIComponent(id)

export const careersApi = createApi({
  reducerPath: 'careersApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Careers', 'CareerApplications'],
  endpoints: (builder) => ({
    getAdminCareers: builder.query<ICareersPage, void>({
      query: () => '/careers/admin',
      transformResponse: (res: ApiResponse<ICareersPage>) => res.data,
      providesTags: ['Careers'],
    }),

    // The PUT endpoint requires the complete section, not a partial object.
    updateCareersSection: builder.mutation<ICareersSection, ICareersSection>({
      query: (body) => ({ url: '/careers/section', method: 'PUT', body }),
      transformResponse: (res: ApiResponse<ICareersSection>) => res.data,
      invalidatesTags: ['Careers'],
    }),

    createCareerRole: builder.mutation<ICareerRole, CreateCareerRoleInput>({
      query: (body) => ({ url: '/careers/roles', method: 'POST', body }),
      transformResponse: (res: ApiResponse<ICareerRole>) => res.data,
      invalidatesTags: ['Careers'],
    }),

    updateCareerRole: builder.mutation<ICareerRole, UpdateCareerRoleInput>({
      query: ({ id, data }) => ({ url: '/careers/roles/' + pathId(id), method: 'PATCH', body: data }),
      transformResponse: (res: ApiResponse<ICareerRole>) => res.data,
      invalidatesTags: ['Careers'],
    }),

    deleteCareerRole: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: '/careers/roles/' + pathId(id), method: 'DELETE' }),
      transformResponse: (res: ApiResponse<{ message: string }>) => res.data,
      invalidatesTags: ['Careers'],
    }),

    getCareerApplications: builder.query<CareerApplicationsResponse, CareerApplicationFilters>({
      query: (params) => ({ url: '/careers/applications', params }),
      providesTags: ['CareerApplications'],
    }),

    getCareerApplication: builder.query<ICareerApplication, string>({
      query: (id) => '/careers/applications/' + pathId(id),
      transformResponse: (res: ApiResponse<ICareerApplication>) => res.data,
      providesTags: ['CareerApplications'],
    }),

    updateCareerApplication: builder.mutation<ICareerApplication, UpdateCareerApplicationInput>({
      query: ({ id, data }) => ({ url: '/careers/applications/' + pathId(id), method: 'PATCH', body: data }),
      transformResponse: (res: ApiResponse<ICareerApplication>) => res.data,
      invalidatesTags: ['CareerApplications'],
    }),

    deleteCareerApplication: builder.mutation<{ message: string }, string>({
      query: (id) => ({ url: '/careers/applications/' + pathId(id), method: 'DELETE' }),
      transformResponse: (res: ApiResponse<{ message: string }>) => res.data,
      invalidatesTags: ['CareerApplications'],
    }),
  }),
})

export const {
  useGetAdminCareersQuery,
  useUpdateCareersSectionMutation,
  useCreateCareerRoleMutation,
  useUpdateCareerRoleMutation,
  useDeleteCareerRoleMutation,
  useGetCareerApplicationsQuery,
  useGetCareerApplicationQuery,
  useUpdateCareerApplicationMutation,
  useDeleteCareerApplicationMutation,
} = careersApi
