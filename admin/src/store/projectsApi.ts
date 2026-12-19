// admin/src/store/projectsApi.ts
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
export interface ISeo {
  title: ILocalizedString
  description: ILocalizedString
  keywords: { en: string[]; ar: string[] }
  openGraph: { title: ILocalizedString; description: ILocalizedString; type: 'website' }
}

export type BadgeColor = 'blue' | 'green' | 'yellow' | 'purple' | 'red' | 'gray'
export interface IProjectBadge {
  label: ILocalizedString
  color: BadgeColor
}
export interface IAmenity {
  title: ILocalizedString
  image: ILocalizedMedia
}
export interface IStat {
  label: ILocalizedString
  value: ILocalizedString
}
export interface IAvailableUnit {
  code: string
  community: ILocalizedString
  property: ILocalizedString
  status: ILocalizedString
  type: ILocalizedString
  bedroom: ILocalizedString
  view: ILocalizedString
}
export interface IProjectTestimonial {
  name: ILocalizedString
  role: ILocalizedString
  text: ILocalizedString
  rating: number
  image: ILocalizedMedia
}

export interface IProject {
  id: string
  slug: string
  title: ILocalizedString
  description: ILocalizedString
  destination: ILocalizedString
  image: ILocalizedMedia
  video: ILocalizedMedia
  order: number
  showInMenu: boolean
  banner: IHeading & {
    description: ILocalizedString
    video: ILocalizedMedia
    poster: ILocalizedMedia
    badges: IProjectBadge[]
  }
  details: IHeading & {
    paragraphs: ILocalizedString[]
    image: ILocalizedMedia
    imageAlt: ILocalizedString
  }
  amenities: IHeading & { enabled: boolean; items: IAmenity[] }
  unitSummary: IHeading & { enabled: boolean; counters: IStat[] }
  availableUnits: IHeading & { enabled: boolean; items: IAvailableUnit[] }
  testimonials: IHeading & { enabled: boolean; items: IProjectTestimonial[] }
  seo: ISeo
}

export interface IProjectsSection {
  watermark: ILocalizedMedia
  banner: IHeading & { description: ILocalizedString }
  listing: {
    filterLabel: ILocalizedString
    allLabel: ILocalizedString
    exploreLabel: ILocalizedString
    emptyMessage: ILocalizedString
  }
  menu: {
    heading: ILocalizedString
    viewAll: ILocalizedString
    label: ILocalizedString
    title: ILocalizedString
    cta: ILocalizedString
    image: ILocalizedMedia
  }
  home: IHeading & {
    cta: ILocalizedString
    galleryTitle: ILocalizedString
    showcaseLabel: ILocalizedString
    gallery: ILocalizedMedia[]
    showcase: ILocalizedMedia[]
    showStats: boolean
    stats: IStat[]
  }
  unitTable: {
    columns: Record<'community' | 'property' | 'code' | 'status' | 'type' | 'bedroom' | 'view', ILocalizedString>
    pageSizes: number[]
    show: ILocalizedString
    entries: ILocalizedString
    searchPlaceholder: ILocalizedString
    emptyMessage: ILocalizedString
    showing: ILocalizedString
    to: ILocalizedString
    of: ILocalizedString
    previous: ILocalizedString
    next: ILocalizedString
  }
  controls: {
    playVideo: ILocalizedString
    pauseVideo: ILocalizedString
    soundOn: ILocalizedString
    soundOff: ILocalizedString
    previousReview: ILocalizedString
    nextReview: ILocalizedString
    openPhoto: ILocalizedString
    closeGallery: ILocalizedString
    previousPhoto: ILocalizedString
    nextPhoto: ILocalizedString
    galleryLabel: ILocalizedString
  }
  enquiryForm: IHeading & {
    description: ILocalizedString
    quoteTitle: ILocalizedString
    quoteSubtitle: ILocalizedString
    countryCode: string
    locations: ILocalizedString[]
    interests: ILocalizedString[]
    clientImages: ILocalizedMedia[]
    trustedTitle: ILocalizedString
    trustedText: ILocalizedString
    labels: Record<string, ILocalizedString>
  }
  seo: ISeo
}
export interface IProjectsPage {
  section: IProjectsSection
  projects: IProject[]
}

export type ProjectMediaTarget =
  | 'watermark'
  | 'menuImage'
  | 'homeGallery'
  | 'homeShowcase'
  | 'clientImage'
  | 'projectImage'
  | 'projectVideo'
  | 'bannerVideo'
  | 'bannerPoster'
  | 'detailsImage'
  | 'amenityImage'
  | 'testimonialImage'

interface ApiResponse<T> {
  success: boolean
  statusCode: number
  data: T
}

export type CreateProjectInput = Omit<IProject, 'id'>
export type UpdateProjectInput = {
  id: string
  data: Partial<Omit<IProject, 'id' | 'slug'>>
}
export type ProjectMediaInput = {
  target: ProjectMediaTarget
  language: 'en' | 'ar'
  file: File
  id?: string
  index?: number
}
export interface ProjectMediaResponse {
  target: ProjectMediaTarget
  language: 'en' | 'ar'
  id?: string
  index?: number
  media: IMedia
}
export interface DeleteProjectResponse {
  id: string
  message: string
}

const projectUrl = (id: string) => `/projects/${encodeURIComponent(id)}`

export const projectsApi = createApi({
  reducerPath: 'projectsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Projects'],
  endpoints: (builder) => ({
    // Admin reads include disabled inventory and statistics, unlike public reads.
    getProjects: builder.query<IProjectsPage, void>({
      query: () => '/projects/admin',
      transformResponse: (response: ApiResponse<IProjectsPage>) => response.data,
      providesTags: ['Projects'],
    }),
    getProjectsSection: builder.query<IProjectsSection, void>({
      query: () => '/projects/admin',
      transformResponse: (response: ApiResponse<IProjectsPage>) => response.data.section,
      providesTags: ['Projects'],
    }),
    getProject: builder.query<IProject, string>({
      query: (id) => `/projects/admin/${encodeURIComponent(id)}`,
      transformResponse: (response: ApiResponse<IProject>) => response.data,
      providesTags: ['Projects'],
    }),
    createProject: builder.mutation<IProject, CreateProjectInput>({
      query: (data) => ({ url: '/projects', method: 'POST', body: data }),
      transformResponse: (response: ApiResponse<IProject>) => response.data,
      invalidatesTags: ['Projects'],
    }),
    updateProject: builder.mutation<IProject, UpdateProjectInput>({
      query: ({ id, data }) => ({ url: projectUrl(id), method: 'PATCH', body: data }),
      transformResponse: (response: ApiResponse<IProject>) => response.data,
      invalidatesTags: ['Projects'],
    }),
    deleteProject: builder.mutation<DeleteProjectResponse, string>({
      query: (id) => ({ url: projectUrl(id), method: 'DELETE' }),
      transformResponse: (response: ApiResponse<DeleteProjectResponse>) => response.data,
      invalidatesTags: ['Projects'],
    }),
    updateProjectsSection: builder.mutation<IProjectsSection, Partial<IProjectsSection>>({
      query: (data) => ({ url: '/projects/section', method: 'PATCH', body: data }),
      transformResponse: (response: ApiResponse<IProjectsSection>) => response.data,
      invalidatesTags: ['Projects'],
    }),
    updateProjectMedia: builder.mutation<ProjectMediaResponse, ProjectMediaInput>({
      query: ({ target, language, file, id, index }) => {
        const body = new FormData()
        body.append('target', target)
        body.append('language', language)
        body.append('file', file)
        if (id !== undefined) body.append('id', id)
        if (index !== undefined) body.append('index', String(index))
        return { url: '/projects/media', method: 'PATCH', body }
      },
      transformResponse: (response: ApiResponse<ProjectMediaResponse>) => response.data,
      invalidatesTags: ['Projects'],
    }),
  }),
})

export const {
  useGetProjectsQuery,
  useGetProjectsSectionQuery,
  useGetProjectQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useUpdateProjectsSectionMutation,
  useUpdateProjectMediaMutation,
} = projectsApi
