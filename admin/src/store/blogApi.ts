import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

export type Language = 'en' | 'ar'
export type ILocalized<T = string> = Record<Language, T>
export type ILocalizedString = ILocalized<string>

export interface IMedia {
  url: string
  publicId: string
}

export type ILocalizedMedia = ILocalized<IMedia>

export interface IBlogArticle {
  _id: string
  slug: string
  title: ILocalizedString
  category: ILocalizedString
  author: ILocalizedString
  date: string
  readTime: ILocalizedString
  description: ILocalizedString
  subtitle: ILocalizedString
  content: ILocalized<string[]>
  image: ILocalizedMedia
  featured: boolean
  showOnHome: boolean
  status: 'draft' | 'published'
  order: number
  createdAt?: string
  updatedAt?: string
}

export interface IBlogHeading {
  badge: ILocalizedString
  title: ILocalizedString
  highlightedTitle: ILocalizedString
  description: ILocalizedString
}

export interface IBlogSection {
  home: IBlogHeading & { buttonLabel: ILocalizedString }
  listing: IBlogHeading & { readMoreLabel: ILocalizedString }
  labels: {
    home: ILocalizedString
    insights: ILocalizedString
    by: ILocalizedString
  }
  seo: {
    title: ILocalizedString
    description: ILocalizedString
    keywords: ILocalized<string[]>
    openGraph: {
      title: ILocalizedString
      description: ILocalizedString
    }
  }
}

export interface IBlogContent {
  section: IBlogSection
  articles: IBlogArticle[]
}

type ArticleFields = Omit<IBlogArticle, '_id' | 'createdAt' | 'updatedAt'>
type DefaultFields = 'featured' | 'showOnHome' | 'status' | 'order'

export type CreateBlogInput = Omit<ArticleFields, DefaultFields> & Partial<Pick<ArticleFields, DefaultFields>>

export interface UpdateBlogInput {
  id: string
  data: Partial<ArticleFields>
}

// Each supplied group must be complete, as required by backend validation.
export type UpdateBlogSectionInput = Partial<IBlogSection>

interface ApiResponse<T> {
  success: boolean
  statusCode: number
  data: T
}

export const blogApi = createApi({
  reducerPath: 'blogApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['Blog'],
  endpoints: (builder) => ({
    // Admin: list every article, including drafts.
    getAdminBlogs: builder.query<IBlogContent, void>({
      query: () => '/blog/admin',
      transformResponse: (res: ApiResponse<IBlogContent>) => res.data,
      providesTags: ['Blog'],
    }),

    // Public data, useful for admin preview.
    getBlogSection: builder.query<IBlogContent, void>({
      query: () => '/blog',
      transformResponse: (res: ApiResponse<IBlogContent>) => res.data,
      providesTags: ['Blog'],
    }),

    getPublishedArticle: builder.query<IBlogArticle, string>({
      query: (slug) => '/blog/articles/' + encodeURIComponent(slug),
      transformResponse: (res: ApiResponse<IBlogArticle>) => res.data,
      providesTags: ['Blog'],
    }),

    createBlog: builder.mutation<IBlogArticle, CreateBlogInput>({
      query: (body) => ({
        url: '/blog/articles',
        method: 'POST',
        body,
      }),
      transformResponse: (res: ApiResponse<IBlogArticle>) => res.data,
      invalidatesTags: ['Blog'],
    }),

    updateBlog: builder.mutation<IBlogArticle, UpdateBlogInput>({
      query: ({ id, data }) => ({
        url: '/blog/articles/' + encodeURIComponent(id),
        method: 'PATCH',
        body: data,
      }),
      transformResponse: (res: ApiResponse<IBlogArticle>) => res.data,
      invalidatesTags: ['Blog'],
    }),

    deleteBlog: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: '/blog/articles/' + encodeURIComponent(id),
        method: 'DELETE',
      }),
      transformResponse: (res: ApiResponse<{ message: string }>) => res.data,
      invalidatesTags: ['Blog'],
    }),

    updateBlogSection: builder.mutation<IBlogSection, UpdateBlogSectionInput>({
      query: (body) => ({
        url: '/blog/section',
        method: 'PATCH',
        body,
      }),
      transformResponse: (res: ApiResponse<IBlogSection>) => res.data,
      invalidatesTags: ['Blog'],
    }),

    // Upload first, then pass returned media to create/updateBlog.
    uploadBlogImage: builder.mutation<IMedia, File>({
      query: (file) => {
        const body = new FormData()
        body.append('image', file)
        return {
          url: '/blog/image',
          method: 'POST',
          body,
        }
      },
      transformResponse: (res: ApiResponse<IMedia>) => res.data,
    }),
  }),
})

export const {
  useGetAdminBlogsQuery,
  useGetBlogSectionQuery,
  useGetPublishedArticleQuery,
  useCreateBlogMutation,
  useUpdateBlogMutation,
  useDeleteBlogMutation,
  useUpdateBlogSectionMutation,
  useUploadBlogImageMutation,
} = blogApi
