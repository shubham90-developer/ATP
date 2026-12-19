/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import { Modal } from 'react-bootstrap'
import {
  useGetProjectsQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useUpdateProjectsSectionMutation,
  useUpdateProjectMediaMutation,
  type IProject,
  type IProjectsSection,
  type IHeading,
  type ILocalizedString,
  type ILocalizedMedia,
  type ISeo,
  type IStat,
  type IAvailableUnit,
  type IProjectBadge,
  type IAmenity,
  type IProjectTestimonial,
  type BadgeColor,
  type ProjectMediaTarget,
  type ProjectMediaInput,
  type ProjectMediaResponse,
} from '@/store/projectsApi'

type Language = 'en' | 'ar'
type Editor = { mode: 'add' | 'edit'; project: IProject } | { mode: 'section'; section: IProjectsSection }
type QueuedMedia = Omit<ProjectMediaInput, 'id'>
type ProjectTab = 'basic' | 'banner' | 'details' | 'amenities' | 'summary' | 'units' | 'testimonials' | 'seo'
type SectionTab = 'listing' | 'menu' | 'home' | 'table' | 'controls' | 'enquiry' | 'seo'
type Tab = ProjectTab | SectionTab

const languages: Language[] = ['en', 'ar']
const projectTabs: { key: ProjectTab; label: string }[] = [
  { key: 'basic', label: 'Basic details' },
  { key: 'banner', label: 'Detail banner' },
  { key: 'details', label: 'Description' },
  { key: 'amenities', label: 'Amenities' },
  { key: 'summary', label: 'Unit summary' },
  { key: 'units', label: 'Available units' },
  { key: 'testimonials', label: 'Testimonials' },
  { key: 'seo', label: 'SEO' },
]
const sectionTabs: { key: SectionTab; label: string }[] = [
  { key: 'listing', label: 'Listing & banner' },
  { key: 'menu', label: 'Navbar menu' },
  { key: 'home', label: 'Homepage gallery' },
  { key: 'table', label: 'Unit table' },
  { key: 'controls', label: 'Media labels' },
  { key: 'enquiry', label: 'Enquiry form' },
  { key: 'seo', label: 'SEO' },
]

const emptyText = (): ILocalizedString => ({ en: '', ar: '' })
const emptyMedia = (): ILocalizedMedia => ({ en: { url: '', publicId: '' }, ar: { url: '', publicId: '' } })
const emptyHeading = (): IHeading => ({ badge: emptyText(), title: emptyText(), highlightedTitle: emptyText() })
const emptySeo = (): ISeo => ({
  title: emptyText(),
  description: emptyText(),
  keywords: { en: [], ar: [] },
  openGraph: { title: emptyText(), description: emptyText(), type: 'website' },
})
const emptyProject = (order: number): IProject => ({
  id: '',
  slug: '',
  title: emptyText(),
  description: emptyText(),
  destination: emptyText(),
  image: emptyMedia(),
  video: emptyMedia(),
  order,
  showInMenu: true,
  banner: { ...emptyHeading(), description: emptyText(), video: emptyMedia(), poster: emptyMedia(), badges: [] },
  details: { ...emptyHeading(), paragraphs: [], image: emptyMedia(), imageAlt: emptyText() },
  amenities: { ...emptyHeading(), enabled: false, items: [] },
  unitSummary: { ...emptyHeading(), enabled: false, counters: [] },
  availableUnits: { ...emptyHeading(), enabled: false, items: [] },
  testimonials: { ...emptyHeading(), enabled: false, items: [] },
  seo: emptySeo(),
})
const emptyUnit = (): IAvailableUnit => ({
  code: '',
  community: emptyText(),
  property: emptyText(),
  status: emptyText(),
  type: emptyText(),
  bedroom: emptyText(),
  view: emptyText(),
})
const unitFields = [
  ['community', 'Community'],
  ['property', 'Property name'],
  ['status', 'Status'],
  ['type', 'Unit type'],
  ['bedroom', 'Bedroom'],
  ['view', 'Unit view'],
] as const
const colors: BadgeColor[] = ['blue', 'green', 'yellow', 'purple', 'red', 'gray']
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T
const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
const friendly = (key: string) => key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())
const frontendUrl = (process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '')
const previewUrl = (url: string) => (url.startsWith('/') ? frontendUrl + url : url)
const mediaKey = (item: Pick<QueuedMedia, 'target' | 'language' | 'index'>) => item.target + ':' + item.language + ':' + (item.index ?? '')
const isVideo = (target: ProjectMediaTarget) => target === 'projectVideo' || target === 'bannerVideo'

const errorMessage = (error: unknown) => {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = error.data
    if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
      const issues = 'errors' in data && Array.isArray(data.errors) ? data.errors : []
      const first = issues[0]
      if (first && typeof first === 'object' && 'message' in first && typeof first.message === 'string') {
        const path = 'path' in first && Array.isArray(first.path) ? first.path.join('.') : ''
        return data.message + (path ? ' — ' + path + ': ' : ': ') + first.message
      }
      return data.message
    }
  }
  return error instanceof Error ? error.message : 'Request failed. Please try again.'
}

// Mutate a fresh cloned draft only; never modify RTK's cached response.
function applyMedia(editor: Editor, uploaded: ProjectMediaResponse): Editor {
  const next = clone(editor)
  let slot: ILocalizedMedia | undefined
  const { target, index, language, media } = uploaded

  if (next.mode === 'section') {
    const s = next.section
    switch (target) {
      case 'watermark':
        slot = s.watermark
        break
      case 'menuImage':
        slot = s.menu.image
        break
      case 'homeGallery':
        slot = index === undefined ? undefined : s.home.gallery[index]
        break
      case 'homeShowcase':
        slot = index === undefined ? undefined : s.home.showcase[index]
        break
      case 'clientImage':
        slot = index === undefined ? undefined : s.enquiryForm.clientImages[index]
        break
    }
  } else {
    const p = next.project
    switch (target) {
      case 'projectImage':
        slot = p.image
        break
      case 'projectVideo':
        slot = p.video
        break
      case 'bannerVideo':
        slot = p.banner.video
        break
      case 'bannerPoster':
        slot = p.banner.poster
        break
      case 'detailsImage':
        slot = p.details.image
        break
      case 'amenityImage':
        slot = index === undefined ? undefined : p.amenities.items[index]?.image
        break
      case 'testimonialImage':
        slot = index === undefined ? undefined : p.testimonials.items[index]?.image
        break
    }
  }
  if (!slot) throw new Error('Uploaded media slot no longer exists.')
  slot[language] = media
  return next
}

const cleanSeo = (seo: ISeo): ISeo => ({
  ...seo,
  keywords: {
    en: seo.keywords.en.map((x) => x.trim()).filter(Boolean),
    ar: seo.keywords.ar.map((x) => x.trim()).filter(Boolean),
  },
})

export default function ProjectsPage() {
  const { data, isLoading, isFetching, isError, refetch } = useGetProjectsQuery()
  const [createProject] = useCreateProjectMutation()
  const [updateProject] = useUpdateProjectMutation()
  const [deleteProject] = useDeleteProjectMutation()
  const [updateSection] = useUpdateProjectsSectionMutation()
  const [uploadMedia] = useUpdateProjectMediaMutation()

  const [search, setSearch] = useState('')
  const [editor, setEditor] = useState<Editor | null>(null)
  const [tab, setTab] = useState<Tab>('basic')
  const [pending, setPending] = useState<QueuedMedia[]>([])
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState<{ type: 'success' | 'danger'; text: string } | null>(null)

  const projects = data?.projects ?? []
  const q = search.trim().toLowerCase()
  const filtered = projects.filter((p) =>
    [p.title.en, p.title.ar, p.destination.en, p.destination.ar, p.slug].some((value) => value.toLowerCase().includes(q)),
  )

  const open = (next: Editor, firstTab: Tab) => {
    setEditor(next)
    setTab(firstTab)
    setPending([])
    setFormError('')
    setNotice(null)
  }
  const close = () => {
    if (saving) return
    setEditor(null)
    setPending([])
    setFormError('')
  }
  const openAdd = () => {
    const order = projects.length ? Math.max(...projects.map((p) => p.order)) + 1 : 0
    open({ mode: 'add', project: emptyProject(order) }, 'basic')
  }
  const editProject = <K extends keyof IProject>(key: K, value: IProject[K]) =>
    setEditor((current) => (current && current.mode !== 'section' ? { ...current, project: { ...current.project, [key]: value } } : current))
  const editSection = <K extends keyof IProjectsSection>(key: K, value: IProjectsSection[K]) =>
    setEditor((current) => (current?.mode === 'section' ? { ...current, section: { ...current.section, [key]: value } } : current))

  // Array media targets use indexes. When removing an item, shift queued indexes
  // so a file selected for a later item cannot accidentally attach to the wrong row.
  const removeQueuedIndex = (target: ProjectMediaTarget, index: number) =>
    setPending((current) =>
      current.flatMap((item) => {
        if (item.target !== target || item.index === undefined) return [item]
        if (item.index === index) return []
        return [{ ...item, index: item.index > index ? item.index - 1 : item.index }]
      }),
    )

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editor || saving) return

    if (editor.mode !== 'section') {
      const p = editor.project
      if (!p.title.en.trim() || !p.title.ar.trim() || !p.destination.en.trim() || !p.destination.ar.trim()) {
        setTab('basic')
        setFormError('Project title and destination are required in both languages.')
        return
      }
      if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(p.slug) || p.slug.length > 100 || ['section', 'image', 'media', 'admin'].includes(p.slug)) {
        setTab('basic')
        setFormError('Enter a valid lowercase URL slug, such as al-shamkha.')
        return
      }
    }

    setSaving(true)
    setFormError('')
    let savedContent = false
    try {
      let current: Editor
      if (editor.mode === 'section') {
        const section = { ...editor.section, seo: cleanSeo(editor.section.seo) }
        current = { mode: 'section', section: await updateSection(section).unwrap() }
      } else if (editor.mode === 'add') {
        const { id, ...body } = editor.project
        current = { mode: 'edit', project: await createProject({ ...body, seo: cleanSeo(body.seo) }).unwrap() }
      } else {
        const { id, slug, ...body } = editor.project
        current = { mode: 'edit', project: await updateProject({ id, data: { ...body, seo: cleanSeo(body.seo) } }).unwrap() }
      }
      savedContent = true
      setEditor(current)

      // Store the content and indexed rows first, then send each file.
      // Switch to edit mode after creation so a failed upload never repeats POST.
      for (const queued of pending) {
        const input: ProjectMediaInput = current.mode === 'section' ? queued : { ...queued, id: current.project.id }
        const uploaded = await uploadMedia(input).unwrap()
        current = applyMedia(current, uploaded)
        setEditor(current)
        setPending((previous) => previous.filter((item) => mediaKey(item) !== mediaKey(queued)))
      }

      setEditor(null)
      setPending([])
      setNotice({ type: 'success', text: 'Project content saved successfully.' })
    } catch (error) {
      setFormError(
        savedContent ? 'Content saved, but a media upload failed. Retry Save for the remaining files. ' + errorMessage(error) : errorMessage(error),
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (project: IProject) => {
    if (deleting || !window.confirm('Delete "' + project.title.en + '"? This cannot be undone.')) return
    setDeleting(project.id)
    setNotice(null)
    try {
      await deleteProject(project.id).unwrap()
      setNotice({ type: 'success', text: 'Project deleted successfully.' })
    } catch (error) {
      setNotice({ type: 'danger', text: errorMessage(error) })
    } finally {
      setDeleting(null)
    }
  }

  // Rendering helpers only. All UI and all state live in this single page.
  const bilingual = (label: string, value: ILocalizedString, change: (next: ILocalizedString) => void, multiline = false): ReactNode => (
    <div className="row g-3 mb-3">
      {languages.map((language) => (
        <div className="col-md-6" key={language}>
          <label className="form-label w-100">
            {label} ({language === 'en' ? 'English' : 'Arabic'})
            {multiline ? (
              <textarea
                className="form-control mt-1"
                rows={3}
                maxLength={15000}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                lang={language}
                value={value[language]}
                onChange={(event) => change({ ...value, [language]: event.target.value })}
              />
            ) : (
              <input
                className="form-control mt-1"
                maxLength={15000}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                lang={language}
                value={value[language]}
                onChange={(event) => change({ ...value, [language]: event.target.value })}
              />
            )}
          </label>
        </div>
      ))}
    </div>
  )
  const heading = <T extends IHeading>(value: T, change: (next: T) => void) => (
    <>
      {bilingual('Section label', value.badge, (badge) => change({ ...value, badge }))}
      {bilingual('Heading', value.title, (title) => change({ ...value, title }))}
      {bilingual('Highlighted heading', value.highlightedTitle, (highlightedTitle) => change({ ...value, highlightedTitle }))}
    </>
  )
  const checkbox = (label: string, checked: boolean, change: (next: boolean) => void) => (
    <label className="form-check mb-3">
      <input type="checkbox" className="form-check-input" checked={checked} onChange={(e) => change(e.target.checked)} /> {label}
    </label>
  )
  const list = <T,>(
    label: string,
    values: T[],
    change: (next: T[]) => void,
    initial: () => T,
    render: (item: T, replace: (item: T) => void, index: number) => ReactNode,
    max = 100,
    target?: ProjectMediaTarget,
  ) => (
    <div className="mb-4">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
        <h6 className="mb-0">
          {label} ({values.length})
        </h6>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          disabled={values.length >= max}
          onClick={() => change([...values, initial()])}>
          + Add item
        </button>
      </div>
      {values.map((item, index) => (
        <div className="border rounded p-3 mb-2" key={index}>
          <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
            <span className="fw-semibold small">Item {index + 1}</span>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => {
                if (target) removeQueuedIndex(target, index)
                change(values.filter((_, i) => i !== index))
              }}>
              Remove
            </button>
          </div>
          {render(item, (next) => change(values.map((value, i) => (i === index ? next : value))), index)}
        </div>
      ))}
      {!values.length && <p className="text-muted small mb-0">No items added.</p>}
    </div>
  )
  const options = (label: string, values: ILocalizedString[], change: (next: ILocalizedString[]) => void, max = 100, multiline = false) =>
    list(label, values, change, emptyText, (item, replace) => bilingual('Text', item, replace, multiline), max)
  const stats = (label: string, value: IStat[], change: (next: IStat[]) => void, max = 100) =>
    list(
      label,
      value,
      change,
      () => ({ label: emptyText(), value: emptyText() }),
      (item, replace) => (
        <>
          {bilingual('Label', item.label, (label) => replace({ ...item, label }))}
          {bilingual('Value', item.value, (value) => replace({ ...item, value }))}
        </>
      ),
      max,
    )

  const media = (label: string, value: ILocalizedMedia, target: ProjectMediaTarget, index?: number) => (
    <div className="mb-4">
      <h6>{label}</h6>
      <div className="row g-3">
        {languages.map((language) => {
          const video = isVideo(target)
          const max = video ? 100 : 10
          const key = mediaKey({ target, language, index })
          const selected = pending.find((item) => mediaKey(item) === key)
          const src = value[language].url
          return (
            <div className="col-md-6" key={key}>
              <div className="border rounded p-3 h-100">
                <p className="fw-semibold mb-2">
                  {language === 'en' ? 'English' : 'Arabic'} {video ? 'video' : 'image'}
                </p>
                {src ? (
                  video ? (
                    <video
                      src={previewUrl(src)}
                      controls
                      preload="metadata"
                      className="rounded border mb-2"
                      style={{ width: '100%', height: 140, objectFit: 'contain' }}
                    />
                  ) : (
                    <img
                      src={previewUrl(src)}
                      alt={label}
                      className="rounded border mb-2"
                      style={{ width: '100%', height: 140, objectFit: 'contain' }}
                    />
                  )
                ) : (
                  <div className="bg-light rounded text-muted d-flex justify-content-center align-items-center mb-2" style={{ height: 140 }}>
                    No {video ? 'video' : 'image'} uploaded
                  </div>
                )}
                <label className="form-label w-100">
                  Upload {video ? 'video' : 'image'}
                  <input
                    type="file"
                    accept={video ? 'video/*' : 'image/*'}
                    className="form-control mt-1"
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      event.target.value = ''
                      if (!file) return
                      if (!file.type.startsWith(video ? 'video/' : 'image/') || file.size > max * 1024 * 1024) {
                        setFormError('Select a ' + (video ? 'video' : 'image') + ' of ' + max + ' MB or smaller.')
                        return
                      }
                      setFormError('')
                      setPending((previous) => [...previous.filter((item) => mediaKey(item) !== key), { target, language, index, file }])
                    }}
                  />
                </label>
                {selected && (
                  <div className="d-flex align-items-center justify-content-between gap-2">
                    <span className="small text-success text-break">{selected.file.name} (pending)</span>
                    <button
                      type="button"
                      className="btn btn-sm btn-light"
                      onClick={() => setPending((previous) => previous.filter((item) => mediaKey(item) !== key))}>
                      Remove
                    </button>
                  </div>
                )}
                <div className="form-text">Maximum {max} MB. Uploaded on Save.</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
  const mediaList = (label: string, values: ILocalizedMedia[], change: (next: ILocalizedMedia[]) => void, target: ProjectMediaTarget, max: number) =>
    list(label, values, change, emptyMedia, (item, _replace, index) => media(label, item, target, index), max, target)

  const seo = (value: ISeo, change: (next: ISeo) => void) => (
    <>
      {bilingual('Meta title', value.title, (title) => change({ ...value, title }))}
      {bilingual('Meta description', value.description, (description) => change({ ...value, description }), true)}
      <div className="row g-3 mb-3">
        {languages.map((language) => (
          <div key={language} className="col-md-6">
            <label className="form-label w-100">
              Keywords ({language === 'en' ? 'English' : 'Arabic'}) — one per line
              <textarea
                className="form-control mt-1"
                rows={4}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                value={value.keywords[language].join('\n')}
                onChange={(event) => change({ ...value, keywords: { ...value.keywords, [language]: event.target.value.split('\n') } })}
              />
            </label>
          </div>
        ))}
      </div>
      {bilingual('Open Graph title', value.openGraph.title, (title) => change({ ...value, openGraph: { ...value.openGraph, title } }))}
      {bilingual(
        'Open Graph description',
        value.openGraph.description,
        (description) => change({ ...value, openGraph: { ...value.openGraph, description } }),
        true,
      )}
      <label className="form-label">
        Open Graph type
        <input className="form-control mt-1" readOnly value={value.openGraph.type} />
      </label>
    </>
  )

  const renderProject = (p: IProject) => {
    const { banner, details, amenities, unitSummary, availableUnits, testimonials } = p
    switch (tab) {
      case 'basic':
        return (
          <>
            {bilingual('Project name', p.title, (title) => {
              editProject('title', title)
              if (editor?.mode === 'add' && (!p.slug || p.slug === slugify(p.title.en))) {
                editProject('slug', slugify(title.en))
              }
            })}
            <label className="form-label w-100 mb-3">
              URL slug
              <input
                className="form-control mt-1"
                value={p.slug}
                readOnly={editor?.mode === 'edit'}
                maxLength={100}
                onChange={(event) => editProject('slug', event.target.value)}
                placeholder="al-shamkha"
              />
            </label>
            {bilingual('Card description', p.description, (description) => editProject('description', description), true)}
            {bilingual('Destination', p.destination, (destination) => editProject('destination', destination))}
            <label className="form-label mb-3">
              Display order
              <input
                type="number"
                min={0}
                step={1}
                className="form-control mt-1"
                value={p.order}
                onChange={(e) => editProject('order', Math.max(0, Math.floor(Number(e.target.value) || 0)))}
              />
            </label>
            {checkbox('Show in navigation menu', p.showInMenu, (showInMenu) => editProject('showInMenu', showInMenu))}
            {media('Project cover / menu image', p.image, 'projectImage')}
            {media('Project card video', p.video, 'projectVideo')}
          </>
        )
      case 'banner':
        return (
          <>
            {heading(banner, (value) => editProject('banner', value))}
            {bilingual('Description', banner.description, (description) => editProject('banner', { ...banner, description }), true)}
            {media('Banner video', banner.video, 'bannerVideo')}
            {media('Video poster', banner.poster, 'bannerPoster')}
            {list<IProjectBadge>(
              'Status badges',
              banner.badges,
              (badges) => editProject('banner', { ...banner, badges }),
              () => ({ label: emptyText(), color: 'gray' }),
              (item, replace) => (
                <>
                  {bilingual('Badge text', item.label, (label) => replace({ ...item, label }))}
                  <label className="form-label">
                    Color
                    <select
                      className="form-select mt-1"
                      value={item.color}
                      onChange={(event) => replace({ ...item, color: event.target.value as BadgeColor })}>
                      {colors.map((color) => (
                        <option key={color} value={color}>
                          {friendly(color)}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              ),
              20,
            )}
          </>
        )
      case 'details':
        return (
          <>
            {heading(details, (value) => editProject('details', value))}
            {options('Description paragraphs', details.paragraphs, (paragraphs) => editProject('details', { ...details, paragraphs }), 30, true)}
            {bilingual('Image alt text', details.imageAlt, (imageAlt) => editProject('details', { ...details, imageAlt }))}
            {media('Project detail image', details.image, 'detailsImage')}
          </>
        )
      case 'amenities':
        return (
          <>
            {checkbox('Publish amenities', amenities.enabled, (enabled) => editProject('amenities', { ...amenities, enabled }))}
            {heading(amenities, (value) => editProject('amenities', value))}
            {list<IAmenity>(
              'Amenities',
              amenities.items,
              (items) => editProject('amenities', { ...amenities, items }),
              () => ({ title: emptyText(), image: emptyMedia() }),
              (item, replace, index) => (
                <>
                  {bilingual('Amenity name', item.title, (title) => replace({ ...item, title }))}
                  {media('Amenity image', item.image, 'amenityImage', index)}
                </>
              ),
              100,
              'amenityImage',
            )}
          </>
        )
      case 'summary':
        return (
          <>
            <p className="text-muted small">Enable only after the unit counts are confirmed.</p>
            {checkbox('Publish unit summary', unitSummary.enabled, (enabled) => editProject('unitSummary', { ...unitSummary, enabled }))}
            {heading(unitSummary, (value) => editProject('unitSummary', value))}
            {stats('Unit counters', unitSummary.counters, (counters) => editProject('unitSummary', { ...unitSummary, counters }))}
          </>
        )
      case 'units':
        return (
          <>
            <p className="text-muted small">Draft units are visible here only. Verify availability before publishing.</p>
            {checkbox('Publish available units', availableUnits.enabled, (enabled) => editProject('availableUnits', { ...availableUnits, enabled }))}
            {heading(availableUnits, (value) => editProject('availableUnits', value))}
            {list<IAvailableUnit>(
              'Available units',
              availableUnits.items,
              (items) => editProject('availableUnits', { ...availableUnits, items }),
              emptyUnit,
              (item, replace) => (
                <>
                  <label className="form-label w-100 mb-3">
                    Unit code (unique)
                    <input
                      className="form-control mt-1"
                      maxLength={150}
                      value={item.code}
                      onChange={(e) => replace({ ...item, code: e.target.value })}
                    />
                  </label>
                  {unitFields.map(([key, label]) => (
                    <div key={key}>{bilingual(label, item[key], (value) => replace({ ...item, [key]: value }))}</div>
                  ))}
                </>
              ),
              500,
            )}
          </>
        )
      case 'testimonials':
        return (
          <>
            {checkbox('Publish testimonials', testimonials.enabled, (enabled) => editProject('testimonials', { ...testimonials, enabled }))}
            {heading(testimonials, (value) => editProject('testimonials', value))}
            {list<IProjectTestimonial>(
              'Client reviews',
              testimonials.items,
              (items) => editProject('testimonials', { ...testimonials, items }),
              () => ({ name: emptyText(), role: emptyText(), text: emptyText(), rating: 5, image: emptyMedia() }),
              (item, replace, index) => (
                <>
                  {bilingual('Client name', item.name, (name) => replace({ ...item, name }))}
                  {bilingual('Role', item.role, (role) => replace({ ...item, role }))}
                  {bilingual('Review', item.text, (text) => replace({ ...item, text }), true)}
                  <label className="form-label mb-3">
                    Rating
                    <select className="form-select mt-1" value={item.rating} onChange={(e) => replace({ ...item, rating: Number(e.target.value) })}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n} / 5
                        </option>
                      ))}
                    </select>
                  </label>
                  {media('Client image', item.image, 'testimonialImage', index)}
                </>
              ),
              100,
              'testimonialImage',
            )}
          </>
        )
      case 'seo':
        return seo(p.seo, (value) => editProject('seo', value))
      default:
        return null
    }
  }

  const renderSection = (s: IProjectsSection) => {
    const { banner, listing, menu, home, unitTable, controls, enquiryForm } = s
    switch (tab) {
      case 'listing':
        return (
          <>
            {media('Logo watermark', s.watermark, 'watermark')}
            {heading(banner, (value) => editSection('banner', value))}
            {bilingual('Banner description', banner.description, (description) => editSection('banner', { ...banner, description }), true)}
            {(['filterLabel', 'allLabel', 'exploreLabel', 'emptyMessage'] as const).map((key) => (
              <div key={key}>{bilingual(friendly(key), listing[key], (value) => editSection('listing', { ...listing, [key]: value }))}</div>
            ))}
          </>
        )
      case 'menu':
        return (
          <>
            {(['heading', 'viewAll', 'label', 'title', 'cta'] as const).map((key) => (
              <div key={key}>{bilingual(friendly(key), menu[key], (value) => editSection('menu', { ...menu, [key]: value }))}</div>
            ))}
            {media('Featured menu image', menu.image, 'menuImage')}
          </>
        )
      case 'home':
        return (
          <>
            {heading(home, (value) => editSection('home', value))}
            {bilingual('Call to action', home.cta, (cta) => editSection('home', { ...home, cta }))}
            {bilingual('Gallery title', home.galleryTitle, (galleryTitle) => editSection('home', { ...home, galleryTitle }))}
            {bilingual('Showcase label', home.showcaseLabel, (showcaseLabel) => editSection('home', { ...home, showcaseLabel }))}
            {mediaList('Gallery images', home.gallery, (gallery) => editSection('home', { ...home, gallery }), 'homeGallery', 100)}
            {mediaList('Showcase images (up to 3)', home.showcase, (showcase) => editSection('home', { ...home, showcase }), 'homeShowcase', 3)}
            <p className="small text-muted">Check the project, pricing and handover figures before publishing.</p>
            {checkbox('Publish homepage statistics', home.showStats, (showStats) => editSection('home', { ...home, showStats }))}
            {stats('Homepage statistics', home.stats, (stats) => editSection('home', { ...home, stats }), 20)}
          </>
        )
      case 'table':
        return (
          <>
            <h6 className="mb-3">Column headings</h6>
            {(Object.keys(unitTable.columns) as (keyof typeof unitTable.columns)[]).map((key) => (
              <div key={key}>
                {bilingual(friendly(key), unitTable.columns[key], (value) =>
                  editSection('unitTable', { ...unitTable, columns: { ...unitTable.columns, [key]: value } }),
                )}
              </div>
            ))}
            <h6 className="mb-3">Table labels</h6>
            {(['show', 'entries', 'searchPlaceholder', 'emptyMessage', 'showing', 'to', 'of', 'previous', 'next'] as const).map((key) => (
              <div key={key}>{bilingual(friendly(key), unitTable[key], (value) => editSection('unitTable', { ...unitTable, [key]: value }))}</div>
            ))}
            {list<number>(
              'Page size options',
              unitTable.pageSizes,
              (pageSizes) => editSection('unitTable', { ...unitTable, pageSizes }),
              () => 10,
              (value, replace) => (
                <label className="form-label">
                  Rows per page
                  <input
                    type="number"
                    min={1}
                    max={100}
                    step={1}
                    className="form-control mt-1"
                    value={value}
                    onChange={(e) => replace(Math.min(100, Math.max(1, Math.floor(Number(e.target.value) || 1))))}
                  />
                </label>
              ),
              10,
            )}
          </>
        )
      case 'controls':
        return (
          <>
            {(Object.keys(controls) as (keyof typeof controls)[]).map((key) => (
              <div key={key}>{bilingual(friendly(key), controls[key], (value) => editSection('controls', { ...controls, [key]: value }))}</div>
            ))}
          </>
        )
      case 'enquiry':
        return (
          <>
            {heading(enquiryForm, (value) => editSection('enquiryForm', value))}
            {bilingual('Description', enquiryForm.description, (description) => editSection('enquiryForm', { ...enquiryForm, description }), true)}
            {bilingual('Quote title', enquiryForm.quoteTitle, (quoteTitle) => editSection('enquiryForm', { ...enquiryForm, quoteTitle }))}
            {bilingual('Quote subtitle', enquiryForm.quoteSubtitle, (quoteSubtitle) => editSection('enquiryForm', { ...enquiryForm, quoteSubtitle }))}
            <label className="form-label mb-3">
              Country code
              <input
                className="form-control mt-1"
                value={enquiryForm.countryCode}
                onChange={(e) => editSection('enquiryForm', { ...enquiryForm, countryCode: e.target.value })}
              />
            </label>
            {options('Locations', enquiryForm.locations, (locations) => editSection('enquiryForm', { ...enquiryForm, locations }))}
            {options('Interests', enquiryForm.interests, (interests) => editSection('enquiryForm', { ...enquiryForm, interests }))}
            {mediaList(
              'Client images',
              enquiryForm.clientImages,
              (clientImages) => editSection('enquiryForm', { ...enquiryForm, clientImages }),
              'clientImage',
              20,
            )}
            {bilingual('Trusted by title', enquiryForm.trustedTitle, (trustedTitle) => editSection('enquiryForm', { ...enquiryForm, trustedTitle }))}
            {bilingual('Trusted by text', enquiryForm.trustedText, (trustedText) => editSection('enquiryForm', { ...enquiryForm, trustedText }))}
            <h6 className="mb-3">Form labels and messages</h6>
            {Object.entries(enquiryForm.labels).map(([key, value]) => (
              <div key={key}>
                {bilingual(friendly(key), value, (next) =>
                  editSection('enquiryForm', {
                    ...enquiryForm,
                    labels: { ...enquiryForm.labels, [key]: next },
                  }),
                )}
              </div>
            ))}
          </>
        )
      case 'seo':
        return seo(s.seo, (value) => editSection('seo', value))
      default:
        return null
    }
  }

  const tabs = editor?.mode === 'section' ? sectionTabs : projectTabs

  return (
    <div className="p-3">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Projects</h4>
          <p className="text-muted small mb-0">{projects.length} projects</p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={!data || !!deleting}
            onClick={() => {
              if (data) open({ mode: 'section', section: clone(data.section) }, 'listing')
            }}>
            Edit page content
          </button>
          <button type="button" className="btn btn-primary" disabled={!data || !!deleting} onClick={openAdd}>
            + Add Project
          </button>
        </div>
      </div>

      {notice && (
        <div className={'alert alert-' + notice.type + ' d-flex align-items-center justify-content-between'} role="alert">
          <span>{notice.text}</span>
          <button type="button" className="btn-close" aria-label="Dismiss" onClick={() => setNotice(null)} />
        </div>
      )}

      <div className="card">
        <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
          <input
            className="form-control"
            style={{ maxWidth: 360 }}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by project or destination..."
            aria-label="Search projects"
          />
          <button type="button" className="btn btn-sm btn-outline-secondary" disabled={isFetching} onClick={() => void refetch()}>
            {isFetching ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
        {isLoading ? (
          <div className="card-body text-muted">
            <span className="spinner-border spinner-border-sm me-2" />
            Loading projects...
          </div>
        ) : isError && !data ? (
          <div className="card-body text-danger" role="alert">
            Unable to load projects. Click Refresh to retry.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Image</th>
                  <th>Project (EN / AR)</th>
                  <th>Destination</th>
                  <th>Available units</th>
                  <th>Menu</th>
                  <th>Order</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const src = p.image.en.url || p.image.ar.url
                  return (
                    <tr key={p.id}>
                      <td>
                        {src ? (
                          <img
                            src={previewUrl(src)}
                            alt={p.title.en}
                            width={72}
                            height={50}
                            className="rounded border"
                            style={{ objectFit: 'cover' }}
                          />
                        ) : (
                          <span className="text-muted small">No image</span>
                        )}
                      </td>
                      <td className="fw-semibold">
                        {p.title.en}
                        <div className="text-muted small" lang="ar" dir="rtl">
                          {p.title.ar}
                        </div>
                      </td>
                      <td>
                        {p.destination.en}
                        <div className="text-muted small" lang="ar" dir="rtl">
                          {p.destination.ar}
                        </div>
                      </td>
                      <td>
                        <span className={'badge ' + (p.availableUnits.enabled ? 'bg-success' : 'bg-secondary')}>
                          {p.availableUnits.items.length} {p.availableUnits.enabled ? 'published' : 'draft'}
                        </span>
                      </td>
                      <td>
                        <span className={'badge ' + (p.showInMenu ? 'bg-success' : 'bg-secondary')}>{p.showInMenu ? 'Shown' : 'Hidden'}</span>
                      </td>
                      <td>{p.order}</td>
                      <td>
                        <div className="d-flex justify-content-end gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            disabled={!!deleting}
                            onClick={() => open({ mode: 'edit', project: clone(p) }, 'basic')}>
                            Edit
                          </button>
                          <button type="button" className="btn btn-sm btn-outline-danger" disabled={!!deleting} onClick={() => void handleDelete(p)}>
                            {deleting === p.id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {!filtered.length && (
                  <tr>
                    <td colSpan={7} className="text-center text-muted py-4">
                      {q ? 'No matching projects.' : 'No projects found. Add a project to get started.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal show={editor !== null} onHide={close} size="xl" centered scrollable backdrop={saving ? 'static' : true} keyboard={!saving}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title as="h5">
            {editor?.mode === 'section' ? 'Edit Projects Page Content' : editor?.mode === 'add' ? 'Add Project' : 'Edit Project'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editor && (
            <form id="projects-editor" onSubmit={handleSave}>
              <fieldset disabled={saving}>
                <div className="nav nav-pills flex-wrap gap-1 border-bottom pb-3 mb-4">
                  {tabs.map((item) => (
                    <button
                      type="button"
                      key={item.key}
                      className={'nav-link ' + (tab === item.key ? 'active' : '')}
                      onClick={() => setTab(item.key)}>
                      {item.label}
                    </button>
                  ))}
                </div>
                {editor.mode === 'section' ? renderSection(editor.section) : renderProject(editor.project)}
              </fieldset>
            </form>
          )}
        </Modal.Body>
        <Modal.Footer className="flex-wrap">
          {formError && (
            <div className="alert alert-danger w-100 mb-1" role="alert">
              {formError}
            </div>
          )}
          {!!pending.length && <span className="small text-muted me-auto">{pending.length} file(s) waiting to upload</span>}
          <button type="button" className="btn btn-light" disabled={saving} onClick={close}>
            Cancel
          </button>
          <button type="submit" form="projects-editor" className="btn btn-primary" disabled={saving || !editor}>
            {saving ? 'Saving...' : editor?.mode === 'add' ? 'Add Project' : 'Save Changes'}
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}
