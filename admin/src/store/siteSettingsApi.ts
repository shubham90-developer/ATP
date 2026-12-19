import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

export type Localized = { en: string; ar: string }
export type Media = { url: string; publicId: string }
export type FooterLink = { label: Localized; href: string }
export type FooterColumn = { title: Localized; links: FooterLink[] }
export type PropertyPortal = { label: string; href: string; logo: Media }

export interface SiteSettings {
  _id?: string
  singleton: string
  companyName: Localized
  tagline: Localized
  address: Localized
  officeHours: Localized
  footerDescription: Localized
  copyright: Localized
  footerQuickLinksTitle: Localized
  footerServicesTitle: Localized
  footerContactTitle: Localized
  headerFollowTitle: Localized
  whatsappCta: Localized
  footerColumns: FooterColumn[]
  footerAddressHref: string
  footerLegalLinks: FooterLink[]
  phone: string
  alternatePhone: string
  email: string
  whatsapp: string
  googleMapsUrl: string
  mapEmbedUrl: string
  socials: {
    facebook: string
    instagram: string
    tiktok: string
    threads: string
    youtube: string
    linkedin: string
    x: string
  }
  propertyPortals: {
    bayut: PropertyPortal
    dubizzle: PropertyPortal
  }
  logo: Media
  footerLogo: Media
  favicon: Media
  createdAt?: string
  updatedAt?: string
}

export type SettingsImageField = 'logo' | 'footerLogo' | 'favicon' | 'bayutLogo' | 'dubizzleLogo'
export type SettingsFiles = Partial<Record<SettingsImageField, File>>
export type PortalKey = keyof SiteSettings['propertyPortals']
export type SocialKey = keyof SiteSettings['socials']

// Media metadata and MongoDB identifiers must never be edited as text.
export type SiteSettingsPatch = Partial<
  Omit<SiteSettings, '_id' | 'singleton' | 'createdAt' | 'updatedAt' | 'logo' | 'footerLogo' | 'favicon' | 'socials' | 'propertyPortals'>
> & {
  socials?: Partial<SiteSettings['socials']>
  propertyPortals?: Partial<Record<PortalKey, Partial<Pick<PropertyPortal, 'label' | 'href'>>>>
}

export interface UpdateSiteSettingsRequest {
  data: SiteSettingsPatch
  files?: SettingsFiles
}

interface SettingsResponse {
  success: boolean
  message?: string
  data: SiteSettings
}

const toFormData = ({ data, files }: UpdateSiteSettingsRequest) => {
  const body = new FormData()
  body.append('data', JSON.stringify(data))
  for (const [field, file] of Object.entries(files ?? {})) {
    if (file) body.append(field, file)
  }
  return body
}

export const siteSettingsApi = createApi({
  reducerPath: 'siteSettingsApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['SiteSettings'],
  endpoints: (builder) => ({
    getSiteSettings: builder.query<SiteSettings, void>({
      query: () => '/settings',
      transformResponse: (response: SettingsResponse) => response.data,
      providesTags: ['SiteSettings'],
    }),

    updateSiteSettings: builder.mutation<SiteSettings, UpdateSiteSettingsRequest>({
      query: (args) => ({
        url: '/settings',
        method: 'PATCH',
        body: toFormData(args),
      }),
      transformResponse: (response: SettingsResponse) => response.data,
      invalidatesTags: (_result, error) => (error ? [] : ['SiteSettings']),
    }),
  }),
})

export const { useGetSiteSettingsQuery, useUpdateSiteSettingsMutation } = siteSettingsApi
