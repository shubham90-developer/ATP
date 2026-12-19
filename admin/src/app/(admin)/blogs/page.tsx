/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, type FormEvent } from 'react'
import { Modal } from 'react-bootstrap'
import {
  useGetAdminBlogsQuery,
  useCreateBlogMutation,
  useUpdateBlogMutation,
  useDeleteBlogMutation,
  useUpdateBlogSectionMutation,
  useUploadBlogImageMutation,
  type IBlogArticle,
  type IBlogSection,
  type ILocalizedString,
  type Language,
  type CreateBlogInput,
} from '@/store/blogApi'

type ArticleDraft = Omit<IBlogArticle, '_id' | 'createdAt' | 'updatedAt' | 'content'> & {
  content: ILocalizedString
}

type SectionDraft = Omit<IBlogSection, 'seo'> & {
  seo: Omit<IBlogSection['seo'], 'keywords'> & { keywords: ILocalizedString }
}

type Editor = { mode: 'article'; id: string | null; value: ArticleDraft } | { mode: 'section'; value: SectionDraft }

const LANGS = ['en', 'ar'] as const
const languageLabel = { en: 'English', ar: 'Arabic' }
const empty = (): ILocalizedString => ({ en: '', ar: '' })
const emptyMedia = () => ({ url: '', publicId: '' })
const frontendUrl = (process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '')
const imageUrl = (url: string) => (url.startsWith('/') && !url.startsWith('//') ? frontendUrl + url : url)

const articleFields = [
  { key: 'title', label: 'Title' },
  { key: 'category', label: 'Category' },
  { key: 'author', label: 'Author' },
  { key: 'readTime', label: 'Reading time' },
  { key: 'description', label: 'Short description' },
  { key: 'subtitle', label: 'Article subheading' },
  { key: 'content', label: 'Article paragraphs (separate with a blank line)' },
] as const

const headingFields = [
  { key: 'badge', label: 'Badge' },
  { key: 'title', label: 'Heading' },
  { key: 'highlightedTitle', label: 'Highlighted heading' },
  { key: 'description', label: 'Description' },
] as const

function newArticle(order: number): ArticleDraft {
  return {
    slug: '',
    title: empty(),
    category: empty(),
    author: empty(),
    date: '',
    readTime: empty(),
    description: empty(),
    subtitle: empty(),
    content: empty(),
    image: { en: emptyMedia(), ar: emptyMedia() },
    featured: false,
    showOnHome: true,
    status: 'draft',
    order,
  }
}

// Explicitly omit MongoDB fields from mutation payloads.
function editArticle(article: IBlogArticle): ArticleDraft {
  const { slug, title, category, author, date, readTime, description, subtitle, content, image, featured, showOnHome, status, order } = article
  return {
    slug,
    title,
    category,
    author,
    date,
    readTime,
    description,
    subtitle,
    content: { en: content.en.join('\n\n'), ar: content.ar.join('\n\n') },
    image,
    featured,
    showOnHome,
    status,
    order,
  }
}

function editSection(section: IBlogSection): SectionDraft {
  return {
    ...section,
    seo: {
      ...section.seo,
      keywords: { en: section.seo.keywords.en.join('\n'), ar: section.seo.keywords.ar.join('\n') },
    },
  }
}

function errorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = error.data
    if (data && typeof data === 'object') {
      const message = 'message' in data && typeof data.message === 'string' ? data.message : 'Request failed'
      if ('errors' in data && Array.isArray(data.errors)) {
        const issues = data.errors
          .map((issue: unknown) => {
            if (!issue || typeof issue !== 'object' || !('message' in issue) || typeof issue.message !== 'string') return ''
            const path = 'path' in issue && Array.isArray(issue.path) ? issue.path.join('.') : ''
            return path ? path + ': ' + issue.message : issue.message
          })
          .filter(Boolean)
        if (issues.length) return message + '. ' + issues.join('; ')
      }
      return message
    }
  }
  if (error instanceof Error) return error.message
  return 'Request failed. Please try again.'
}

const splitParagraphs = (value: string) =>
  value
    .split(/\r?\n\s*\r?\n/)
    .map((part) => part.trim())
    .filter(Boolean)
const splitKeywords = (value: string) =>
  value
    .split(/\r?\n/)
    .map((part) => part.trim())
    .filter(Boolean)

export default function BlogsPage() {
  const { data, isLoading, isFetching, isError, refetch } = useGetAdminBlogsQuery()
  const [createBlog] = useCreateBlogMutation()
  const [updateBlog] = useUpdateBlogMutation()
  const [deleteBlog] = useDeleteBlogMutation()
  const [updateSection] = useUpdateBlogSectionMutation()
  const [uploadImage] = useUploadBlogImageMutation()

  const [editor, setEditor] = useState<Editor | null>(null)
  const [pending, setPending] = useState<Partial<Record<Language, File>>>({})
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'draft' | 'published'>('all')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState<{ type: 'success' | 'danger'; message: string } | null>(null)

  const articles = data?.articles ?? []
  const visible = articles.filter((item) => {
    const q = search.trim().toLowerCase()
    const matches = [item.title.en, item.title.ar, item.slug, item.category.en, item.category.ar, item.author.en, item.author.ar].some((value) =>
      value.toLowerCase().includes(q),
    )
    return matches && (filter === 'all' || item.status === filter)
  })
  const busy = saving || deleting !== null

  function open(next: Editor) {
    setPending({})
    setFormError('')
    setNotice(null)
    setEditor(next)
  }

  function close() {
    if (saving) return
    setEditor(null)
    setFormError('')
    setPending({})
  }

  function changeArticle<K extends keyof ArticleDraft>(key: K, value: ArticleDraft[K]) {
    setEditor((prev) => (prev?.mode === 'article' ? { ...prev, value: { ...prev.value, [key]: value } } : prev))
  }

  function changeSection(updater: (value: SectionDraft) => SectionDraft) {
    setEditor((prev) => (prev?.mode === 'section' ? { ...prev, value: updater(prev.value) } : prev))
  }

  // Renders pairs of inputs without creating any additional component files.
  function localizedInput(id: string, label: string, value: ILocalizedString, onChange: (next: ILocalizedString) => void, rows = 0) {
    return (
      <div className="mb-3" key={id}>
        <div className="fw-semibold mb-2">{label}</div>
        <div className="row g-2">
          {LANGS.map((lang) => (
            <div className="col-md-6" key={lang}>
              <label className="form-label small" htmlFor={id + '-' + lang}>
                {languageLabel[lang]}
              </label>
              {rows ? (
                <textarea
                  id={id + '-' + lang}
                  className="form-control"
                  rows={rows}
                  required
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  lang={lang}
                  value={value[lang]}
                  onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
                />
              ) : (
                <input
                  id={id + '-' + lang}
                  className="form-control"
                  required
                  maxLength={10000}
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  lang={lang}
                  value={value[lang]}
                  onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  const selectImage = (lang: Language, file?: File) => {
    if (file && (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024)) {
      setFormError('Choose an image of 10 MB or smaller.')
      setPending((prev) => ({ ...prev, [lang]: undefined }))
      return false
    }
    setFormError('')
    setPending((prev) => ({ ...prev, [lang]: file }))
    return true
  }

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editor || busy) return
    setFormError('')

    if (editor.mode === 'article') {
      const draft = editor.value
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug.trim())) {
        setFormError('Slug must contain lowercase letters, numbers and hyphens.')
        return
      }
      if (articleFields.some(({ key }) => LANGS.some((lang) => !draft[key][lang].trim()))) {
        setFormError('Complete every English and Arabic text field.')
        return
      }
      if (draft.status === 'published' && !LANGS.some((lang) => pending[lang] || draft.image[lang].url)) {
        setFormError('Upload at least one cover image before publishing.')
        return
      }
      if (!Number.isInteger(draft.order) || draft.order < 0 || draft.order > 100000) {
        setFormError('Order must be a whole number between 0 and 100000.')
        return
      }
    }

    setSaving(true)
    try {
      if (editor.mode === 'article') {
        const draft = editor.value
        const images = { ...draft.image }

        // Upload only selected files and preserve images in other languages.
        // Store successful uploads in the draft so a failed save can be retried.
        for (const lang of LANGS) {
          const file = pending[lang]
          if (!file) continue
          const uploaded = await uploadImage(file).unwrap()
          images[lang] = uploaded
          setEditor((prev) =>
            prev?.mode === 'article' ? { ...prev, value: { ...prev.value, image: { ...prev.value.image, [lang]: uploaded } } } : prev,
          )
          setPending((prev) => ({ ...prev, [lang]: undefined }))
        }

        const payload: CreateBlogInput = {
          ...draft,
          slug: draft.slug.trim(),
          image: images,
          content: {
            en: splitParagraphs(draft.content.en),
            ar: splitParagraphs(draft.content.ar),
          },
        }

        if (editor.id) await updateBlog({ id: editor.id, data: payload }).unwrap()
        else await createBlog(payload).unwrap()
        setNotice({ type: 'success', message: editor.id ? 'Blog updated successfully.' : 'Blog created successfully.' })
      } else {
        const section: IBlogSection = {
          ...editor.value,
          seo: {
            ...editor.value.seo,
            keywords: {
              en: splitKeywords(editor.value.seo.keywords.en),
              ar: splitKeywords(editor.value.seo.keywords.ar),
            },
          },
        }
        await updateSection(section).unwrap()
        setNotice({ type: 'success', message: 'Blog section saved successfully.' })
      }

      setEditor(null)
      setPending({})
    } catch (error) {
      setFormError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const remove = async (article: IBlogArticle) => {
    if (busy || !window.confirm('Delete "' + article.title.en + '"? This cannot be undone.')) return
    setDeleting(article._id)
    setNotice(null)
    try {
      await deleteBlog(article._id).unwrap()
      setNotice({ type: 'success', message: 'Blog deleted successfully.' })
    } catch (error) {
      setNotice({ type: 'danger', message: errorMessage(error) })
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="p-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h5 className="fw-bold mb-0">Blogs &amp; Insights</h5>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-primary"
            disabled={!data?.section || busy || isFetching}
            onClick={() => {
              if (data?.section) open({ mode: 'section', value: editSection(data.section) })
            }}>
            Edit Section
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!data || busy || isFetching}
            onClick={() =>
              open({ mode: 'article', id: null, value: newArticle(Math.min(100000, Math.max(-1, ...articles.map((a) => a.order)) + 1)) })
            }>
            Add Blog
          </button>
        </div>
      </div>

      {notice && (
        <div className={'alert alert-' + notice.type} role="alert">
          {notice.message}
        </div>
      )}

      {isLoading ? (
        <p className="text-muted">Loading blogs...</p>
      ) : isError && !data ? (
        <div className="alert alert-danger">
          Unable to load blogs.{' '}
          <button
            type="button"
            className="btn btn-sm btn-light"
            onClick={() => {
              void refetch()
            }}>
            Retry
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="card-body">
            <div className="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
              <input
                type="search"
                className="form-control"
                style={{ maxWidth: 340 }}
                placeholder="Search blogs..."
                aria-label="Search blogs"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                className="form-select w-auto"
                aria-label="Filter blog status"
                value={filter}
                onChange={(e) => setFilter(e.target.value === 'draft' ? 'draft' : e.target.value === 'published' ? 'published' : 'all')}>
                <option value="all">All statuses</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            {isFetching && <div className="small text-muted mb-2">Refreshing...</div>}
            {isError && data && (
              <div className="alert alert-warning">
                Could not refresh blogs.{' '}
                <button
                  type="button"
                  className="btn btn-sm btn-light"
                  onClick={() => {
                    void refetch()
                  }}>
                  Retry
                </button>
              </div>
            )}
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Visibility</th>
                    <th>Order</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((article) => {
                    const cover = article.image.en.url || article.image.ar.url
                    return (
                      <tr key={article._id}>
                        <td>
                          {cover ? (
                            <img
                              src={imageUrl(cover)}
                              alt={article.title.en}
                              loading="lazy"
                              className="rounded"
                              style={{ width: 100, height: 64, objectFit: 'cover' }}
                            />
                          ) : (
                            <span className="text-muted small">No image</span>
                          )}
                        </td>
                        <td style={{ minWidth: 220 }}>
                          <div className="fw-semibold">{article.title.en}</div>
                          <div className="small text-muted" lang="ar" dir="rtl">
                            {article.title.ar}
                          </div>
                          <div className="small text-break text-muted">{article.slug}</div>
                        </td>
                        <td>{article.category.en}</td>
                        <td className="text-nowrap">{article.date}</td>
                        <td>
                          <span className={'badge ' + (article.status === 'published' ? 'bg-success' : 'bg-secondary')}>{article.status}</span>
                        </td>
                        <td>
                          {article.featured && <span className="badge bg-info me-1">Featured</span>}
                          {article.showOnHome && <span className="badge bg-primary">Home</span>}
                          {!article.featured && !article.showOnHome && <span className="small text-muted">Blog only</span>}
                        </td>
                        <td>{article.order}</td>
                        <td>
                          <div className="d-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary"
                              disabled={busy || isFetching}
                              onClick={() => open({ mode: 'article', id: article._id, value: editArticle(article) })}>
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              disabled={busy || isFetching}
                              onClick={() => {
                                void remove(article)
                              }}>
                              {deleting === article._id ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {!visible.length && (
                    <tr>
                      <td colSpan={8} className="text-center text-muted py-4">
                        No blogs found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <Modal show={editor !== null} onHide={close} size="xl" scrollable backdrop={saving ? 'static' : true} keyboard={!saving}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title>
            {editor?.mode === 'section' ? 'Edit Blog Section' : editor?.mode === 'article' && editor.id ? 'Edit Blog' : 'Add Blog'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editor && (
            <form id="blog-editor-form" onSubmit={save}>
              <fieldset disabled={saving}>
                {formError && (
                  <div className="alert alert-danger" role="alert">
                    {formError}
                  </div>
                )}
                {editor.mode === 'article' ? (
                  <>
                    {articleFields.map(({ key, label }) =>
                      localizedInput(
                        'article-' + key,
                        label,
                        editor.value[key],
                        (value) => changeArticle(key, value),
                        key === 'content' ? 9 : key === 'description' ? 4 : 0,
                      ),
                    )}
                    <div className="row g-3 mb-4">
                      <div className="col-md-6">
                        <label className="form-label" htmlFor="slug">
                          URL Slug
                        </label>
                        <div className="input-group">
                          <input
                            id="slug"
                            className="form-control"
                            value={editor.value.slug}
                            required
                            maxLength={150}
                            placeholder="property-management-benefits"
                            onChange={(e) => changeArticle('slug', e.target.value)}
                          />
                          <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() =>
                              changeArticle(
                                'slug',
                                editor.value.title.en
                                  .toLowerCase()
                                  .normalize('NFKD')
                                  .replace(/[^a-z0-9]+/g, '-')
                                  .replace(/^-|-$/g, '')
                                  .slice(0, 150)
                                  .replace(/-$/, ''),
                              )
                            }>
                            Generate
                          </button>
                        </div>
                      </div>
                      <div className="col-md-3">
                        <label className="form-label" htmlFor="date">
                          Publication date
                        </label>
                        <input
                          id="date"
                          className="form-control"
                          type="date"
                          required
                          value={editor.value.date}
                          onChange={(e) => changeArticle('date', e.target.value)}
                        />
                      </div>
                      <div className="col-md-3">
                        <label className="form-label" htmlFor="order">
                          Order
                        </label>
                        <input
                          id="order"
                          className="form-control"
                          type="number"
                          required
                          min={0}
                          max={100000}
                          step={1}
                          value={editor.value.order}
                          onChange={(e) => changeArticle('order', Number(e.target.value))}
                        />
                      </div>
                      <div className="col-md-4">
                        <label className="form-label" htmlFor="status">
                          Status
                        </label>
                        <select
                          id="status"
                          className="form-select"
                          value={editor.value.status}
                          onChange={(e) => changeArticle('status', e.target.value === 'published' ? 'published' : 'draft')}>
                          <option value="draft">Draft</option>
                          <option value="published">Published</option>
                        </select>
                      </div>
                      <div className="col-md-8 d-flex flex-wrap align-items-end gap-4 pb-2">
                        <label className="form-check mb-0">
                          <input
                            type="checkbox"
                            className="form-check-input"
                            checked={editor.value.featured}
                            onChange={(e) => changeArticle('featured', e.target.checked)}
                          />{' '}
                          Featured blog
                        </label>
                        <label className="form-check mb-0">
                          <input
                            type="checkbox"
                            className="form-check-input"
                            checked={editor.value.showOnHome}
                            onChange={(e) => changeArticle('showOnHome', e.target.checked)}
                          />{' '}
                          Show on homepage
                        </label>
                      </div>
                    </div>
                    <h6 className="border-top pt-3">Cover images</h6>
                    <p className="small text-muted">Upload up to 10 MB per image. Files are uploaded to Cloudinary when you save.</p>
                    <div className="row g-3">
                      {LANGS.map((lang) => {
                        const current = editor.value.image[lang]
                        return (
                          <div className="col-md-6" key={lang}>
                            <label className="form-label" htmlFor={'image-' + lang}>
                              {languageLabel[lang]} image
                            </label>
                            {current.url && (
                              <div className="mb-2">
                                <img
                                  src={imageUrl(current.url)}
                                  alt={languageLabel[lang] + ' cover'}
                                  className="rounded w-100"
                                  style={{ height: 170, objectFit: 'cover' }}
                                />
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger mt-2"
                                  onClick={() => changeArticle('image', { ...editor.value.image, [lang]: emptyMedia() })}>
                                  Remove current image
                                </button>
                              </div>
                            )}
                            <input
                              id={'image-' + lang}
                              type="file"
                              className="form-control"
                              accept="image/*"
                              onChange={(e) => {
                                if (!selectImage(lang, e.target.files?.[0])) e.target.value = ''
                              }}
                            />
                            {pending[lang] && <div className="small text-muted mt-1">{pending[lang]?.name} selected</div>}
                          </div>
                        )
                      })}
                    </div>
                  </>
                ) : (
                  <>
                    <h6 className="mb-3">Homepage blog section</h6>
                    {headingFields.map(({ key, label }) =>
                      localizedInput(
                        'home-' + key,
                        label,
                        editor.value.home[key],
                        (value) => changeSection((current) => ({ ...current, home: { ...current.home, [key]: value } })),
                        key === 'description' ? 3 : 0,
                      ),
                    )}
                    {localizedInput('home-button', 'View more button', editor.value.home.buttonLabel, (value) =>
                      changeSection((current) => ({ ...current, home: { ...current.home, buttonLabel: value } })),
                    )}

                    <h6 className="border-top pt-3 mt-4 mb-3">Blog page banner</h6>
                    {headingFields.map(({ key, label }) =>
                      localizedInput(
                        'listing-' + key,
                        label,
                        editor.value.listing[key],
                        (value) => changeSection((current) => ({ ...current, listing: { ...current.listing, [key]: value } })),
                        key === 'description' ? 3 : 0,
                      ),
                    )}
                    {localizedInput('listing-button', 'Read more button', editor.value.listing.readMoreLabel, (value) =>
                      changeSection((current) => ({ ...current, listing: { ...current.listing, readMoreLabel: value } })),
                    )}

                    <h6 className="border-top pt-3 mt-4 mb-3">Article labels</h6>
                    {(['home', 'insights', 'by'] as const).map((key) =>
                      localizedInput(
                        'label-' + key,
                        key === 'by' ? 'Author prefix' : key === 'home' ? 'Home breadcrumb' : 'Insights breadcrumb',
                        editor.value.labels[key],
                        (value) => changeSection((current) => ({ ...current, labels: { ...current.labels, [key]: value } })),
                      ),
                    )}

                    <h6 className="border-top pt-3 mt-4 mb-3">SEO settings</h6>
                    {localizedInput('seo-title', 'SEO title', editor.value.seo.title, (value) =>
                      changeSection((current) => ({ ...current, seo: { ...current.seo, title: value } })),
                    )}
                    {localizedInput(
                      'seo-description',
                      'SEO description',
                      editor.value.seo.description,
                      (value) => changeSection((current) => ({ ...current, seo: { ...current.seo, description: value } })),
                      3,
                    )}
                    {localizedInput(
                      'seo-keywords',
                      'Keywords (one per line)',
                      editor.value.seo.keywords,
                      (value) => changeSection((current) => ({ ...current, seo: { ...current.seo, keywords: value } })),
                      4,
                    )}
                    {localizedInput('og-title', 'Open Graph title', editor.value.seo.openGraph.title, (value) =>
                      changeSection((current) => ({ ...current, seo: { ...current.seo, openGraph: { ...current.seo.openGraph, title: value } } })),
                    )}
                    {localizedInput(
                      'og-description',
                      'Open Graph description',
                      editor.value.seo.openGraph.description,
                      (value) =>
                        changeSection((current) => ({
                          ...current,
                          seo: { ...current.seo, openGraph: { ...current.seo.openGraph, description: value } },
                        })),
                      3,
                    )}
                  </>
                )}
              </fieldset>
            </form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-light" disabled={saving} onClick={close}>
            Cancel
          </button>
          <button type="submit" form="blog-editor-form" className="btn btn-primary" disabled={saving || !editor}>
            {saving ? 'Saving...' : editor?.mode === 'section' ? 'Save Section' : 'Save Blog'}
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}
