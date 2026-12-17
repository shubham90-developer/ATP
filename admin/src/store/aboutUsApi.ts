// src/store/aboutUsApi.ts
import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

// Types matching the updated ATP About Us backend.
export interface ILocalizedString {
  en: string
  ar: string
}
export interface IMedia {
  url: string
  publicId: string
}
export interface ILocalizedMedia {
  en: IMedia[]
  ar: IMedia[]
}

export interface IHeading {
  badge: ILocalizedString
  title: ILocalizedString
  highlightedTitle: ILocalizedString
  titleSuffix: ILocalizedString
}
export interface ICard {
  number: string
  title: ILocalizedString
  text: ILocalizedString
  icon: string
}
export interface IStat {
  value: ILocalizedString
  label: ILocalizedString
  icon?: string
}
export interface IImageItem {
  id: string
  image: ILocalizedMedia
}
export interface IMethodologyStep extends IImageItem {
  number: string
  title: ILocalizedString
  text: ILocalizedString
  imageSide: 'left' | 'right'
}
export interface IMember extends IImageItem {
  name: ILocalizedString
  role: ILocalizedString
}
export interface ITeamMember extends IMember {
  moveUp: number
  zoom: number
}
export interface IAward extends IImageItem {
  year: number
  by: ILocalizedString
  title: ILocalizedString
}
export interface IAboutContent {
  watermark: ILocalizedMedia
  hero: IHeading & {
    subtitle: ILocalizedString
    description: ILocalizedString
    heroImage: ILocalizedMedia
  }
  globalFootprint: IHeading & {
    locations: { city: ILocalizedString; country: ILocalizedString }[]
  }
  counter: IHeading & { counters: IStat[] }
  methodology: IHeading & { steps: IMethodologyStep[] }
  market: IHeading & {
    quote: ILocalizedString
    quoteAuthor: ILocalizedString
    description: ILocalizedString
    image: ILocalizedMedia
  }
  whoWeServe: IHeading & { cards: ICard[] }
  quote: { text: ILocalizedString; author: ILocalizedString }
  founder: IHeading & {
    paragraphs: ILocalizedString[]
    name: ILocalizedString
    role: ILocalizedString
    imageAlt: ILocalizedString
    image: ILocalizedMedia
  }
  leadershipManagement: IHeading & { cards: ICard[] }
  awards: IHeading & {
    totalLabel: ILocalizedString
    swipeLabel: ILocalizedString
    items: IAward[]
  }
  leadership: IHeading & { members: IMember[] }
  team: IHeading & {
    buttonLabel: ILocalizedString
    buttonHref: string
    members: ITeamMember[]
  }
  successStory: IHeading & { cards: ICard[] }
  faq: IHeading & {
    items: { question: ILocalizedString; answer: ILocalizedString }[]
  }
  homeAbout: IHeading & {
    description: ILocalizedString
    images: IImageItem[]
    stats: IStat[]
    buttonLabel: ILocalizedString
    buttonHref: string
  }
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
export interface IAboutUs extends IAboutContent {
  _id: string
  createdAt?: string
  updatedAt?: string
}
export const MAX_ITEMS = 30
export const IMAGE_TARGETS = [
  'watermark',
  'hero.heroImage',
  'market.image',
  'founder.image',
  'methodology.steps',
  'awards.items',
  'leadership.members',
  'team.members',
  'homeAbout.images',
] as const
export type ImageTarget = (typeof IMAGE_TARGETS)[number]

// Types used by admin components.
export type AboutUs = IAboutUs
export type AboutHero = IAboutContent['hero']
export type HeroText = Omit<AboutHero, 'heroImage'>
export type Language = 'en' | 'ar'

export const ICON_OPTIONS = [
  { value: 'LuDiamond', label: 'Diamond' },
  { value: 'LuCompass', label: 'Compass' },
  { value: 'LuHandshake', label: 'Handshake' },
  { value: 'LuShield', label: 'Shield' },
  { value: 'FiAward', label: 'Award' },
  { value: 'FiMapPin', label: 'Map Pin' },
  { value: 'FiHome', label: 'Home' },
  { value: 'LuLanguages', label: 'Languages' },
] as const

// Text fields and complete list items only. Images go through /image.
type TextOnly<T> = {
  [K in keyof T as T[K] extends ILocalizedMedia ? never : K]: T[K] extends Array<infer Item>
    ? Array<Item extends IImageItem ? Omit<Item, 'image'> : Item>
    : T[K]
}

export type AboutUsPatch = {
  [K in Exclude<keyof IAboutContent, 'watermark' | 'seo'>]?: Partial<TextOnly<IAboutContent[K]>>
} & {
  seo?: Partial<Omit<IAboutContent['seo'], 'openGraph'>> & {
    openGraph?: Partial<IAboutContent['seo']['openGraph']>
  }
}

export type AboutImageInput = {
  language: Language
  image: File
} & (
  | {
      target: 'watermark' | 'hero.heroImage' | 'market.image' | 'founder.image'
      itemId?: never
    }
  | {
      target: 'methodology.steps' | 'awards.items' | 'leadership.members' | 'team.members' | 'homeAbout.images'
      itemId: string
    }
)

interface ApiResponse<T> {
  success: boolean
  statusCode: number
  message?: string
  data: T
}

interface DeleteResponse {
  success: boolean
  statusCode: number
  message: string
}

const ABOUT_US_TAG = { type: 'AboutUs', id: 'ONE' } as const

const buildImageFormData = ({ target, language, itemId, image }: AboutImageInput) => {
  const formData = new FormData()
  formData.append('target', target)
  formData.append('language', language)
  if (itemId) formData.append('itemId', itemId)
  formData.append('image', image)
  return formData
}

export const aboutUsApi = createApi({
  reducerPath: 'aboutUsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['AboutUs'],

  endpoints: (builder) => ({
    // The backend creates default content automatically on first GET.
    getAboutUs: builder.query<AboutUs, void>({
      query: () => '/about-us',
      transformResponse: (response: ApiResponse<AboutUs>) => response.data,
      providesTags: [ABOUT_US_TAG],
    }),

    // Optional: use only when the singleton does not exist yet.
    createAboutUs: builder.mutation<AboutUs, AboutUsPatch | void>({
      query: (data) => ({
        url: '/about-us',
        method: 'POST',
        body: data ?? {},
      }),
      transformResponse: (response: ApiResponse<AboutUs>) => response.data,
      invalidatesTags: [ABOUT_US_TAG],
    }),

    // Update any section or several sections in a single JSON request.
    updateAboutUs: builder.mutation<AboutUs, AboutUsPatch>({
      query: (data) => ({
        url: '/about-us',
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (response: ApiResponse<AboutUs>) => response.data,
      invalidatesTags: [ABOUT_US_TAG],
    }),

    // Convenient hero-only text update. Upload images separately.
    updateHero: builder.mutation<AboutUs, { hero: Partial<HeroText> }>({
      query: ({ hero }) => ({
        url: '/about-us',
        method: 'PATCH',
        body: { hero },
      }),
      transformResponse: (response: ApiResponse<AboutUs>) => response.data,
      invalidatesTags: [ABOUT_US_TAG],
    }),

    // Upload a replacement image for one language.
    updateAboutUsImage: builder.mutation<AboutUs, AboutImageInput>({
      query: (data) => ({
        url: '/about-us/image',
        method: 'PATCH',
        body: buildImageFormData(data),
      }),
      transformResponse: (response: ApiResponse<AboutUs>) => response.data,
      invalidatesTags: [ABOUT_US_TAG],
    }),

    // Delete the singleton. The next GET recreates default content.
    deleteAboutUs: builder.mutation<DeleteResponse, void>({
      query: () => ({
        url: '/about-us',
        method: 'DELETE',
      }),
      invalidatesTags: [ABOUT_US_TAG],
    }),
  }),
})

export const {
  useGetAboutUsQuery,
  useCreateAboutUsMutation,
  useUpdateAboutUsMutation,
  useUpdateHeroMutation,
  useUpdateAboutUsImageMutation,
  useDeleteAboutUsMutation,
} = aboutUsApi
