/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, type FormEvent } from 'react'
import { Modal } from 'react-bootstrap'
import {
  useGetDevelopersQuery,
  useCreateDeveloperMutation,
  useUpdateDeveloperMutation,
  useDeleteDeveloperMutation,
  useUpdateDevelopersSectionMutation,
  useUpdateDeveloperLogoMutation,
  type IDeveloper,
  type IDevelopersSection,
  type ILocalizedString,
} from '@/store/developerApi'

type Language = 'en' | 'ar'
type Editor = { mode: 'add' | 'edit'; developer: IDeveloper } | { mode: 'section'; section: IDevelopersSection }
type PendingLogos = Partial<Record<Language, File>>

const languages: Language[] = ['en', 'ar']
const languageLabel = { en: 'English', ar: 'Arabic' }
const emptyText = (): ILocalizedString => ({ en: '', ar: '' })
const emptyDeveloper = (order: number): IDeveloper => ({
  id: '',
  name: emptyText(),
  city: emptyText(),
  order,
  logo: { en: { url: '', publicId: '' }, ar: { url: '', publicId: '' } },
})
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T
const frontendUrl = (process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '')
const imageUrl = (url: string) => (url.startsWith('/') ? frontendUrl + url : url)
const errorMessage = (error: unknown) => {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = error.data
    if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') return data.message
  }
  if (error instanceof Error) return error.message
  return 'Request failed. Please try again.'
}

export default function DevelopersPage() {
  const { data, isLoading, isFetching, isError, refetch } = useGetDevelopersQuery()
  const [createDeveloper] = useCreateDeveloperMutation()
  const [updateDeveloper] = useUpdateDeveloperMutation()
  const [deleteDeveloper] = useDeleteDeveloperMutation()
  const [updateSection] = useUpdateDevelopersSectionMutation()
  const [uploadLogo] = useUpdateDeveloperLogoMutation()

  const [search, setSearch] = useState('')
  const [editor, setEditor] = useState<Editor | null>(null)
  const [pending, setPending] = useState<PendingLogos>({})
  const [keywordDraft, setKeywordDraft] = useState<Record<Language, string>>({ en: '', ar: '' })
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState<{ type: 'success' | 'danger'; text: string } | null>(null)

  const developers = data?.developers ?? []
  const query = search.trim().toLowerCase()
  const filtered = developers.filter((developer) =>
    [developer.name.en, developer.name.ar, developer.city.en, developer.city.ar].some((value) => value.toLowerCase().includes(query)),
  )

  const open = (next: Editor) => {
    setEditor(next)
    setPending({})
    setNotice(null)
    setFormError('')
    if (next.mode === 'section') {
      setKeywordDraft({
        en: next.section.seo.keywords.en.join('\n'),
        ar: next.section.seo.keywords.ar.join('\n'),
      })
    }
  }

  const close = () => {
    if (saving) return
    setEditor(null)
    setPending({})
    setFormError('')
  }

  const openAdd = () => {
    const order = developers.length ? Math.max(...developers.map((d) => d.order)) + 1 : 0
    open({ mode: 'add', developer: emptyDeveloper(order) })
  }

  const editDeveloper = <K extends keyof IDeveloper>(key: K, value: IDeveloper[K]) =>
    setEditor((current) => (current && current.mode !== 'section' ? { ...current, developer: { ...current.developer, [key]: value } } : current))

  const editSection = <K extends keyof IDevelopersSection>(key: K, value: IDevelopersSection[K]) =>
    setEditor((current) => (current?.mode === 'section' ? { ...current, section: { ...current.section, [key]: value } } : current))

  const selectLogo = (language: Language, file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
      setFormError('Select an image file that is 10 MB or smaller.')
      return
    }
    setPending((current) => ({ ...current, [language]: file }))
    setFormError('')
  }

  const clearPending = (language: Language) => {
    setPending((current) => {
      const next = { ...current }
      delete next[language]
      return next
    })
  }

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editor || saving) return
    setSaving(true)
    setFormError('')
    let contentSaved = false

    try {
      if (editor.mode === 'section') {
        const keywords = {
          en: keywordDraft.en
            .split('\n')
            .map((value) => value.trim())
            .filter(Boolean),
          ar: keywordDraft.ar
            .split('\n')
            .map((value) => value.trim())
            .filter(Boolean),
        }
        const section: IDevelopersSection = {
          ...editor.section,
          seo: { ...editor.section.seo, keywords },
        }
        await updateSection(section).unwrap()
        setNotice({ type: 'success', text: 'Page content updated successfully.' })
      } else {
        const { id, name, city, order } = editor.developer
        if (!name.en.trim() || !name.ar.trim() || !city.en.trim() || !city.ar.trim()) {
          throw new Error('Enter the developer name and city in English and Arabic.')
        }
        if (!Number.isSafeInteger(order) || order < 0) {
          throw new Error('Display order must be a non-negative whole number.')
        }

        // First save text, then upload logos using the generated developer ID.
        // Omit logo from JSON text edits so existing image URLs are preserved.
        const payload = {
          name: { en: name.en.trim(), ar: name.ar.trim() },
          city: { en: city.en.trim(), ar: city.ar.trim() },
          order,
        }
        let saved = editor.mode === 'add' ? await createDeveloper(payload).unwrap() : await updateDeveloper({ id, data: payload }).unwrap()

        contentSaved = true
        // Switch an added item to edit mode immediately. A retry will not create a duplicate.
        setEditor({ mode: 'edit', developer: saved })

        for (const language of languages) {
          const image = pending[language]
          if (!image) continue
          saved = await uploadLogo({ id: saved.id, language, image }).unwrap()
          setEditor({ mode: 'edit', developer: saved })
          clearPending(language)
        }

        setNotice({ type: 'success', text: 'Developer saved successfully.' })
      }
      setEditor(null)
      setPending({})
    } catch (error) {
      setFormError(
        contentSaved
          ? 'Developer details saved. Logo upload failed: ' + errorMessage(error) + ' Retry Save to upload the remaining logos.'
          : errorMessage(error),
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (developer: IDeveloper) => {
    if (deleting || !window.confirm('Delete ' + developer.name.en + '? This cannot be undone.')) return
    setDeleting(developer.id)
    setNotice(null)
    try {
      await deleteDeveloper(developer.id).unwrap()
      setNotice({ type: 'success', text: 'Developer deleted successfully.' })
    } catch (error) {
      setNotice({ type: 'danger', text: errorMessage(error) })
    } finally {
      setDeleting(null)
    }
  }

  // Small rendering helpers kept inside this single page, not separate components.
  const bilingual = (label: string, value: ILocalizedString, onChange: (next: ILocalizedString) => void, multiline = false) => (
    <div className="row g-3 mb-3">
      {languages.map((language) => (
        <div className="col-md-6" key={language}>
          <label className="form-label w-100">
            {label} ({languageLabel[language]})
            {multiline ? (
              <textarea
                className="form-control mt-1"
                rows={4}
                required
                maxLength={15000}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                lang={language}
                value={value[language]}
                onChange={(event) => onChange({ ...value, [language]: event.target.value })}
              />
            ) : (
              <input
                className="form-control mt-1"
                required
                maxLength={15000}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                lang={language}
                value={value[language]}
                onChange={(event) => onChange({ ...value, [language]: event.target.value })}
              />
            )}
          </label>
        </div>
      ))}
    </div>
  )

  const renderDeveloper = (developer: IDeveloper) => (
    <>
      {bilingual('Developer name', developer.name, (value) => editDeveloper('name', value))}
      {bilingual('City', developer.city, (value) => editDeveloper('city', value))}
      <label className="form-label mb-4">
        Display order
        <input
          type="number"
          min={0}
          step={1}
          required
          className="form-control mt-1"
          value={developer.order}
          onChange={(event) => editDeveloper('order', Number(event.target.value))}
        />
      </label>

      <h6 className="fw-semibold mb-3">Developer logos</h6>
      <div className="row g-3">
        {languages.map((language) => {
          const url = developer.logo[language].url
          return (
            <div className="col-md-6" key={language}>
              <div className="border rounded p-3 h-100">
                <label className="form-label fw-medium">Logo ({languageLabel[language]})</label>
                <div className="bg-light rounded d-flex justify-content-center align-items-center mb-3" style={{ height: 110 }}>
                  {url ? (
                    <img
                      src={imageUrl(url)}
                      alt={developer.name[language] || 'Developer logo'}
                      width={120}
                      height={80}
                      style={{ objectFit: 'contain' }}
                    />
                  ) : (
                    <span className="small text-muted">No logo uploaded</span>
                  )}
                </div>
                <input
                  className="form-control"
                  type="file"
                  accept="image/*"
                  aria-label={'Upload ' + languageLabel[language] + ' logo'}
                  onChange={(event) => {
                    selectLogo(language, event.target.files?.[0])
                    event.target.value = ''
                  }}
                />
                {pending[language] && (
                  <div className="small mt-2 d-flex align-items-center gap-2">
                    <span className="text-break flex-grow-1">{pending[language]?.name} (pending)</span>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => clearPending(language)}>
                      Remove
                    </button>
                  </div>
                )}
                <div className="form-text">Uploaded to Cloudinary when you save. Maximum 10 MB.</div>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )

  const renderSection = (section: IDevelopersSection) => (
    <>
      <h6 className="fw-semibold mb-3">Page content</h6>
      {bilingual('Badge', section.badge, (value) => editSection('badge', value))}
      {bilingual('Title', section.title, (value) => editSection('title', value))}
      {bilingual('Highlighted title', section.highlightedTitle, (value) => editSection('highlightedTitle', value))}
      {bilingual('Description', section.description, (value) => editSection('description', value), true)}
      {bilingual('Search placeholder', section.searchPlaceholder, (value) => editSection('searchPlaceholder', value))}
      {bilingual('Empty result message', section.emptyMessage, (value) => editSection('emptyMessage', value))}
      <hr className="my-4" />
      <h6 className="fw-semibold mb-3">SEO metadata</h6>
      {bilingual('SEO title', section.seo.title, (value) => editSection('seo', { ...section.seo, title: value }))}
      {bilingual('SEO description', section.seo.description, (value) => editSection('seo', { ...section.seo, description: value }), true)}
      <div className="row g-3 mb-3">
        {languages.map((language) => (
          <div className="col-md-6" key={language}>
            <label className="form-label w-100">
              Keywords ({languageLabel[language]})
              <textarea
                className="form-control mt-1"
                rows={5}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                lang={language}
                value={keywordDraft[language]}
                onChange={(event) => setKeywordDraft((current) => ({ ...current, [language]: event.target.value }))}
              />
              <span className="form-text">One keyword per line.</span>
            </label>
          </div>
        ))}
      </div>
      {bilingual('Open Graph title', section.seo.openGraph.title, (value) =>
        editSection('seo', { ...section.seo, openGraph: { ...section.seo.openGraph, title: value } }),
      )}
      {bilingual(
        'Open Graph description',
        section.seo.openGraph.description,
        (value) => editSection('seo', { ...section.seo, openGraph: { ...section.seo.openGraph, description: value } }),
        true,
      )}
      <label className="form-label">
        Open Graph type
        <input className="form-control mt-1" value={section.seo.openGraph.type} readOnly />
      </label>
    </>
  )

  return (
    <div className="p-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Developers</h4>
          <span className="text-muted small">{developers.length} developers</span>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={!data || !!deleting}
            onClick={() => {
              if (data) open({ mode: 'section', section: clone(data.section) })
            }}>
            Edit page content
          </button>
          <button type="button" className="btn btn-primary" disabled={!data || !!deleting} onClick={openAdd}>
            + Add Developer
          </button>
        </div>
      </div>

      {notice && (
        <div className={'alert alert-' + notice.type + ' d-flex justify-content-between align-items-center'} role="alert">
          <span>{notice.text}</span>
          <button type="button" className="btn-close" aria-label="Dismiss" onClick={() => setNotice(null)} />
        </div>
      )}

      <div className="card">
        <div className="card-header d-flex flex-wrap justify-content-between align-items-center gap-2">
          <input
            className="form-control"
            style={{ maxWidth: 320 }}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or city..."
            aria-label="Search developers"
          />
          <button type="button" className="btn btn-sm btn-outline-secondary" disabled={isFetching} onClick={() => void refetch()}>
            {isFetching ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
        {isLoading ? (
          <div className="card-body text-muted">
            <span className="spinner-border spinner-border-sm me-2" />
            Loading developers...
          </div>
        ) : isError && !data ? (
          <div className="card-body text-danger" role="alert">
            Unable to load developers. Click Refresh to try again.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Logo</th>
                  <th>Developer (EN)</th>
                  <th>Developer (AR)</th>
                  <th>City (EN / AR)</th>
                  <th>Order</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((developer) => {
                  const url = developer.logo.en.url || developer.logo.ar.url
                  return (
                    <tr key={developer.id}>
                      <td>
                        {url ? (
                          <img
                            src={imageUrl(url)}
                            alt={developer.name.en}
                            width={68}
                            height={48}
                            className="bg-light rounded border p-1"
                            style={{ objectFit: 'contain' }}
                          />
                        ) : (
                          <span className="text-muted small">No logo</span>
                        )}
                      </td>
                      <td className="fw-semibold">{developer.name.en}</td>
                      <td lang="ar" dir="rtl">
                        {developer.name.ar}
                      </td>
                      <td>
                        {developer.city.en}
                        <div lang="ar" dir="rtl" className="text-muted small">
                          {developer.city.ar}
                        </div>
                      </td>
                      <td>{developer.order}</td>
                      <td>
                        <div className="d-flex justify-content-end gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            disabled={!!deleting}
                            onClick={() => open({ mode: 'edit', developer: clone(developer) })}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            disabled={!!deleting}
                            onClick={() => void handleDelete(developer)}>
                            {deleting === developer.id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {!filtered.length && (
                  <tr>
                    <td colSpan={6} className="text-center text-muted py-4">
                      {query ? 'No developers match your search.' : 'No developers found. Add a developer to get started.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal show={editor !== null} onHide={close} size="lg" centered scrollable backdrop={saving ? 'static' : true} keyboard={!saving}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title as="h5">
            {editor?.mode === 'section' ? 'Edit Developers Page Content' : editor?.mode === 'add' ? 'Add Developer' : 'Edit Developer'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editor && (
            <form id="developer-editor" onSubmit={handleSave}>
              <fieldset disabled={saving}>{editor.mode === 'section' ? renderSection(editor.section) : renderDeveloper(editor.developer)}</fieldset>
            </form>
          )}
        </Modal.Body>
        <Modal.Footer className="flex-wrap">
          {formError && (
            <div className="alert alert-danger w-100 mb-1" role="alert">
              {formError}
            </div>
          )}
          {Object.keys(pending).length > 0 && (
            <span className="small text-muted me-auto">{Object.keys(pending).length} logo(s) waiting to upload</span>
          )}
          <button type="button" className="btn btn-light" disabled={saving} onClick={close}>
            Cancel
          </button>
          <button type="submit" form="developer-editor" className="btn btn-primary" disabled={saving || !editor}>
            {saving ? 'Saving...' : editor?.mode === 'add' ? 'Add Developer' : 'Save Changes'}
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}
