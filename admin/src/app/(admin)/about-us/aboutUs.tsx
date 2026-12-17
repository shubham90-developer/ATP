/* eslint-disable @next/next/no-img-element */
'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { ICON_OPTIONS, MAX_ITEMS, useGetAboutUsQuery, useUpdateAboutUsMutation, useUpdateAboutUsImageMutation } from '@/store/aboutUsApi'
import type { AboutUs, AboutUsPatch, AboutImageInput, IAboutContent, ILocalizedMedia, Language } from '@/store/aboutUsApi'

type SectionKey = keyof IAboutContent
type RecordValue = Record<string, unknown>
type Field = {
  key: string
  label: string
  kind: 'localized' | 'textarea' | 'text' | 'number' | 'icon' | 'side' | 'keywords' | 'website'
  optional?: boolean
  min?: number
  max?: number
  step?: number
}
type SingleImageTarget = Extract<AboutImageInput, { itemId?: never }>['target']
type ListImageTarget = Extract<AboutImageInput, { itemId: string }>['target']
type ListConfig = {
  key: string
  label: string
  singular: string
  fields?: Field[]
  localizedRows?: boolean
  imageTarget?: ListImageTarget
  max?: number
}
type SectionConfig = {
  key: SectionKey
  label: string
  fields: Field[]
  lists?: ListConfig[]
  image?: { key: string; target: SingleImageTarget; label: string }
}

const LANGS = [
  { code: 'en', name: 'English', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', dir: 'rtl' },
] as const

const localized = (key: string, label: string, multiline = false, optional = false): Field => ({
  key,
  label,
  kind: multiline ? 'textarea' : 'localized',
  optional,
})
const text = (key: string, label: string): Field => ({ key, label, kind: 'text' })
const num = (key: string, label: string, min: number, max: number, step = 1): Field => ({ key, label, kind: 'number', min, max, step })
const icon = (optional = false): Field => ({ key: 'icon', label: 'Icon', kind: 'icon', optional })

const HEADING: Field[] = [
  localized('badge', 'Section label'),
  localized('title', 'Title'),
  localized('highlightedTitle', 'Highlighted title'),
  localized('titleSuffix', 'Text after highlighted title', false, true),
]
const CARD: Field[] = [text('number', 'Number'), localized('title', 'Title'), localized('text', 'Description', true), icon()]
const STAT: Field[] = [localized('value', 'Value'), localized('label', 'Label'), icon(true)]
const MEMBER: Field[] = [localized('name', 'Name'), localized('role', 'Designation')]

const SECTIONS: SectionConfig[] = [
  {
    key: 'hero',
    label: 'Hero',
    fields: [...HEADING, localized('subtitle', 'Subtitle'), localized('description', 'Description', true)],
    image: { key: 'heroImage', target: 'hero.heroImage', label: 'Hero photo' },
  },
  {
    key: 'globalFootprint',
    label: 'Global Footprint',
    fields: HEADING,
    lists: [{ key: 'locations', label: 'Locations', singular: 'Location', fields: [localized('city', 'City'), localized('country', 'Country')] }],
  },
  {
    key: 'counter',
    label: 'Counters',
    fields: HEADING,
    lists: [{ key: 'counters', label: 'Counters', singular: 'Counter', fields: STAT }],
  },
  {
    key: 'methodology',
    label: 'Mission, Vision & Values',
    fields: HEADING,
    lists: [
      {
        key: 'steps',
        label: 'Steps',
        singular: 'Step',
        imageTarget: 'methodology.steps',
        fields: [
          text('number', 'Number'),
          localized('title', 'Title'),
          localized('text', 'Description', true),
          { key: 'imageSide', label: 'Image position', kind: 'side' },
        ],
      },
    ],
  },
  {
    key: 'market',
    label: 'UAE Market',
    fields: [...HEADING, localized('quote', 'Quote', true), localized('quoteAuthor', 'Quote author'), localized('description', 'Description', true)],
    image: { key: 'image', target: 'market.image', label: 'Market photo' },
  },
  {
    key: 'whoWeServe',
    label: 'Who We Serve',
    fields: HEADING,
    lists: [{ key: 'cards', label: 'Audience cards', singular: 'Card', fields: CARD }],
  },
  {
    key: 'quote',
    label: 'Founder Quote',
    fields: [localized('text', 'Quote', true), localized('author', 'Attribution')],
  },
  {
    key: 'founder',
    label: 'CEO Introduction',
    fields: [...HEADING, localized('name', 'Name'), localized('role', 'Designation'), localized('imageAlt', 'Photo alternative text')],
    lists: [{ key: 'paragraphs', label: 'Biography paragraphs', singular: 'Paragraph', localizedRows: true }],
    image: { key: 'image', target: 'founder.image', label: 'Founder photo' },
  },
  {
    key: 'leadershipManagement',
    label: 'Leadership & Management',
    fields: HEADING,
    lists: [{ key: 'cards', label: 'Management cards', singular: 'Card', fields: CARD }],
  },
  {
    key: 'awards',
    label: 'Awards',
    fields: [...HEADING, localized('totalLabel', 'Recognition count'), localized('swipeLabel', 'Swipe label')],
    lists: [
      {
        key: 'items',
        label: 'Awards',
        singular: 'Award',
        imageTarget: 'awards.items',
        fields: [num('year', 'Year', 1900, 2100), localized('by', 'Awarding organization'), localized('title', 'Award title')],
      },
    ],
  },
  {
    key: 'leadership',
    label: 'Our Leadership',
    fields: HEADING,
    lists: [{ key: 'members', label: 'Leadership profiles', singular: 'Leader', fields: MEMBER, imageTarget: 'leadership.members' }],
  },
  {
    key: 'team',
    label: 'Our Team',
    fields: [...HEADING, localized('buttonLabel', 'Button label'), text('buttonHref', 'Button link')],
    lists: [
      {
        key: 'members',
        label: 'Team members',
        singular: 'Member',
        imageTarget: 'team.members',
        fields: [...MEMBER, num('moveUp', 'Image vertical offset (%)', 0, 80), num('zoom', 'Image zoom', 1, 5, 0.1)],
      },
    ],
  },
  {
    key: 'successStory',
    label: 'Success Story',
    fields: HEADING,
    lists: [{ key: 'cards', label: 'Success cards', singular: 'Card', fields: CARD }],
  },
  {
    key: 'faq',
    label: 'FAQs',
    fields: HEADING,
    lists: [
      { key: 'items', label: 'Questions', singular: 'Question', fields: [localized('question', 'Question'), localized('answer', 'Answer', true)] },
    ],
  },
  {
    key: 'homeAbout',
    label: 'Homepage About Us',
    fields: [...HEADING, localized('description', 'Description', true), localized('buttonLabel', 'Button label'), text('buttonHref', 'Button link')],
    lists: [
      { key: 'images', label: 'Showcase images', singular: 'Image', max: 3, imageTarget: 'homeAbout.images' },
      { key: 'stats', label: 'Statistics', singular: 'Statistic', fields: STAT },
    ],
  },
  {
    key: 'seo',
    label: 'SEO',
    fields: [
      localized('title', 'Meta title'),
      localized('description', 'Meta description', true),
      { key: 'keywords', label: 'Keywords (one per line)', kind: 'keywords' },
      localized('openGraph.title', 'Social sharing title'),
      localized('openGraph.description', 'Social sharing description', true),
      { key: 'openGraph.type', label: 'Open Graph type', kind: 'website' },
    ],
  },
  {
    key: 'watermark',
    label: 'Logo Watermark',
    fields: [],
    image: { key: '', target: 'watermark', label: 'Shared watermark' },
  },
]

/* ---------- Data helpers ---------- */
const asRecord = (value: unknown): RecordValue => (value !== null && typeof value === 'object' && !Array.isArray(value) ? (value as RecordValue) : {})
const asList = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])
const asString = (value: unknown) => (typeof value === 'string' ? value : '')
const get = (value: unknown, path: string): unknown =>
  path ? path.split('.').reduce<unknown>((current, key) => asRecord(current)[key], value) : value
const set = (source: RecordValue, path: string, value: unknown): RecordValue => {
  const [head, ...rest] = path.split('.')
  return { ...source, [head]: rest.length ? set(asRecord(source[head]), rest.join('.'), value) : value }
}
const idOf = (value: unknown) => asString(asRecord(value).id)
const blankText = () => ({ en: '', ar: '' })
const emptyValue = (field: Field): unknown => {
  switch (field.kind) {
    case 'localized':
    case 'textarea':
      return blankText()
    case 'keywords':
      return { en: [], ar: [] }
    case 'number':
      return field.key === 'year' ? new Date().getFullYear() : (field.min ?? 0)
    case 'side':
      return 'left'
    case 'icon':
      return field.optional ? '' : ICON_OPTIONS[0].value
    case 'website':
      return 'website'
    default:
      return ''
  }
}

function copyFields(source: unknown, fields: Field[]): RecordValue {
  let result: RecordValue = {}
  for (const field of fields) {
    const value = get(source, field.key) ?? emptyValue(field)
    result = set(result, field.key, value)
  }
  return result
}

function buildDraft(config: SectionConfig, source: unknown): RecordValue {
  let result = copyFields(source, config.fields)
  for (const list of config.lists ?? []) {
    const rows = asList(get(source, list.key))
    result = set(
      result,
      list.key,
      rows.map((row) =>
        list.localizedRows
          ? { en: asString(asRecord(row).en), ar: asString(asRecord(row).ar) }
          : { ...(list.imageTarget ? { id: idOf(row) } : {}), ...copyFields(row, list.fields ?? []) },
      ),
    )
  }
  return result
}

function normalizeField(field: Field, value: unknown, label: string): unknown {
  if (field.kind === 'localized' || field.kind === 'textarea') {
    const en = asString(asRecord(value).en).trim()
    const ar = asString(asRecord(value).ar).trim()
    if (!field.optional && (!en || !ar)) throw new Error(`${label}: enter both English and Arabic.`)
    if (en.length > (field.optional ? 300 : 10000) || ar.length > (field.optional ? 300 : 10000)) {
      throw new Error(`${label}: text is too long.`)
    }
    return { en, ar }
  }
  if (field.kind === 'keywords') {
    const normalize = (value: unknown) =>
      asList(value)
        .map((v) => asString(v).trim())
        .filter(Boolean)
    const en = normalize(asRecord(value).en)
    const ar = normalize(asRecord(value).ar)
    if (en.length > MAX_ITEMS || ar.length > MAX_ITEMS || [...en, ...ar].some((v) => v.length > 200)) {
      throw new Error(`${label}: maximum ${MAX_ITEMS} keywords and 200 characters each.`)
    }
    return { en, ar }
  }
  if (field.kind === 'number') {
    const n = typeof value === 'number' ? value : Number(value)
    if (
      value === '' ||
      !Number.isFinite(n) ||
      n < (field.min ?? -Infinity) ||
      n > (field.max ?? Infinity) ||
      (field.key === 'year' && !Number.isInteger(n))
    ) {
      throw new Error(`${label}: enter a valid number.`)
    }
    return n
  }
  const v = asString(value).trim()
  if (!field.optional && !v) throw new Error(`${label} is required.`)
  if (field.kind === 'icon' && v && !/^[a-zA-Z][a-zA-Z0-9_-]{0,59}$/.test(v)) throw new Error(`${label}: invalid icon.`)
  if (field.key === 'buttonHref' && !(/^\/(?![\/\\])[^\\]*$/.test(v) || /^#[a-zA-Z0-9_-]+$/.test(v) || /^https?:\/\/[^\s]+$/i.test(v))) {
    throw new Error(`${label}: use a relative URL, anchor or HTTP(S) URL.`)
  }
  if (field.key === 'number' && v.length > 200) throw new Error(`${label}: maximum 200 characters.`)
  if (field.key === 'buttonHref' && v.length > 500) throw new Error(`${label}: maximum 500 characters.`)
  return v || undefined
}

function normalizedFields(source: unknown, fields: Field[], prefix = '') {
  let result: RecordValue = {}
  for (const field of fields) {
    const value = normalizeField(field, get(source, field.key), prefix + field.label)
    if (value !== undefined) result = set(result, field.key, value)
  }
  return result
}
function buildPatch(config: SectionConfig, draft: RecordValue): AboutUsPatch {
  let result = normalizedFields(draft, config.fields)
  for (const list of config.lists ?? []) {
    const rows = asList(draft[list.key])
    if (rows.length > (list.max ?? MAX_ITEMS)) throw new Error(`${list.label}: too many items.`)
    result = set(
      result,
      list.key,
      rows.map((row, index) => {
        if (list.localizedRows) return normalizeField(localized('', list.singular, true), row, `${list.singular} ${index + 1}`)
        return {
          ...(list.imageTarget ? { id: idOf(row) } : {}),
          ...normalizedFields(row, list.fields ?? [], `${list.singular} ${index + 1}: `),
        }
      }),
    )
  }
  // The whitelisted config matches the API's section schemas.
  return { [config.key]: result } as AboutUsPatch
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message
  const data = asRecord(asRecord(error).data)
  const firstIssue = asRecord(asList(data.errors)[0])
  const location = asList(firstIssue.path).join('.')
  return (
    (firstIssue.message ? [location, asString(firstIssue.message)].filter(Boolean).join(': ') : '') ||
    asString(data.message) ||
    asString(asRecord(error).error) ||
    'Something went wrong.'
  )
}

// /img/... belongs to the public website, not the admin's origin.
const FRONTEND_URL = (process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '')
const previewUrl = (url: string) => (url.startsWith('/') && !url.startsWith('//') ? FRONTEND_URL + url : url)

/* ---------- Shared form controls ---------- */
function FieldInput({ field, value, onChange, disabled }: { field: Field; value: unknown; onChange: (value: unknown) => void; disabled: boolean }) {
  if (['localized', 'textarea', 'keywords'].includes(field.kind)) {
    const current = asRecord(value)
    return (
      <div className="mb-3">
        <div className="small fw-semibold mb-2">
          {field.label}
          {field.optional && ' (optional)'}
        </div>
        <div className="row g-2">
          {LANGS.map(({ code, name, dir }) => {
            const display = field.kind === 'keywords' ? asList(current[code]).join('\n') : asString(current[code])
            const change = (v: string) => onChange({ ...current, [code]: field.kind === 'keywords' ? v.split('\n') : v })
            return (
              <div className="col-12 col-md-6" key={code}>
                <label className="d-block small text-muted">
                  <span>{name}</span>
                  {field.kind === 'localized' ? (
                    <input
                      aria-label={`${field.label} (${name})`}
                      className="form-control mt-1"
                      value={display}
                      dir={dir}
                      lang={code}
                      disabled={disabled}
                      maxLength={field.optional ? 300 : 10000}
                      onChange={(e) => change(e.target.value)}
                    />
                  ) : (
                    <textarea
                      aria-label={`${field.label} (${name})`}
                      className="form-control mt-1"
                      rows={field.kind === 'keywords' ? 4 : 5}
                      value={display}
                      dir={dir}
                      lang={code}
                      disabled={disabled}
                      onChange={(e) => change(e.target.value)}
                    />
                  )}
                </label>
              </div>
            )
          })}
        </div>
      </div>
    )
  }
  const kind = field.kind
  return (
    <label className="d-block mb-3 small fw-semibold">
      {field.label}
      {kind === 'icon' || kind === 'side' || kind === 'website' ? (
        <select className="form-select mt-1" value={asString(value)} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
          {field.optional && <option value="">No icon</option>}
          {kind === 'icon' && (
            <>
              {asString(value) && !ICON_OPTIONS.some((o) => o.value === value) && <option value={asString(value)}>{asString(value)}</option>}
              {ICON_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </>
          )}
          {kind === 'side' && (
            <>
              <option value="left">Left</option>
              <option value="right">Right</option>
            </>
          )}
          {kind === 'website' && <option value="website">Website</option>}
        </select>
      ) : (
        <input
          className="form-control mt-1"
          type={kind === 'number' ? 'number' : 'text'}
          value={typeof value === 'number' ? value : asString(value)}
          disabled={disabled}
          min={field.min}
          max={field.max}
          step={field.step}
          onChange={(e) => onChange(kind === 'number' && e.target.value !== '' ? Number(e.target.value) : e.target.value)}
        />
      )}
    </label>
  )
}

function ImageInput({
  language,
  label,
  url,
  disabled,
  onUpload,
}: {
  language: Language
  label: string
  url: string
  disabled: boolean
  onUpload: (file: File, language: Language) => Promise<boolean>
}) {
  const [file, setFile] = useState<File | null>(null)
  const [inputKey, setInputKey] = useState(0)
  const [broken, setBroken] = useState(false)
  const upload = async () => {
    if (!file) return
    if (await onUpload(file, language)) {
      setFile(null)
      setInputKey((k) => k + 1)
      setBroken(false)
    }
  }
  return (
    <div className="col-12 col-md-6">
      <div className="border rounded p-3 h-100">
        <div className="small fw-semibold mb-2">
          {label} ({language === 'en' ? 'English' : 'Arabic'})
        </div>
        {url && !broken ? (
          <img
            src={previewUrl(url)}
            alt={label}
            className="rounded border mb-2 w-100"
            style={{ height: 150, objectFit: 'contain', background: '#f8f9fa' }}
            onError={() => setBroken(true)}
          />
        ) : (
          <div className="small text-muted p-3 border rounded mb-2">{url ? 'Preview unavailable' : 'No image uploaded'}</div>
        )}
        {url && (
          <a className="small d-block text-truncate mb-2" href={previewUrl(url)} target="_blank" rel="noreferrer">
            {url}
          </a>
        )}
        <input
          key={inputKey}
          type="file"
          accept="image/*"
          aria-label={`${label} (${language})`}
          className="form-control form-control-sm"
          disabled={disabled}
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f && !f.type.startsWith('image/')) {
              toast.error('Please select an image file.')
              e.target.value = ''
              setFile(null)
              return
            }
            setFile(f ?? null)
          }}
        />
        <button type="button" className="btn btn-sm btn-outline-primary mt-2" disabled={!file || disabled} onClick={() => void upload()}>
          Upload image
        </button>
        <div className="small text-muted mt-1">Replaces this language only.</div>
      </div>
    </div>
  )
}

type ImageGroupProps = {
  label: string
  media: unknown
  disabled: boolean
  onUpload: (file: File, language: Language) => Promise<boolean>
}
function ImageGroup({ label, media, disabled, onUpload }: ImageGroupProps) {
  const images = media as ILocalizedMedia | undefined
  return (
    <div className="mb-4">
      <div className="small fw-semibold mb-2">{label}</div>
      <div className="row g-2">
        {LANGS.map(({ code }) => {
          const url = images?.[code]?.[0]?.url || ''
          return <ImageInput key={`${code}:${url}`} language={code} label={label} url={url} disabled={disabled} onUpload={onUpload} />
        })}
      </div>
    </div>
  )
}

/* ---------- Section editor ---------- */
function Editor({ initialData, reload }: { initialData: AboutUs; reload: () => Promise<AboutUs> }) {
  const [snapshot, setSnapshot] = useState(initialData)
  const [active, setActive] = useState<SectionKey>('hero')
  const config = SECTIONS.find((s) => s.key === active) ?? SECTIONS[0]
  const [draft, setDraft] = useState<RecordValue>(() => buildDraft(SECTIONS[0], initialData.hero))
  const [reloading, setReloading] = useState(false)
  const [updateAboutUs, { isLoading: saving }] = useUpdateAboutUsMutation()
  const [updateImage, { isLoading: uploading }] = useUpdateAboutUsImageMutation()
  const busy = saving || uploading || reloading
  const savedSection = snapshot[active]
  const dirty = JSON.stringify(draft) !== JSON.stringify(buildDraft(config, savedSection))

  const changeSection = (key: SectionKey) => {
    if (key === active || busy) return
    if (dirty && !window.confirm('Discard unsaved changes in this section?')) return
    const next = SECTIONS.find((s) => s.key === key)
    if (!next) return
    setActive(key)
    setDraft(buildDraft(next, snapshot[key]))
  }

  const changeField = (path: string, value: unknown) => setDraft((prev) => set(prev, path, value))

  const changeRows = (key: string, transform: (rows: unknown[]) => unknown[]) => {
    setDraft((prev) => set(prev, key, transform(asList(get(prev, key)))))
  }

  const addRow = (list: ListConfig) => {
    changeRows(list.key, (rows) => {
      if (rows.length >= (list.max ?? MAX_ITEMS)) return rows
      if (list.localizedRows) return [...rows, blankText()]
      let row = copyFields({}, list.fields ?? [])
      if (list.imageTarget) {
        const id =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `item-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
        row = { ...row, id }
      }
      if (list.fields?.some((f) => f.key === 'number')) row.number = String(rows.length + 1).padStart(2, '0')
      return [...rows, row]
    })
  }

  const moveRow = (key: string, index: number, direction: -1 | 1) =>
    changeRows(key, (rows) => {
      const next = index + direction
      if (next < 0 || next >= rows.length) return rows
      const copy = [...rows]
      ;[copy[index], copy[next]] = [copy[next], copy[index]]
      return copy
    })

  const updateRow = (list: ListConfig, index: number, path: string, value: unknown) =>
    changeRows(list.key, (rows) => rows.map((row, i) => (i === index ? (list.localizedRows ? value : set(asRecord(row), path, value)) : row)))

  const removeRow = (list: ListConfig, index: number) => {
    if (window.confirm(`Remove ${list.singular.toLowerCase()} ${index + 1}? Save the section to apply this change.`)) {
      changeRows(list.key, (rows) => rows.filter((_, i) => i !== index))
    }
  }

  const save = async () => {
    if (busy || !dirty || active === 'watermark') return
    try {
      const patch = buildPatch(config, draft)
      const updated = await updateAboutUs(patch).unwrap()
      setSnapshot(updated)
      setDraft(buildDraft(config, updated[active]))
      toast.success(`${config.label} saved successfully.`)
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const upload = async (input: AboutImageInput): Promise<boolean> => {
    if (busy) return false
    try {
      const updated = await updateImage(input).unwrap()
      // Keep the unsaved text draft. Only refresh the server snapshot and photos.
      setSnapshot(updated)
      toast.success('Image uploaded successfully.')
      return true
    } catch (error) {
      toast.error(getErrorMessage(error))
      return false
    }
  }

  const refresh = async () => {
    if (busy || (dirty && !window.confirm('Discard unsaved changes and reload from the server?'))) return
    setReloading(true)
    try {
      const fresh = await reload()
      setSnapshot(fresh)
      setDraft(buildDraft(config, fresh[active]))
      toast.success('Content reloaded.')
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setReloading(false)
    }
  }

  const directImage = config.image
  return (
    <div className="card">
      <div className="card-body">
        <div className="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-4">
          <div>
            <h5 className="fw-bold mb-1">About Us Content</h5>
            <p className="text-muted mb-0 small">Edit English and Arabic content section by section.</p>
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary d-flex gap-1 align-items-center"
            disabled={busy}
            onClick={() => void refresh()}>
            <IconifyIcon icon="solar:refresh-outline" />
            {reloading ? 'Reloading...' : 'Reload'}
          </button>
        </div>

        <div className="row g-4">
          <aside className="col-12 col-xl-3">
            <div className="list-group">
              {SECTIONS.map((section) => (
                <button
                  key={section.key}
                  type="button"
                  disabled={busy}
                  className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center ${active === section.key ? 'active' : ''}`}
                  onClick={() => changeSection(section.key)}>
                  <span>{section.label}</span>
                  {active === section.key && dirty && <span className="badge bg-warning text-dark">Unsaved</span>}
                </button>
              ))}
            </div>
          </aside>
          <section className="col-12 col-xl-9" key={active}>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 pb-3 border-bottom">
              <h5 className="mb-0">{config.label}</h5>
              {active !== 'watermark' && (
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-light"
                    disabled={!dirty || busy}
                    onClick={() => {
                      if (window.confirm('Discard unsaved changes?')) setDraft(buildDraft(config, savedSection))
                    }}>
                    Discard changes
                  </button>
                  <button type="button" className="btn btn-sm btn-primary" disabled={!dirty || busy} onClick={() => void save()}>
                    {saving ? 'Saving...' : 'Save section'}
                  </button>
                </div>
              )}
            </div>
            {config.fields.map((field) => (
              <FieldInput
                key={field.key}
                field={field}
                value={get(draft, field.key)}
                disabled={busy}
                onChange={(value) => changeField(field.key, value)}
              />
            ))}

            {directImage && (
              <ImageGroup
                label={directImage.label}
                media={get(savedSection, directImage.key)}
                disabled={busy}
                onUpload={(image, language) => upload({ target: directImage.target, language, image })}
              />
            )}

            {(config.lists ?? []).map((list) => {
              const rows = asList(draft[list.key])
              const savedRows = asList(get(savedSection, list.key))
              const target = list.imageTarget
              return (
                <div key={list.key} className="mt-4 mb-4">
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                    <h6 className="fw-bold mb-0">
                      {list.label} ({rows.length}/{list.max ?? MAX_ITEMS})
                    </h6>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1"
                      disabled={busy || rows.length >= (list.max ?? MAX_ITEMS)}
                      onClick={() => addRow(list)}>
                      <IconifyIcon icon="solar:add-circle-broken" /> Add {list.singular.toLowerCase()}
                    </button>
                  </div>

                  {rows.length === 0 && <div className="border rounded p-3 text-muted small">No items. Add one to get started.</div>}

                  {rows.map((row, index) => {
                    const rowId = idOf(row)
                    const savedRow = target ? savedRows.find((item) => idOf(item) === rowId) : undefined
                    return (
                      <div className="border rounded p-3 mb-3" key={rowId || index}>
                        <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                          <span className="small fw-semibold">
                            {list.singular} {index + 1}
                          </span>
                          <div className="d-flex gap-1">
                            <button
                              type="button"
                              className="btn btn-sm btn-light"
                              aria-label="Move item up"
                              disabled={busy || index === 0}
                              onClick={() => moveRow(list.key, index, -1)}>
                              ↑
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-light"
                              aria-label="Move item down"
                              disabled={busy || index === rows.length - 1}
                              onClick={() => moveRow(list.key, index, 1)}>
                              ↓
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-soft-danger"
                              aria-label="Remove item"
                              disabled={busy}
                              onClick={() => removeRow(list, index)}>
                              <IconifyIcon icon="solar:trash-bin-trash-broken" />
                            </button>
                          </div>
                        </div>

                        {list.localizedRows ? (
                          <FieldInput
                            field={localized('', list.singular, true)}
                            value={row}
                            disabled={busy}
                            onChange={(value) => updateRow(list, index, '', value)}
                          />
                        ) : (
                          (list.fields ?? []).map((field) => (
                            <FieldInput
                              key={field.key}
                              field={field}
                              value={get(row, field.key)}
                              disabled={busy}
                              onChange={(value) => updateRow(list, index, field.key, value)}
                            />
                          ))
                        )}

                        {target && !!savedRow && (
                          <ImageGroup
                            label={`${list.singular} photo`}
                            media={get(savedRow, 'image')}
                            disabled={busy}
                            onUpload={(image, language) => upload({ target, itemId: rowId, language, image })}
                          />
                        )}
                        {target && !savedRow && (
                          <p className="small text-muted mb-0">Save this section before uploading an image for the new item.</p>
                        )}
                      </div>
                    )
                  })}
                </div>
              )
            })}

            {uploading && (
              <p className="text-primary small" role="status">
                Uploading image to Cloudinary...
              </p>
            )}
            {active !== 'watermark' && (
              <div className="d-flex justify-content-end align-items-center gap-3 pt-3 border-top">
                <span className="text-muted small">{dirty ? 'Unsaved changes' : 'No unsaved changes'}</span>
                <button type="button" className="btn btn-primary" disabled={!dirty || busy} onClick={() => void save()}>
                  {saving ? 'Saving...' : 'Save section'}
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

/* ---------- Page component ---------- */
const AboutHero = () => {
  const { data, isLoading, isError, refetch } = useGetAboutUsQuery()

  if (isLoading) return <div className="card card-body text-muted">Loading About Us content...</div>
  if (!data)
    return (
      <div className="card card-body">
        <p className="text-danger">{isError ? 'Could not load About Us content.' : 'No content returned.'}</p>
        <button type="button" className="btn btn-sm btn-primary align-self-start" onClick={() => void refetch()}>
          Try again
        </button>
      </div>
    )

  return <Editor initialData={data} reload={() => refetch().unwrap()} />
}

export default AboutHero
