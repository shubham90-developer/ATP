/* eslint-disable @next/next/no-img-element */
'use client'

import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react'
import PageTItle from '@/components/PageTItle'
import {
  useGetSiteSettingsQuery,
  useUpdateSiteSettingsMutation,
  type FooterColumn,
  type FooterLink,
  type Localized,
  type PortalKey,
  type SettingsFiles,
  type SettingsImageField,
  type SiteSettings,
  type SiteSettingsPatch,
  type SocialKey,
} from '@/store/siteSettingsApi'

type Notice = { type: 'success' | 'danger'; message: string }
type LocalizedKey =
  | 'companyName'
  | 'tagline'
  | 'address'
  | 'officeHours'
  | 'footerDescription'
  | 'copyright'
  | 'footerQuickLinksTitle'
  | 'footerServicesTitle'
  | 'footerContactTitle'
  | 'headerFollowTitle'
  | 'whatsappCta'
type StringKey = 'phone' | 'alternatePhone' | 'email' | 'whatsapp' | 'googleMapsUrl' | 'mapEmbedUrl' | 'footerAddressHref'

const socialFields: { key: SocialKey; label: string }[] = [
  { key: 'facebook', label: 'Facebook' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'tiktok', label: 'TikTok' },
  { key: 'threads', label: 'Threads' },
  { key: 'youtube', label: 'YouTube' },
  { key: 'linkedin', label: 'LinkedIn' },
  { key: 'x', label: 'X / Twitter' },
]

const portalFields: { key: PortalKey; label: string; field: SettingsImageField }[] = [
  { key: 'bayut', label: 'Bayut', field: 'bayutLogo' },
  { key: 'dubizzle', label: 'Dubizzle', field: 'dubizzleLogo' },
]

const localFields: LocalizedKey[] = [
  'companyName',
  'tagline',
  'address',
  'officeHours',
  'footerDescription',
  'copyright',
  'footerQuickLinksTitle',
  'footerServicesTitle',
  'footerContactTitle',
  'headerFollowTitle',
  'whatsappCta',
]
const stringFields: StringKey[] = ['phone', 'alternatePhone', 'email', 'whatsapp', 'googleMapsUrl', 'mapEmbedUrl', 'footerAddressHref']

const frontendUrl = (process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '')
const mediaUrl = (url?: string) => (url?.startsWith('/') ? frontendUrl + url : url || '')
const blankLocalized = (): Localized => ({ en: '', ar: '' })
const blankLink = (): FooterLink => ({ label: blankLocalized(), href: '' })
const blankColumn = (): FooterColumn => ({ title: blankLocalized(), links: [] })

const imageTypes = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif', 'image/x-icon', 'image/vnd.microsoft.icon'])
const imageAccept = '.png,.jpg,.jpeg,.webp,.avif,.gif,.ico'
const maxImageBytes = 5 * 1024 * 1024

function errorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = error.data
    if (data && typeof data === 'object') {
      if ('errors' in data && Array.isArray(data.errors)) {
        const details = data.errors
          .map((issue: { path?: unknown; message?: unknown }) => {
            const path = Array.isArray(issue.path) ? issue.path.join('.') : ''
            return typeof issue.message === 'string' ? [path, issue.message].filter(Boolean).join(': ') : ''
          })
          .filter(Boolean)
        if (details.length) return details.join(' • ')
      }
      if ('message' in data && typeof data.message === 'string') return data.message
    }
  }
  if (error instanceof Error) return error.message
  return 'Request failed. Please try again.'
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

// Send only changed text fields. Keep uploaded media separate and never submit
// publicId values from the browser. This also permits an image-only update.
function buildPatch(base: SiteSettings, draft: SiteSettings): SiteSettingsPatch {
  const patch: SiteSettingsPatch = {}
  for (const key of localFields) {
    if (!same(base[key], draft[key])) patch[key] = draft[key]
  }
  for (const key of stringFields) {
    if (base[key] !== draft[key]) patch[key] = draft[key]
  }
  if (!same(base.footerColumns, draft.footerColumns)) patch.footerColumns = draft.footerColumns
  if (!same(base.footerLegalLinks, draft.footerLegalLinks)) patch.footerLegalLinks = draft.footerLegalLinks

  const socials: NonNullable<SiteSettingsPatch['socials']> = {}
  for (const { key } of socialFields) {
    if (base.socials[key] !== draft.socials[key]) socials[key] = draft.socials[key]
  }
  if (Object.keys(socials).length) patch.socials = socials

  const portals: NonNullable<SiteSettingsPatch['propertyPortals']> = {}
  for (const { key } of portalFields) {
    const old = base.propertyPortals[key]
    const next = draft.propertyPortals[key]
    const changed: NonNullable<(typeof portals)[PortalKey]> = {}
    if (old.label !== next.label) changed.label = next.label
    if (old.href !== next.href) changed.href = next.href
    if (Object.keys(changed).length) portals[key] = changed
  }
  if (Object.keys(portals).length) patch.propertyPortals = portals
  return patch
}

function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (from < 0 || to < 0 || from >= items.length || to >= items.length || from === to) return items
  const next = [...items]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

function updateItem<T>(items: T[], index: number, value: T): T[] {
  return items.map((item, i) => (i === index ? value : item))
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  multiline = false,
  required = false,
  maxLength = 2000,
  placeholder,
  dir,
  lang,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'email' | 'tel' | 'url'
  multiline?: boolean
  required?: boolean
  maxLength?: number
  placeholder?: string
  dir?: 'ltr' | 'rtl'
  lang?: 'en' | 'ar'
}) {
  const id = useId()
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          className="form-control"
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          maxLength={maxLength}
          placeholder={placeholder}
          dir={dir}
          lang={lang}
        />
      ) : (
        <input
          id={id}
          className="form-control"
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          maxLength={maxLength}
          placeholder={placeholder}
          dir={dir}
          lang={lang}
        />
      )}
    </div>
  )
}

function BilingualField({
  label,
  value,
  onChange,
  multiline = false,
  required = false,
}: {
  label: string
  value: Localized
  onChange: (value: Localized) => void
  multiline?: boolean
  required?: boolean
}) {
  return (
    <div className="row g-3">
      <div className="col-md-6">
        <Field
          label={label + ' (English)'}
          value={value.en}
          onChange={(en) => onChange({ ...value, en })}
          multiline={multiline}
          required={required}
          maxLength={required ? 1000 : 4000}
          dir="ltr"
          lang="en"
        />
      </div>
      <div className="col-md-6">
        <Field
          label={label + ' (Arabic)'}
          value={value.ar}
          onChange={(ar) => onChange({ ...value, ar })}
          multiline={multiline}
          required={required}
          maxLength={required ? 1000 : 4000}
          dir="rtl"
          lang="ar"
        />
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card mb-3">
      <div className="card-header">
        <h4 className="card-title mb-0">{title}</h4>
      </div>
      <div className="card-body">{children}</div>
    </section>
  )
}

function ImagePicker({
  label,
  currentUrl,
  file,
  onChange,
  onError,
}: {
  label: string
  currentUrl: string
  file?: File
  onChange: (file?: File) => void
  onError: (message: string) => void
}) {
  const id = useId()
  const [preview, setPreview] = useState('')
  const [broken, setBroken] = useState(false)
  const current = mediaUrl(currentUrl)

  useEffect(() => {
    if (!file) {
      setPreview('')
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const src = preview || current

  useEffect(() => {
    setBroken(false)
  }, [src])

  return (
    <div className="border rounded p-3 h-100">
      <label htmlFor={id} className="form-label fw-semibold">
        {label}
      </label>
      <div className="border rounded d-flex align-items-center justify-content-center mb-3" style={{ height: 120, background: '#ececf2' }}>
        {src && !broken ? (
          <img
            src={src}
            alt={label}
            onError={() => setBroken(true)}
            style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain', padding: 10 }}
          />
        ) : (
          <span className="text-muted small">{src ? 'Preview unavailable' : 'No image uploaded'}</span>
        )}
      </div>
      <input
        id={id}
        type="file"
        className="form-control"
        accept={imageAccept}
        onChange={(event) => {
          const selected = event.currentTarget.files?.[0]
          // Reset the native input so the same file may be selected again.
          event.currentTarget.value = ''
          if (!selected) return
          if (selected.size > maxImageBytes) {
            onError(label + ' must be 5 MB or smaller.')
            return
          }
          if (!imageTypes.has(selected.type)) {
            onError(label + ': select a PNG, JPEG, WebP, AVIF, GIF or ICO image.')
            return
          }
          onChange(selected)
        }}
      />
      {file && (
        <div className="d-flex align-items-center justify-content-between gap-2 mt-2">
          <small className="text-break">{file.name}</small>
          <button className="btn btn-sm btn-outline-secondary" type="button" onClick={() => onChange(undefined)}>
            Cancel file
          </button>
        </div>
      )}
    </div>
  )
}

function LinksEditor({ links, onChange, max }: { links: FooterLink[]; onChange: (links: FooterLink[]) => void; max: number }) {
  return (
    <>
      {links.map((link, index) => (
        <div key={index} className="border rounded p-3 mb-2">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <span className="fw-semibold">{link.label.en.trim() || 'New link'}</span>
            <div className="d-flex flex-wrap gap-1">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                aria-label="Move link up"
                disabled={index === 0}
                onClick={() => onChange(moveItem(links, index, index - 1))}>
                ↑
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                aria-label="Move link down"
                disabled={index === links.length - 1}
                onClick={() => onChange(moveItem(links, index, index + 1))}>
                ↓
              </button>
              <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onChange(links.filter((_, i) => i !== index))}>
                Remove
              </button>
            </div>
          </div>
          <BilingualField
            label="Link label"
            value={link.label}
            required
            onChange={(label) => onChange(updateItem(links, index, { ...link, label }))}
          />
          <Field
            label="Destination"
            value={link.href}
            required
            placeholder="/about or https://example.com"
            onChange={(href) => onChange(updateItem(links, index, { ...link, href }))}
          />
        </div>
      ))}
      <button
        type="button"
        className="btn btn-sm btn-outline-primary"
        disabled={links.length >= max}
        onClick={() => onChange([...links, blankLink()])}>
        + Add link
      </button>
    </>
  )
}

function hasUpdatedSettings(data: SiteSettings): boolean {
  return (
    Array.isArray(data.footerColumns) &&
    Array.isArray(data.footerLegalLinks) &&
    typeof data.footerAddressHref === 'string' &&
    typeof data.socials?.tiktok === 'string' &&
    typeof data.socials?.threads === 'string' &&
    Boolean(data.propertyPortals?.bayut && data.propertyPortals?.dubizzle)
  )
}

export default function SiteSettingsPage() {
  const { data, isLoading, isFetching, isError, error, refetch } = useGetSiteSettingsQuery()
  const [updateSettings, { isLoading: saving }] = useUpdateSiteSettingsMutation()
  // A draft is created on the first text change. Its base stays fixed while
  // editing, so changes from any background refetch are not accidentally saved.
  const [edit, setEdit] = useState<{ base: SiteSettings; draft: SiteSettings } | null>(null)
  const [files, setFiles] = useState<SettingsFiles>({})
  const [notice, setNotice] = useState<Notice | null>(null)
  const [savedData, setSavedData] = useState<SiteSettings | null>(null)
  const content = edit?.draft ?? savedData ?? data
  const busy = saving || isFetching

  // Use the mutation response immediately, then return to query data when its
  // invalidated cache has refreshed. This avoids showing stale values after save.
  useEffect(() => {
    if (!isFetching && data) setSavedData(null)
  }, [data, isFetching])

  function change(update: (previous: SiteSettings) => SiteSettings) {
    setNotice(null)
    setEdit((previous) => {
      if (previous) return { ...previous, draft: update(previous.draft) }
      const base = savedData ?? data
      return base ? { base, draft: update(base) } : null
    })
  }

  function changeField<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    change((previous) => ({ ...previous, [key]: value }))
  }

  function changePortal(key: PortalKey, field: 'label' | 'href', value: string) {
    change((previous) => ({
      ...previous,
      propertyPortals: {
        ...previous.propertyPortals,
        [key]: { ...previous.propertyPortals[key], [field]: value },
      },
    }))
  }

  function selectFile(field: SettingsImageField, file?: File) {
    setNotice(null)
    setFiles((previous) => {
      const next = { ...previous }
      if (file) next[field] = file
      else delete next[field]
      return next
    })
  }

  const patch = edit ? buildPatch(edit.base, edit.draft) : {}
  const dirty = Object.keys(patch).length > 0 || Object.keys(files).length > 0

  function discard() {
    setEdit(null)
    setFiles({})
    setNotice(null)
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!content || busy || !dirty) return
    setNotice(null)
    try {
      const result = await updateSettings({ data: patch, files }).unwrap()
      setSavedData(result)
      setEdit(null)
      setFiles({})
      setNotice({ type: 'success', message: 'Website settings saved successfully.' })
    } catch (requestError) {
      setNotice({ type: 'danger', message: errorMessage(requestError) })
    }
  }

  if (isLoading) {
    return (
      <>
        <PageTItle title="Website Settings" />
        <div className="text-center py-5">
          <span className="spinner-border text-primary" role="status" aria-label="Loading" />
        </div>
      </>
    )
  }

  if (!content) {
    return (
      <>
        <PageTItle title="Website Settings" />
        <div className="alert alert-danger">Unable to load website settings. {isError ? errorMessage(error) : ''}</div>
        <button type="button" className="btn btn-primary" disabled={isFetching} onClick={() => refetch()}>
          Try again
        </button>
      </>
    )
  }

  if (!hasUpdatedSettings(content)) {
    return (
      <>
        <PageTItle title="Website Settings" />
        <div className="alert alert-warning">
          Your settings API is missing the new footer fields. Install the updated backend settings module, restart the backend, then refresh.
        </div>
        <button type="button" className="btn btn-primary" disabled={isFetching} onClick={() => refetch()}>
          Refresh
        </button>
      </>
    )
  }

  const imagePicker = (field: SettingsImageField, label: string, currentUrl: string) => (
    <ImagePicker
      label={label}
      currentUrl={currentUrl}
      file={files[field]}
      onChange={(file) => selectFile(field, file)}
      onError={(message) => setNotice({ type: 'danger', message })}
    />
  )

  const columns = content.footerColumns
  const localized = (key: LocalizedKey, label: string, multiline = false) => (
    <BilingualField label={label} value={content[key]} onChange={(value) => changeField(key, value)} multiline={multiline} />
  )

  const textField = (key: StringKey, label: string, type: 'text' | 'email' | 'tel' | 'url' = 'text') => (
    <Field
      label={label}
      value={content[key]}
      type={type}
      onChange={(value) => changeField(key, value)}
      maxLength={type === 'tel' ? 30 : type === 'email' ? 254 : 2000}
      required={key === 'footerAddressHref'}
    />
  )

  return (
    <>
      <PageTItle title="Website Settings" />
      <form onSubmit={save}>
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
          <div>
            <h4 className="mb-1">Navbar &amp; Footer</h4>
            <p className="text-muted mb-0">Manage website branding and footer content in English and Arabic.</p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <button type="button" className="btn btn-outline-secondary" disabled={!dirty || busy} onClick={discard}>
              Discard changes
            </button>
            <button type="button" className="btn btn-outline-primary" disabled={dirty || busy} onClick={() => refetch()}>
              Refresh
            </button>
            <button type="submit" className="btn btn-primary" disabled={!dirty || busy}>
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </div>

        {notice && (
          <div className={'alert alert-' + notice.type} role="status">
            {notice.message}
          </div>
        )}
        {isError && <div className="alert alert-warning">Unable to refresh settings. Your unsaved changes are preserved.</div>}
        {isFetching && !saving && (
          <div className="small text-muted mb-2" role="status">
            Refreshing settings...
          </div>
        )}

        <fieldset disabled={busy}>
          <Section title="Website branding">
            {localized('companyName', 'Company name')}
            {localized('tagline', 'Tagline')}
            <p className="small text-muted">Upload PNG, JPEG, WebP, AVIF, GIF or ICO files up to 5 MB each.</p>
            <div className="row g-3">
              <div className="col-md-4">{imagePicker('logo', 'Navbar logo', content.logo?.url || '')}</div>
              <div className="col-md-4">{imagePicker('footerLogo', 'Arabic logo', content.footerLogo?.url || '')}</div>
              <div className="col-md-4">{imagePicker('favicon', 'Favicon', content.favicon?.url || '')}</div>
            </div>
          </Section>

          <Section title="Footer content">
            {localized('footerDescription', 'Company description', true)}
            {localized('copyright', 'Copyright text')}
            {localized('footerContactTitle', 'Office column heading')}
            {localized('address', 'Office address', true)}
            {textField('footerAddressHref', 'Office address link')}
            {localized('officeHours', 'Office hours')}
          </Section>

          <Section title="Contact information">
            <div className="row g-3">
              <div className="col-md-6">{textField('phone', 'Phone number', 'tel')}</div>
              <div className="col-md-6">{textField('alternatePhone', 'Alternate phone number', 'tel')}</div>
              <div className="col-md-6">{textField('email', 'Email address', 'email')}</div>
              <div className="col-md-6">{textField('whatsapp', 'WhatsApp number', 'tel')}</div>
              <div className="col-md-6">{textField('googleMapsUrl', 'Google Maps URL', 'url')}</div>
              <div className="col-md-6">{textField('mapEmbedUrl', 'Google Maps embed URL', 'url')}</div>
            </div>
          </Section>

          <Section title="Footer navigation">
            {columns.map((column, index) => (
              <div className="border rounded p-3 mb-3" key={index}>
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                  <h5 className="mb-0">{column.title.en.trim() || 'New column'}</h5>
                  <div className="d-flex flex-wrap gap-1">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      aria-label="Move column up"
                      disabled={index === 0}
                      onClick={() => changeField('footerColumns', moveItem(columns, index, index - 1))}>
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-secondary"
                      aria-label="Move column down"
                      disabled={index === columns.length - 1}
                      onClick={() => changeField('footerColumns', moveItem(columns, index, index + 1))}>
                      ↓
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() =>
                        changeField(
                          'footerColumns',
                          columns.filter((_, i) => i !== index),
                        )
                      }>
                      Remove column
                    </button>
                  </div>
                </div>
                <BilingualField
                  label="Column heading"
                  value={column.title}
                  required
                  onChange={(title) => changeField('footerColumns', updateItem(columns, index, { ...column, title }))}
                />
                <LinksEditor
                  links={column.links}
                  max={30}
                  onChange={(links) => changeField('footerColumns', updateItem(columns, index, { ...column, links }))}
                />
              </div>
            ))}
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              disabled={columns.length >= 10}
              onClick={() => changeField('footerColumns', [...columns, blankColumn()])}>
              + Add column
            </button>
          </Section>

          <Section title="Legal links">
            <LinksEditor links={content.footerLegalLinks} max={20} onChange={(links) => changeField('footerLegalLinks', links)} />
          </Section>

          <Section title="Social media">
            <div className="row g-3">
              {socialFields.map(({ key, label }) => (
                <div key={key} className="col-md-6">
                  <Field
                    label={label + ' URL'}
                    type="url"
                    value={content.socials[key] || ''}
                    placeholder="https://..."
                    onChange={(value) =>
                      change((previous) => ({
                        ...previous,
                        socials: { ...previous.socials, [key]: value },
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </Section>

          <Section title="Property portals">
            <div className="row g-3">
              {portalFields.map(({ key, label, field }) => (
                <div className="col-md-6" key={key}>
                  <div className="border rounded p-3">
                    <Field
                      label={label + ' display name'}
                      required
                      maxLength={100}
                      value={content.propertyPortals[key].label}
                      onChange={(value) => changePortal(key, 'label', value)}
                    />
                    <Field
                      label={label + ' URL'}
                      type="url"
                      value={content.propertyPortals[key].href}
                      onChange={(value) => changePortal(key, 'href', value)}
                    />
                    {imagePicker(field, label + ' logo', content.propertyPortals[key].logo?.url || '')}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="Additional settings">
            {localized('footerQuickLinksTitle', 'Quick links title')}
            {localized('footerServicesTitle', 'Services title')}
            {localized('headerFollowTitle', 'Follow us title')}
            {localized('whatsappCta', 'WhatsApp call to action')}
          </Section>
        </fieldset>

        {notice && (
          <div className={'alert alert-' + notice.type} role="status">
            {notice.message}
          </div>
        )}
        <div className="d-flex justify-content-end gap-2 mb-4">
          <button type="button" className="btn btn-outline-secondary" disabled={!dirty || busy} onClick={discard}>
            Discard changes
          </button>
          <button type="submit" className="btn btn-primary" disabled={!dirty || busy}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </>
  )
}
