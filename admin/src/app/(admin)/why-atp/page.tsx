/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, type FormEvent } from 'react'
import {
  useGetWhyAtpQuery,
  useUpdateWhyAtpMutation,
  useUpdateWhyAtpMediaMutation,
  type IWhyAtpContent,
  type ILocalizedString,
  type Language,
  type WhyAtpMediaTarget,
  type IWhyAtpPoint,
  type WhyAtpIcon,
} from '@/store/why-atpApi'

const languages: Language[] = ['en', 'ar']
const languageLabel: Record<Language, string> = { en: 'English', ar: 'Arabic' }
const mediaTargets: WhyAtpMediaTarget[] = ['video', 'poster', 'image']
const iconOptions: WhyAtpIcon[] = ['FiAward', 'FiUsers', 'FiTarget', 'FiBriefcase']
const mediaLabels: Record<WhyAtpMediaTarget, string> = { video: 'Background video', poster: 'Poster image', image: 'Why Choose Us image' }
const frontendUrl = (process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '')
const resolveMedia = (url: string) => (url.startsWith('/') ? frontendUrl + url : url)

type MediaKey = `${WhyAtpMediaTarget}-${Language}`
type Notice = { type: 'success' | 'danger'; message: string }

function errorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = error.data
    if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
      return data.message
    }
  }
  if (error instanceof Error) return error.message
  return 'Request failed. Please try again.'
}

export default function WhyAtpPage() {
  const { data, isLoading, isFetching, isError, refetch } = useGetWhyAtpQuery()
  const [updateWhyAtp, { isLoading: saving }] = useUpdateWhyAtpMutation()
  const [updateMedia, { isLoading: uploading }] = useUpdateWhyAtpMediaMutation()
  const [draft, setDraft] = useState<IWhyAtpContent | null>(null)
  const [keywordDraft, setKeywordDraft] = useState<Partial<Record<Language, string>>>({})
  const [pending, setPending] = useState<Partial<Record<MediaKey, File>>>({})
  const [fileVersions, setFileVersions] = useState<Partial<Record<MediaKey, number>>>({})
  const [activeUpload, setActiveUpload] = useState<MediaKey | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)

  const busy = saving || uploading || activeUpload !== null || isFetching
  const content = draft ?? data

  const change = (update: (previous: IWhyAtpContent) => IWhyAtpContent) =>
    setDraft((previous) => {
      const current = previous ?? data
      return current ? update(current) : null
    })

  const resetText = () => {
    setDraft(null)
    setKeywordDraft({})
    setNotice(null)
  }

  const keywords = (language: Language) => keywordDraft[language] ?? content?.seo.keywords[language].join('\n') ?? ''

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!content || busy) return
    setNotice(null)

    const parseKeywords = (language: Language) =>
      keywords(language)
        .split(/\r?\n|,/)
        .map((value) => value.trim())
        .filter(Boolean)

    try {
      await updateWhyAtp({
        banner: {
          title: content.banner.title,
          highlightedTitle: content.banner.highlightedTitle,
          description: content.banner.description,
        },
        controls: content.controls,
        whyChooseUs: {
          badge: content.whyChooseUs.badge,
          title: content.whyChooseUs.title,
          highlightedTitle: content.whyChooseUs.highlightedTitle,
          imageAlt: content.whyChooseUs.imageAlt,
          points: content.whyChooseUs.points,
        },
        seo: {
          ...content.seo,
          keywords: { en: parseKeywords('en'), ar: parseKeywords('ar') },
        },
      }).unwrap()

      // RTK Query invalidates the cache and reloads the saved content.
      setDraft(null)
      setKeywordDraft({})
      setNotice({ type: 'success', message: 'Why ATP content saved successfully.' })
    } catch (error) {
      setNotice({ type: 'danger', message: errorMessage(error) })
    }
  }

  const changePoint = (id: string, patch: Partial<Omit<IWhyAtpPoint, 'id'>>) =>
    change((previous) => ({
      ...previous,
      whyChooseUs: {
        ...previous.whyChooseUs,
        points: previous.whyChooseUs.points.map((point) => (point.id === id ? { ...point, ...patch } : point)),
      },
    }))

  const addPoint = () => {
    // ID is generated only from an admin click, never during rendering.
    const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `point-${Date.now()}-${Math.random().toString(36).slice(2)}`
    change((previous) => {
      if (previous.whyChooseUs.points.length >= 50) return previous
      return {
        ...previous,
        whyChooseUs: {
          ...previous.whyChooseUs,
          points: [
            ...previous.whyChooseUs.points,
            {
              id,
              icon: 'FiAward',
              title: { en: '', ar: '' },
              description: { en: '', ar: '' },
            },
          ],
        },
      }
    })
  }

  const removePoint = (id: string) =>
    change((previous) => ({
      ...previous,
      whyChooseUs: {
        ...previous.whyChooseUs,
        points: previous.whyChooseUs.points.filter((point) => point.id !== id),
      },
    }))

  const movePoint = (id: string, step: -1 | 1) =>
    change((previous) => {
      const points = [...previous.whyChooseUs.points]
      const from = points.findIndex((point) => point.id === id)
      const to = from + step
      if (from < 0 || to < 0 || to >= points.length) return previous
      const point = points[from]
      points.splice(from, 1)
      points.splice(to, 0, point)
      return { ...previous, whyChooseUs: { ...previous.whyChooseUs, points } }
    })

  const selectFile = (target: WhyAtpMediaTarget, language: Language, file?: File) => {
    const key: MediaKey = `${target}-${language}`
    if (!file) {
      setPending((previous) => ({ ...previous, [key]: undefined }))
      return
    }
    const type = target === 'video' ? 'video/' : 'image/'
    const maxMB = target === 'video' ? 100 : 10

    if (!file.type.startsWith(type) || file.size > maxMB * 1024 * 1024) {
      setPending((previous) => ({ ...previous, [key]: undefined }))
      setFileVersions((previous) => ({ ...previous, [key]: (previous[key] ?? 0) + 1 }))
      setNotice({ type: 'danger', message: `Select a valid ${target === 'video' ? 'video' : 'image'} up to ${maxMB} MB.` })
      return
    }
    setPending((previous) => ({ ...previous, [key]: file }))
    setNotice(null)
  }

  const upload = async (target: WhyAtpMediaTarget, language: Language) => {
    const key: MediaKey = `${target}-${language}`
    const file = pending[key]
    if (!file || busy) return

    setActiveUpload(key)
    setNotice(null)
    try {
      await updateMedia({ target, language, file }).unwrap()
      setPending((previous) => ({ ...previous, [key]: undefined }))
      setFileVersions((previous) => ({ ...previous, [key]: (previous[key] ?? 0) + 1 }))
      setNotice({ type: 'success', message: `${languageLabel[language]} ${target} uploaded successfully.` })
    } catch (error) {
      setNotice({ type: 'danger', message: errorMessage(error) })
    } finally {
      setActiveUpload(null)
    }
  }

  // Render bilingual controls in the same page, not in separate components.
  const localizedField = (label: string, value: ILocalizedString, onChange: (value: ILocalizedString) => void, multiline = false) => (
    <div className="mb-3" key={label}>
      <div className="fw-semibold mb-2">{label}</div>
      <div className="row g-3">
        {languages.map((language) => {
          const id = `${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${language}`
          const props = {
            id,
            value: value[language],
            dir: language === 'ar' ? ('rtl' as const) : ('ltr' as const),
            lang: language,
            required: true,
            maxLength: 5000,
            disabled: busy,
            className: 'form-control',
          }
          return (
            <div className="col-md-6" key={language}>
              <label htmlFor={id} className="form-label text-muted small">
                {languageLabel[language]}
              </label>
              {multiline ? (
                <textarea {...props} rows={4} onChange={(e) => onChange({ ...value, [language]: e.target.value })} />
              ) : (
                <input {...props} type="text" onChange={(e) => onChange({ ...value, [language]: e.target.value })} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )

  if (isLoading && !data) {
    return (
      <div className="p-4 text-center">
        <span className="spinner-border spinner-border-sm me-2" role="status" />
        Loading Why ATP...
      </div>
    )
  }

  if (!content || !data) {
    return (
      <div className="card">
        <div className="card-body">
          <div className="alert alert-danger" role="alert">
            Unable to load the Why ATP section.
          </div>
          <button type="button" className="btn btn-primary" disabled={isFetching} onClick={() => void refetch()}>
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="container-fluid">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
        <div>
          <h4 className="mb-1">Why ATP</h4>
          <p className="text-muted mb-0">Manage Why ATP banner, reasons and SEO in English and Arabic.</p>
        </div>
        <button
          type="button"
          className="btn btn-outline-secondary"
          disabled={busy || isFetching}
          onClick={() => {
            if ((draft || Object.keys(keywordDraft).length) && !window.confirm('Discard unsaved changes and reload?')) return
            resetText()
            void refetch()
          }}>
          {isFetching ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {notice && (
        <div className={`alert alert-${notice.type}`} role="alert">
          {notice.message}
        </div>
      )}
      {isError && (
        <div className="alert alert-warning" role="alert">
          The latest content could not be loaded. Refresh before editing again.
        </div>
      )}

      <div className="card mb-3">
        <div className="card-header">
          <h5 className="mb-0">Page media</h5>
        </div>
        <div className="card-body">
          <div className="row g-3">
            {mediaTargets.flatMap((target) =>
              languages.map((language) => {
                const key: MediaKey = `${target}-${language}`
                // Read previews from the live query, not from a stale text draft.
                const media = target === 'image' ? data.whyChooseUs.image[language] : data.banner[target][language]
                const url = resolveMedia(media.url)
                const id = `why-atp-${key}`
                const isVideo = target === 'video'
                return (
                  <div className="col-md-6" key={key}>
                    <div className="border rounded p-3 h-100">
                      <h6>
                        {mediaLabels[target]} — {languageLabel[language]}
                      </h6>
                      {media.url ? (
                        isVideo ? (
                          <video
                            key={url}
                            src={url}
                            controls
                            preload="metadata"
                            className="w-100 rounded bg-dark mb-2"
                            style={{ height: 180, objectFit: 'contain' }}
                          />
                        ) : (
                          <img
                            src={url}
                            alt={`${mediaLabels[target]} (${languageLabel[language]})`}
                            className="w-100 rounded bg-light mb-2"
                            style={{ height: 180, objectFit: 'contain' }}
                          />
                        )
                      ) : (
                        <div className="bg-light rounded text-center text-muted p-4 mb-2">No media uploaded</div>
                      )}
                      {media.url && (
                        <div className="small text-muted text-break mb-2">{media.publicId ? 'Cloudinary media' : 'Original frontend asset'}</div>
                      )}
                      <label htmlFor={id} className="form-label">
                        Replace {mediaLabels[target].toLowerCase()}
                      </label>
                      <input
                        key={fileVersions[key] ?? 0}
                        id={id}
                        type="file"
                        className="form-control mb-2"
                        accept={isVideo ? 'video/*' : 'image/*'}
                        disabled={busy}
                        onChange={(e) => selectFile(target, language, e.target.files?.[0])}
                      />
                      <div className="d-flex align-items-center justify-content-between gap-2">
                        <small className="text-muted">Maximum {isVideo ? 100 : 10} MB</small>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={busy || !pending[key]}
                          onClick={() => void upload(target, language)}>
                          {activeUpload === key ? 'Uploading...' : 'Upload'}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              }),
            )}
          </div>
        </div>
      </div>

      <form onSubmit={save}>
        <div className="card mb-3">
          <div className="card-header">
            <h5 className="mb-0">Banner content</h5>
          </div>
          <div className="card-body">
            {localizedField('Banner title', content.banner.title, (value) =>
              change((previous) => ({ ...previous, banner: { ...previous.banner, title: value } })),
            )}
            {localizedField('Highlighted title', content.banner.highlightedTitle, (value) =>
              change((previous) => ({ ...previous, banner: { ...previous.banner, highlightedTitle: value } })),
            )}
            {localizedField(
              'Banner description',
              content.banner.description,
              (value) => change((previous) => ({ ...previous, banner: { ...previous.banner, description: value } })),
              true,
            )}
          </div>
        </div>

        <div className="card mb-3">
          <div className="card-header">
            <h5 className="mb-0">Video control labels</h5>
          </div>
          <div className="card-body">
            {localizedField('Play video', content.controls.playVideo, (value) =>
              change((previous) => ({ ...previous, controls: { ...previous.controls, playVideo: value } })),
            )}
            {localizedField('Pause video', content.controls.pauseVideo, (value) =>
              change((previous) => ({ ...previous, controls: { ...previous.controls, pauseVideo: value } })),
            )}
            {localizedField('Turn sound on', content.controls.soundOn, (value) =>
              change((previous) => ({ ...previous, controls: { ...previous.controls, soundOn: value } })),
            )}
            {localizedField('Turn sound off', content.controls.soundOff, (value) =>
              change((previous) => ({ ...previous, controls: { ...previous.controls, soundOff: value } })),
            )}
          </div>
        </div>

        <div className="card mb-3">
          <div className="card-header">
            <h5 className="mb-0">Why Choose Us</h5>
          </div>
          <div className="card-body">
            {localizedField('Section badge', content.whyChooseUs.badge, (value) =>
              change((previous) => ({ ...previous, whyChooseUs: { ...previous.whyChooseUs, badge: value } })),
            )}
            {localizedField('Section title', content.whyChooseUs.title, (value) =>
              change((previous) => ({ ...previous, whyChooseUs: { ...previous.whyChooseUs, title: value } })),
            )}
            {localizedField('Section highlighted title', content.whyChooseUs.highlightedTitle, (value) =>
              change((previous) => ({ ...previous, whyChooseUs: { ...previous.whyChooseUs, highlightedTitle: value } })),
            )}
            {localizedField('Image alt text', content.whyChooseUs.imageAlt, (value) =>
              change((previous) => ({ ...previous, whyChooseUs: { ...previous.whyChooseUs, imageAlt: value } })),
            )}

            <div className="d-flex align-items-center justify-content-between gap-2 mt-4 mb-3">
              <h5 className="mb-0">Why Choose Us cards ({content.whyChooseUs.points.length})</h5>
              <button type="button" className="btn btn-primary btn-sm" onClick={addPoint} disabled={busy || content.whyChooseUs.points.length >= 50}>
                Add card
              </button>
            </div>
            <p className="text-muted small">Add, edit, reorder or remove cards, then click Save changes.</p>
            {content.whyChooseUs.points.length === 0 && (
              <div className="alert alert-secondary">No cards. Add a card to display it on the website.</div>
            )}
            {content.whyChooseUs.points.map((point, index) => (
              <div key={point.id} className="border rounded p-3 mb-3">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                  <h6 className="mb-0">Card {index + 1}</h6>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      disabled={busy || index === 0}
                      onClick={() => movePoint(point.id, -1)}>
                      Move up
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      disabled={busy || index === content.whyChooseUs.points.length - 1}
                      onClick={() => movePoint(point.id, 1)}>
                      Move down
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-danger" disabled={busy} onClick={() => removePoint(point.id)}>
                      Remove
                    </button>
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label" htmlFor={`icon-${point.id}`}>
                    Icon
                  </label>
                  <select
                    id={`icon-${point.id}`}
                    className="form-select"
                    disabled={busy}
                    value={point.icon}
                    onChange={(e) => {
                      const icon = iconOptions.find((option) => option === e.target.value)
                      if (icon) changePoint(point.id, { icon })
                    }}>
                    {iconOptions.map((icon) => (
                      <option key={icon} value={icon}>
                        {icon}
                      </option>
                    ))}
                  </select>
                </div>
                {localizedField(`Card ${index + 1} title`, point.title, (title) => changePoint(point.id, { title }))}
                {localizedField(`Card ${index + 1} description`, point.description, (description) => changePoint(point.id, { description }), true)}
              </div>
            ))}
          </div>
        </div>

        <div className="card mb-3">
          <div className="card-header">
            <h5 className="mb-0">SEO metadata</h5>
          </div>
          <div className="card-body">
            {localizedField('SEO title', content.seo.title, (value) =>
              change((previous) => ({ ...previous, seo: { ...previous.seo, title: value } })),
            )}
            {localizedField(
              'SEO description',
              content.seo.description,
              (value) => change((previous) => ({ ...previous, seo: { ...previous.seo, description: value } })),
              true,
            )}
            <div className="mb-3">
              <div className="fw-semibold">SEO keywords</div>
              <small className="text-muted">Separate keywords with commas or new lines.</small>
              <div className="row g-3 mt-1">
                {languages.map((language) => (
                  <div className="col-md-6" key={language}>
                    <label htmlFor={`keywords-${language}`} className="form-label small text-muted">
                      {languageLabel[language]}
                    </label>
                    <textarea
                      id={`keywords-${language}`}
                      className="form-control"
                      rows={5}
                      dir={language === 'ar' ? 'rtl' : 'ltr'}
                      value={keywords(language)}
                      disabled={busy}
                      onChange={(e) => setKeywordDraft((previous) => ({ ...previous, [language]: e.target.value }))}
                    />
                  </div>
                ))}
              </div>
            </div>
            {localizedField('Open Graph title', content.seo.openGraph.title, (value) =>
              change((previous) => ({ ...previous, seo: { ...previous.seo, openGraph: { ...previous.seo.openGraph, title: value } } })),
            )}
            {localizedField(
              'Open Graph description',
              content.seo.openGraph.description,
              (value) =>
                change((previous) => ({ ...previous, seo: { ...previous.seo, openGraph: { ...previous.seo.openGraph, description: value } } })),
              true,
            )}
          </div>
        </div>

        <div className="d-flex justify-content-end gap-2 mb-3">
          <button type="button" className="btn btn-outline-secondary" disabled={busy} onClick={resetText}>
            Discard changes
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy || isError}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>

      <div className="alert alert-info">Counters, Who We Serve and Awards are managed in the existing About Us module.</div>
    </div>
  )
}
