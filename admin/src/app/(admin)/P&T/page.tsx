/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, type FormEvent } from 'react'
import {
  useGetLegalPageQuery,
  useUpdateLegalPageMutation,
  type LegalPageKind,
  type LegalPagePayload,
  type ILegalPage,
  type ILegalSection,
  type ILocalizedText,
  type Language,
} from '@/store/legalPageApi'

const LANGS = ['en', 'ar'] as const
const languageLabel = { en: 'English', ar: 'Arabic' }
const pages: { kind: LegalPageKind; label: string }[] = [
  { kind: 'privacy-policy', label: 'Privacy Policy' },
  { kind: 'terms-and-conditions', label: 'Terms & Conditions' },
]

const fields = [
  { key: 'heroTitle', label: 'Banner title', rows: 0 },
  { key: 'heroDescription', label: 'Banner description', rows: 3 },
  { key: 'intro', label: 'Introduction', rows: 5 },
  { key: 'sidebarTitle', label: 'Sidebar heading', rows: 0 },
] as const

const empty = (): ILocalizedText => ({ en: '', ar: '' })
const frontendUrl = (process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '')
const previewUrl = (url: string) => (url.startsWith('/') && !url.startsWith('//') ? frontendUrl + url : url)

const toPayload = (page: ILegalPage): LegalPagePayload => ({
  heroTitle: page.heroTitle,
  heroDescription: page.heroDescription,
  intro: page.intro,
  sidebarTitle: page.sidebarTitle,
  sections: [...page.sections].sort((a, b) => a.order - b.order),
})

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

export default function PoliciesTermsPage() {
  const [kind, setKind] = useState<LegalPageKind>('privacy-policy')
  const { currentData, isLoading, isFetching, isError, refetch } = useGetLegalPageQuery(kind)
  const [updateLegalPage, { isLoading: saving }] = useUpdateLegalPageMutation()

  const [draft, setDraft] = useState<LegalPagePayload | null>(null)
  const [files, setFiles] = useState<Partial<Record<Language, File>>>({})
  const [fileVersion, setFileVersion] = useState(0)
  const [notice, setNotice] = useState<{ type: 'success' | 'danger'; text: string } | null>(null)

  const content = draft ?? (currentData ? toPayload(currentData) : null)
  const dirty = draft !== null || !!files.en || !!files.ar
  const busy = saving || isFetching

  function resetEditor() {
    setDraft(null)
    setFiles({})
    setFileVersion((value) => value + 1)
  }

  function switchPage(next: LegalPageKind) {
    if (next === kind || saving) return
    if (dirty && !window.confirm('Discard unsaved changes to this page?')) return
    resetEditor()
    setNotice(null)
    setKind(next)
  }

  function change(updater: (previous: LegalPagePayload) => LegalPagePayload) {
    setDraft((previous) => {
      const value = previous ?? (currentData ? toPayload(currentData) : null)
      return value ? updater(value) : null
    })
    setNotice(null)
  }

  function changeSection(index: number, updater: (section: ILegalSection) => ILegalSection) {
    change((previous) => ({
      ...previous,
      sections: previous.sections.map((section, i) => (i === index ? updater(section) : section)),
    }))
  }

  function addSection() {
    change((previous) => ({
      ...previous,
      sections: [
        ...previous.sections,
        {
          title: empty(),
          body: empty(),
          bullets: [],
          order: previous.sections.length,
        },
      ],
    }))
  }

  function removeSection(index: number) {
    if (!window.confirm('Remove this section? The deletion takes effect when you save.')) return
    change((previous) => ({ ...previous, sections: previous.sections.filter((_, i) => i !== index) }))
  }

  function moveSection(index: number, direction: -1 | 1) {
    change((previous) => {
      const next = index + direction
      if (next < 0 || next >= previous.sections.length) return previous
      const sections = [...previous.sections]
      const item = sections[index]
      sections[index] = sections[next]
      sections[next] = item
      return { ...previous, sections }
    })
  }

  function selectImage(lang: Language, file?: File) {
    if (file && (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024)) {
      setNotice({ type: 'danger', text: 'Please select an image of 10 MB or smaller.' })
      setFiles((old) => ({ ...old, [lang]: undefined }))
      return false
    }
    setFiles((old) => ({ ...old, [lang]: file }))
    setNotice(null)
    return true
  }

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!content || busy || !dirty) return
    setNotice(null)
    try {
      const data = {
        ...content,
        // The array's current visual order becomes the saved sidebar/section order.
        sections: content.sections.map((section, order) => ({ ...section, order })),
      }
      await updateLegalPage({
        kind,
        data,
        heroImageEn: files.en,
        heroImageAr: files.ar,
      }).unwrap()
      resetEditor()
      setNotice({ type: 'success', text: 'Page updated successfully.' })
    } catch (error) {
      setNotice({ type: 'danger', text: errorMessage(error) })
    }
  }

  function localizedInput(id: string, label: string, value: ILocalizedText, onChange: (value: ILocalizedText) => void, rows = 0) {
    return (
      <div className="mb-3" key={id}>
        <div className="fw-semibold mb-2">{label}</div>
        <div className="row g-2">
          {LANGS.map((lang) => (
            <div className="col-md-6" key={lang}>
              <label htmlFor={id + '-' + lang} className="form-label small">
                {languageLabel[lang]}
              </label>
              {rows ? (
                <textarea
                  id={id + '-' + lang}
                  className="form-control"
                  rows={rows}
                  lang={lang}
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  value={value[lang]}
                  onChange={(event) => onChange({ ...value, [lang]: event.target.value })}
                />
              ) : (
                <input
                  id={id + '-' + lang}
                  className="form-control"
                  lang={lang}
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  value={value[lang]}
                  onChange={(event) => onChange({ ...value, [lang]: event.target.value })}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h5 className="fw-bold mb-0">Policies &amp; Terms</h5>
      </div>

      <div className="nav nav-tabs mb-4" aria-label="Legal pages">
        {pages.map((page) => (
          <button
            key={page.kind}
            type="button"
            className={'nav-link ' + (kind === page.kind ? 'active' : '')}
            aria-pressed={kind === page.kind}
            disabled={saving}
            onClick={() => switchPage(page.kind)}>
            {page.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className={'alert alert-' + notice.type} role="alert">
          {notice.text}
        </div>
      )}

      {!content ? (
        isLoading || isFetching ? (
          <p role="status" className="text-muted">
            Loading page...
          </p>
        ) : (
          <div className="alert alert-danger">
            {isError ? 'Unable to load this page.' : 'No page data returned.'}{' '}
            <button
              type="button"
              className="btn btn-sm btn-light"
              onClick={() => {
                void refetch()
              }}>
              Retry
            </button>
          </div>
        )
      ) : (
        <form onSubmit={save}>
          <fieldset disabled={busy}>
            <div className="card mb-4">
              <div className="card-header">
                <h6 className="mb-0">Page Content</h6>
              </div>
              <div className="card-body">
                {fields.map(({ key, label, rows }) =>
                  localizedInput(key, label, content[key], (value) => change((previous) => ({ ...previous, [key]: value })), rows),
                )}

                <h6 className="border-top pt-3 mt-4">Banner images</h6>
                <p className="small text-muted">Select a new image to replace the existing one for that language. Maximum 10 MB per image.</p>
                <div className="row g-3">
                  {LANGS.map((lang) => {
                    const url = currentData?.heroImage?.[lang]?.url
                    return (
                      <div className="col-md-6" key={lang}>
                        <label className="form-label" htmlFor={'hero-' + lang}>
                          {languageLabel[lang]} banner
                        </label>
                        {url ? (
                          <img
                            className="rounded w-100 mb-2"
                            src={previewUrl(url)}
                            alt={languageLabel[lang] + ' banner'}
                            style={{ height: 170, objectFit: 'cover' }}
                          />
                        ) : (
                          <div className="border rounded text-muted p-4 text-center mb-2">No image uploaded</div>
                        )}
                        <input
                          key={kind + '-' + lang + '-' + fileVersion}
                          id={'hero-' + lang}
                          className="form-control"
                          type="file"
                          accept="image/*"
                          onChange={(event) => {
                            if (!selectImage(lang, event.target.files?.[0])) event.target.value = ''
                          }}
                        />
                        {files[lang] && <div className="small text-muted mt-1">{files[lang]?.name} selected</div>}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="card mb-4">
              <div className="card-header d-flex justify-content-between align-items-center">
                <h6 className="mb-0">Policy Sections</h6>
                <button type="button" className="btn btn-sm btn-primary" onClick={addSection}>
                  Add Section
                </button>
              </div>
              <div className="card-body">
                {content.sections.map((section, index) => (
                  <div key={section._id ?? 'new-' + index} className="border rounded p-3 mb-3">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                      <h6 className="mb-0">{section.title.en || 'New section'}</h6>
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          disabled={index === 0}
                          onClick={() => moveSection(index, -1)}
                          aria-label="Move section up">
                          ↑
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          disabled={index === content.sections.length - 1}
                          onClick={() => moveSection(index, 1)}
                          aria-label="Move section down">
                          ↓
                        </button>
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeSection(index)}>
                          Remove
                        </button>
                      </div>
                    </div>
                    {localizedInput('section-' + index + '-title', 'Section title', section.title, (value) =>
                      changeSection(index, (old) => ({ ...old, title: value })),
                    )}
                    {localizedInput(
                      'section-' + index + '-body',
                      'Section content',
                      section.body,
                      (value) => changeSection(index, (old) => ({ ...old, body: value })),
                      5,
                    )}

                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="fw-semibold">Bullet points</span>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => changeSection(index, (old) => ({ ...old, bullets: [...old.bullets, empty()] }))}>
                        Add Bullet
                      </button>
                    </div>
                    {section.bullets.map((bullet, bulletIndex) => (
                      <div className="border rounded p-2 mb-2" key={bulletIndex}>
                        {localizedInput(
                          'section-' + index + '-bullet-' + bulletIndex,
                          'Bullet text',
                          bullet,
                          (value) =>
                            changeSection(index, (old) => ({
                              ...old,
                              bullets: old.bullets.map((item, i) => (i === bulletIndex ? value : item)),
                            })),
                          2,
                        )}
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => changeSection(index, (old) => ({ ...old, bullets: old.bullets.filter((_, i) => i !== bulletIndex) }))}>
                          Remove Bullet
                        </button>
                      </div>
                    ))}
                    {!section.bullets.length && <div className="small text-muted">No bullet points.</div>}
                  </div>
                ))}
                {!content.sections.length && <div className="text-muted text-center py-4">No sections. Add a section to get started.</div>}
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-light"
                disabled={!dirty}
                onClick={() => {
                  resetEditor()
                  setNotice(null)
                }}>
                Discard Changes
              </button>
              <button type="submit" className="btn btn-primary" disabled={!dirty}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </fieldset>
          {busy && (
            <p className="small text-muted text-end mt-2" role="status">
              {saving ? 'Saving changes...' : 'Refreshing page...'}
            </p>
          )}
        </form>
      )}
    </div>
  )
}
