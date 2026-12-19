/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, type FormEvent } from 'react'
import {
  useGetLocationQuery,
  useUpdateLocationMutation,
  useUpdateLocationMediaMutation,
  type ILocationContent,
  type ILocalizedString,
  type Language,
  type LocationMediaTarget,
} from '@/store/locationApi'

const languages: Language[] = ['en', 'ar']
const languageLabel: Record<Language, string> = { en: 'English', ar: 'Arabic' }
const mediaTargets: LocationMediaTarget[] = ['video', 'poster']
const frontendUrl = (process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '')
const resolveMedia = (url: string) => (url.startsWith('/') ? frontendUrl + url : url)

type MediaKey = `${LocationMediaTarget}-${Language}`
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

export default function LocationPage() {
  const { data, isLoading, isFetching, isError, refetch } = useGetLocationQuery()
  const [updateLocation, { isLoading: saving }] = useUpdateLocationMutation()
  const [updateMedia, { isLoading: uploading }] = useUpdateLocationMediaMutation()
  const [draft, setDraft] = useState<ILocationContent | null>(null)
  const [keywordDraft, setKeywordDraft] = useState<Partial<Record<Language, string>>>({})
  const [pending, setPending] = useState<Partial<Record<MediaKey, File>>>({})
  const [fileVersions, setFileVersions] = useState<Partial<Record<MediaKey, number>>>({})
  const [activeUpload, setActiveUpload] = useState<MediaKey | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)

  const busy = saving || uploading || activeUpload !== null
  const content = draft ?? data

  const change = (update: (previous: ILocationContent) => ILocationContent) =>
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
      await updateLocation({
        banner: {
          title: content.banner.title,
          highlightedTitle: content.banner.highlightedTitle,
          description: content.banner.description,
        },
        controls: content.controls,
        seo: {
          ...content.seo,
          keywords: { en: parseKeywords('en'), ar: parseKeywords('ar') },
        },
      }).unwrap()

      setDraft(null)
      setKeywordDraft({})
      setNotice({ type: 'success', message: 'Location content saved successfully.' })
    } catch (error) {
      setNotice({ type: 'danger', message: errorMessage(error) })
    }
  }

  const selectFile = (target: LocationMediaTarget, language: Language, file?: File) => {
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

  const upload = async (target: LocationMediaTarget, language: Language) => {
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
        Loading location...
      </div>
    )
  }

  if (!content || !data) {
    return (
      <div className="card">
        <div className="card-body">
          <div className="alert alert-danger" role="alert">
            Unable to load the Location section.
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
          <h4 className="mb-1">Location</h4>
          <p className="text-muted mb-0">Manage the Location page banner and SEO in English and Arabic.</p>
        </div>
        <button
          type="button"
          className="btn btn-outline-secondary"
          disabled={busy || isFetching}
          onClick={() => {
            if ((draft || Object.keys(keywordDraft).length) && !window.confirm('Discard unsaved text changes and reload?')) return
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
          <h5 className="mb-0">Banner media</h5>
        </div>
        <div className="card-body">
          <div className="row g-3">
            {mediaTargets.flatMap((target) =>
              languages.map((language) => {
                const key: MediaKey = `${target}-${language}`
                // Read previews from the live query, not from a stale text draft.
                const media = data.banner[target][language]
                const url = resolveMedia(media.url)
                const id = `location-${key}`
                const isVideo = target === 'video'
                return (
                  <div className="col-md-6" key={key}>
                    <div className="border rounded p-3 h-100">
                      <h6>
                        {isVideo ? 'Background video' : 'Poster image'} — {languageLabel[language]}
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
                            alt={`Location poster (${languageLabel[language]})`}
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
                        Replace {isVideo ? 'video' : 'poster'}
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
            Discard text changes
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy || isError}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>

      <div className="alert alert-info">
        Global footprint, quotation and FAQs are managed in About Us. Current services and enquiry content are managed in their existing modules.
      </div>
    </div>
  )
}
