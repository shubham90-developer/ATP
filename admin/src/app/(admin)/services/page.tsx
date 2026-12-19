/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, type FormEvent, type ReactNode } from 'react'
import { Modal } from 'react-bootstrap'
import {
  useGetServicesQuery,
  useCreateServiceMutation,
  useUpdateServiceMutation,
  useDeleteServiceMutation,
  useUpdateServicesSectionMutation,
  useUpdateServiceImageMutation,
} from '@/store/servicesApi'
import type {
  IService,
  IServicesSection,
  ILocalizedString,
  ILocalizedMedia,
  IHeading,
  ITextItem,
  IFaqItem,
  ISeo,
  ServiceImageInput,
  ServiceImageResponse,
  ServiceImageTarget,
} from '@/store/servicesApi'

type Language = 'en' | 'ar'
type Editor = { mode: 'add' | 'edit'; service: IService } | { mode: 'section'; section: IServicesSection }
type PendingImage = { target: ServiceImageTarget; language: Language; image: File; index?: number }
type ServiceTab = 'basic' | 'banner' | 'coverage' | 'helps' | 'process' | 'faq' | 'enquiry' | 'seo'
type SectionTab = 'banner' | 'listing' | 'process' | 'areas' | 'menu' | 'enquiry' | 'seo'
type Tab = ServiceTab | SectionTab

const LANGUAGES: Language[] = ['en', 'ar']
const SERVICE_TABS: { key: ServiceTab; label: string }[] = [
  { key: 'basic', label: 'Basic details' },
  { key: 'banner', label: 'Banner' },
  { key: 'coverage', label: 'What we cover' },
  { key: 'helps', label: 'What helps' },
  { key: 'process', label: 'How it works' },
  { key: 'faq', label: 'FAQs' },
  { key: 'enquiry', label: 'Enquiry options' },
  { key: 'seo', label: 'SEO' },
]
const SECTION_TABS: { key: SectionTab; label: string }[] = [
  { key: 'banner', label: 'Banner & logo' },
  { key: 'listing', label: 'Listing & homepage' },
  { key: 'process', label: 'How we work' },
  { key: 'areas', label: 'Areas covered' },
  { key: 'menu', label: 'Navigation menu' },
  { key: 'enquiry', label: 'Enquiry form' },
  { key: 'seo', label: 'SEO' },
]

const emptyText = (): ILocalizedString => ({ en: '', ar: '' })
const emptyImage = (): ILocalizedMedia => ({ en: { url: '', publicId: '' }, ar: { url: '', publicId: '' } })
const emptyHeading = (): IHeading => ({ badge: emptyText(), title: emptyText(), highlightedTitle: emptyText() })
const emptySeo = (): ISeo => ({
  title: emptyText(),
  description: emptyText(),
  keywords: { en: [], ar: [] },
  openGraph: { title: emptyText(), description: emptyText(), type: 'website' },
})
// Empty creation form only: all existing content is loaded from the API.
const emptyService = (order: number): IService => ({
  slug: '',
  title: emptyText(),
  text: emptyText(),
  tags: emptyText(),
  cardImage: emptyImage(),
  homeImage: emptyImage(),
  showOnHome: false,
  homeOrder: order,
  order,
  banner: { ...emptyHeading(), description: emptyText() },
  coverage: { ...emptyHeading(), items: [], image: emptyImage(), imageAlt: emptyText() },
  whatHelps: { ...emptyHeading(), items: [] },
  howItWorks: { ...emptyHeading(), steps: [] },
  faq: { ...emptyHeading(), items: [] },
  enquiry: { badge: emptyText(), disciplines: [], needs: [] },
  seo: emptySeo(),
})
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T
const imageKey = (image: Pick<PendingImage, 'target' | 'language' | 'index'>) => `${image.target}:${image.index ?? ''}:${image.language}`
const frontendUrl = (process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '')
const previewUrl = (url: string) => (url.startsWith('/') ? `${frontendUrl}${url}` : url)
const errorMessage = (error: unknown) => {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = error.data
    if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') return data.message
  }
  if (error instanceof Error) return error.message
  return 'Request failed. Please try again.'
}
const withImage = (value: ILocalizedMedia, uploaded: ServiceImageResponse): ILocalizedMedia => ({
  ...value,
  [uploaded.language]: uploaded.image,
})

// Keep the editable draft in sync with successful uploads, even when a later upload fails.
function applyImage(editor: Editor, uploaded: ServiceImageResponse): Editor {
  if (editor.mode === 'section') {
    const section = editor.section
    if (uploaded.target === 'watermark') return { ...editor, section: { ...section, watermark: withImage(section.watermark, uploaded) } }
    if (uploaded.target === 'menuImage')
      return { ...editor, section: { ...section, menu: { ...section.menu, image: withImage(section.menu.image, uploaded) } } }
    if (uploaded.target === 'clientImage') {
      return {
        ...editor,
        section: {
          ...section,
          enquiryForm: {
            ...section.enquiryForm,
            clientImages: section.enquiryForm.clientImages.map((item, i) => (i === uploaded.index ? withImage(item, uploaded) : item)),
          },
        },
      }
    }
    return editor
  }
  const service = editor.service
  if (uploaded.target === 'cardImage' || uploaded.target === 'homeImage') {
    return { ...editor, service: { ...service, [uploaded.target]: withImage(service[uploaded.target], uploaded) } }
  }
  if (uploaded.target === 'coverageImage') {
    return { ...editor, service: { ...service, coverage: { ...service.coverage, image: withImage(service.coverage.image, uploaded) } } }
  }
  return editor
}

function toUpload(image: PendingImage, editor: Editor): ServiceImageInput {
  const { target, language, image: file, index } = image
  if (target === 'watermark' || target === 'menuImage') return { target, language, image: file }
  if (target === 'clientImage') {
    if (index === undefined) throw new Error('Client image index is missing')
    return { target, language, image: file, index }
  }
  if (editor.mode === 'section') throw new Error('Choose an individual service first')
  return { target, language, image: file, slug: editor.service.slug }
}

export default function ServicesPage() {
  const { data, isLoading, isFetching, isError, refetch } = useGetServicesQuery()
  const [createService] = useCreateServiceMutation()
  const [updateService] = useUpdateServiceMutation()
  const [deleteService] = useDeleteServiceMutation()
  const [updateSection] = useUpdateServicesSectionMutation()
  const [uploadImage] = useUpdateServiceImageMutation()

  const [search, setSearch] = useState('')
  const [editor, setEditor] = useState<Editor | null>(null)
  const [tab, setTab] = useState<Tab>('basic')
  const [pending, setPending] = useState<PendingImage[]>([])
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState<{ type: 'success' | 'danger'; text: string } | null>(null)

  const services = data?.services ?? []
  const filtered = services.filter((service) =>
    [service.title.en, service.title.ar, service.slug].some((value) => value.toLowerCase().includes(search.trim().toLowerCase())),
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
    const order = services.length ? Math.max(...services.map((service) => service.order)) + 1 : 0
    open({ mode: 'add', service: emptyService(order) }, 'basic')
  }
  const updateDraft = <K extends keyof IService>(key: K, value: IService[K]) =>
    setEditor((current) => (current && current.mode !== 'section' ? { ...current, service: { ...current.service, [key]: value } } : current))
  const updateShared = <K extends keyof IServicesSection>(key: K, value: IServicesSection[K]) =>
    setEditor((current) => (current?.mode === 'section' ? { ...current, section: { ...current.section, [key]: value } } : current))

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!editor || saving) return
    if (editor.mode !== 'section') {
      const { slug, title } = editor.service
      if (!title.en.trim() || !title.ar.trim()) {
        setTab('basic')
        setFormError('English and Arabic service titles are required.')
        return
      }
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 100 || ['section', 'image'].includes(slug)) {
        setTab('basic')
        setFormError('Enter a valid lowercase slug, for example property-management.')
        return
      }
    }
    setSaving(true)
    setFormError('')
    let savedContent = false
    try {
      let current: Editor
      if (editor.mode === 'section') {
        current = { mode: 'section', section: await updateSection(editor.section).unwrap() }
      } else if (editor.mode === 'add') {
        current = { mode: 'edit', service: await createService(editor.service).unwrap() }
      } else {
        const { slug, ...patch } = editor.service
        current = { mode: 'edit', service: await updateService({ slug, data: patch }).unwrap() }
      }
      savedContent = true
      setEditor(current)

      // Create/save first: the image API requires the stored slug and client-image slots.
      for (const queued of pending) {
        const uploaded = await uploadImage(toUpload(queued, current)).unwrap()
        current = applyImage(current, uploaded)
        setEditor(current)
        setPending((previous) => previous.filter((item) => imageKey(item) !== imageKey(queued)))
      }

      setEditor(null)
      setPending([])
      setNotice({ type: 'success', text: editor.mode === 'add' ? 'Service added successfully.' : 'Changes saved successfully.' })
    } catch (error) {
      setFormError(
        savedContent
          ? `Content saved, but an image upload failed. Retry Save to upload the remaining files. ${errorMessage(error)}`
          : errorMessage(error),
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (service: IService) => {
    if (!window.confirm(`Delete "${service.title.en}"? This cannot be undone.`)) return
    setDeleting(service.slug)
    setNotice(null)
    try {
      await deleteService(service.slug).unwrap()
      setNotice({ type: 'success', text: 'Service deleted successfully.' })
    } catch (error) {
      setNotice({ type: 'danger', text: errorMessage(error) })
    } finally {
      setDeleting(null)
    }
  }

  // Render helpers only; this file exports one React page component.
  const bilingual = (label: string, value: ILocalizedString, change: (next: ILocalizedString) => void, multiline = false): ReactNode => (
    <div className="row g-3 mb-3">
      {LANGUAGES.map((language) => (
        <div key={language} className="col-md-6">
          <label className="form-label w-100">
            {label} ({language === 'en' ? 'English' : 'Arabic'})
            {multiline ? (
              <textarea
                className="form-control mt-1"
                rows={3}
                maxLength={15000}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
                value={value[language]}
                onChange={(event) => change({ ...value, [language]: event.target.value })}
              />
            ) : (
              <input
                className="form-control mt-1"
                maxLength={15000}
                dir={language === 'ar' ? 'rtl' : 'ltr'}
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

  const list = <T,>(
    label: string,
    values: T[],
    change: (next: T[]) => void,
    initial: () => T,
    render: (item: T, replace: (value: T) => void) => ReactNode,
  ) => (
    <div className="mb-4">
      <div className="d-flex align-items-center justify-content-between mb-2">
        <h6 className="mb-0">
          {label} ({values.length})
        </h6>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          disabled={values.length >= 100}
          onClick={() => change([...values, initial()])}>
          + Add item
        </button>
      </div>
      {values.map((item, index) => (
        <div className="border rounded p-3 mb-2" key={index}>
          <div className="d-flex align-items-center justify-content-between mb-2">
            <span className="small fw-semibold">Item {index + 1}</span>
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => change(values.filter((_, i) => i !== index))}>
              Remove
            </button>
          </div>
          {render(item, (next) => change(values.map((value, i) => (i === index ? next : value))))}
        </div>
      ))}
      {!values.length && <p className="small text-muted mb-0">No items added.</p>}
    </div>
  )
  const textItems = (label: string, values: ITextItem[], change: (next: ITextItem[]) => void) =>
    list(
      label,
      values,
      change,
      () => ({ title: emptyText(), text: emptyText() }),
      (item, replace) => (
        <>
          {bilingual('Title', item.title, (title) => replace({ ...item, title }))}
          {bilingual('Description', item.text, (text) => replace({ ...item, text }), true)}
        </>
      ),
    )
  const options = (label: string, values: ILocalizedString[], change: (next: ILocalizedString[]) => void) =>
    list(label, values, change, emptyText, (item, replace) => bilingual('Value', item, replace))
  const faqs = (values: IFaqItem[], change: (next: IFaqItem[]) => void) =>
    list(
      'Questions',
      values,
      change,
      () => ({ question: emptyText(), answer: emptyText() }),
      (item, replace) => (
        <>
          {bilingual('Question', item.question, (question) => replace({ ...item, question }))}
          {bilingual('Answer', item.answer, (answer) => replace({ ...item, answer }), true)}
        </>
      ),
    )
  const images = (label: string, value: ILocalizedMedia, target: ServiceImageTarget, index?: number) => (
    <div className="mb-4">
      <h6>{label}</h6>
      <div className="row g-3">
        {LANGUAGES.map((language) => {
          const key = imageKey({ target, language, index })
          const selected = pending.find((item) => imageKey(item) === key)
          const src = value[language]?.url
          return (
            <div key={key} className="col-md-6">
              <div className="border rounded p-3 h-100">
                <div className="fw-semibold mb-2">{language === 'en' ? 'English' : 'Arabic'} image</div>
                {src ? (
                  <img
                    src={previewUrl(src)}
                    alt={label}
                    className="rounded border mb-2"
                    style={{ width: '100%', height: 130, objectFit: 'contain' }}
                  />
                ) : (
                  <div className="bg-light text-muted rounded d-flex align-items-center justify-content-center mb-2" style={{ height: 130 }}>
                    No image
                  </div>
                )}
                {src && <div className="small text-muted text-break mb-2">{src}</div>}
                <label className="form-label w-100">
                  Replace image
                  <input
                    type="file"
                    accept="image/*"
                    className="form-control mt-1"
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      event.target.value = ''
                      if (!file) return
                      if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
                        setFormError('Choose an image file no larger than 10 MB.')
                        return
                      }
                      setFormError('')
                      setPending((previous) => [...previous.filter((item) => imageKey(item) !== key), { target, language, index, image: file }])
                    }}
                  />
                </label>
                {selected && (
                  <div className="d-flex justify-content-between align-items-center gap-2">
                    <span className="small text-success text-break">Selected: {selected.image.name}</span>
                    <button
                      type="button"
                      className="btn btn-sm btn-light"
                      onClick={() => setPending((previous) => previous.filter((item) => imageKey(item) !== key))}>
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
  const seo = (value: ISeo, change: (next: ISeo) => void) => (
    <>
      {bilingual('Meta title', value.title, (title) => change({ ...value, title }))}
      {bilingual('Meta description', value.description, (description) => change({ ...value, description }), true)}
      <div className="row g-3 mb-3">
        {LANGUAGES.map((language) => (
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
    </>
  )

  const renderService = (service: IService) => {
    const { banner, coverage, whatHelps, howItWorks, faq, enquiry } = service
    switch (tab) {
      case 'basic':
        return (
          <>
            {bilingual('Service name', service.title, (title) => {
              updateDraft('title', title)
              if (
                editor?.mode === 'add' &&
                (!service.slug ||
                  service.slug ===
                    service.title.en
                      .toLowerCase()
                      .trim()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/^-|-$/g, ''))
              ) {
                updateDraft(
                  'slug',
                  title.en
                    .toLowerCase()
                    .trim()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-|-$/g, ''),
                )
              }
            })}
            <label className="form-label w-100 mb-3">
              URL slug
              <input
                className="form-control mt-1"
                value={service.slug}
                readOnly={editor?.mode === 'edit'}
                maxLength={100}
                onChange={(event) => updateDraft('slug', event.target.value)}
                placeholder="property-management"
              />
            </label>
            {bilingual('Card description', service.text, (text) => updateDraft('text', text), true)}
            {bilingual('Tags', service.tags, (tags) => updateDraft('tags', tags))}
            <div className="row g-3 mb-3">
              <div className="col-md-4">
                <label className="form-label w-100">
                  Display order
                  <input
                    type="number"
                    min={0}
                    step={1}
                    className="form-control mt-1"
                    value={service.order}
                    onChange={(event) => updateDraft('order', Math.max(0, Math.floor(Number(event.target.value) || 0)))}
                  />
                </label>
              </div>
              <div className="col-md-4">
                <label className="form-label w-100">
                  Homepage order
                  <input
                    type="number"
                    min={0}
                    step={1}
                    className="form-control mt-1"
                    value={service.homeOrder}
                    onChange={(event) => updateDraft('homeOrder', Math.max(0, Math.floor(Number(event.target.value) || 0)))}
                  />
                </label>
              </div>
              <div className="col-md-4 d-flex align-items-center">
                <label className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={service.showOnHome}
                    onChange={(event) => updateDraft('showOnHome', event.target.checked)}
                  />{' '}
                  Show on homepage
                </label>
              </div>
            </div>
            {images('Service card image', service.cardImage, 'cardImage')}
            {images('Homepage image', service.homeImage, 'homeImage')}
          </>
        )
      case 'banner':
        return (
          <>
            {heading(banner, (value) => updateDraft('banner', value))}
            {bilingual('Description', banner.description, (description) => updateDraft('banner', { ...banner, description }), true)}
          </>
        )
      case 'coverage':
        return (
          <>
            {heading(coverage, (value) => updateDraft('coverage', value))}
            {textItems('Coverage items', coverage.items, (items) => updateDraft('coverage', { ...coverage, items }))}
            {bilingual('Image alt text', coverage.imageAlt, (imageAlt) => updateDraft('coverage', { ...coverage, imageAlt }))}
            {images('Coverage image', coverage.image, 'coverageImage')}
          </>
        )
      case 'helps':
        return (
          <>
            {heading(whatHelps, (value) => updateDraft('whatHelps', value))}
            {textItems('Response items', whatHelps.items, (items) => updateDraft('whatHelps', { ...whatHelps, items }))}
          </>
        )
      case 'process':
        return (
          <>
            {heading(howItWorks, (value) => updateDraft('howItWorks', value))}
            {textItems('Process steps', howItWorks.steps, (steps) => updateDraft('howItWorks', { ...howItWorks, steps }))}
          </>
        )
      case 'faq':
        return (
          <>
            {heading(faq, (value) => updateDraft('faq', value))}
            {faqs(faq.items, (items) => updateDraft('faq', { ...faq, items }))}
          </>
        )
      case 'enquiry':
        return (
          <>
            {bilingual('Enquiry label', enquiry.badge, (badge) => updateDraft('enquiry', { ...enquiry, badge }))}
            {options('Disciplines', enquiry.disciplines, (disciplines) => updateDraft('enquiry', { ...enquiry, disciplines }))}
            {options('Needs', enquiry.needs, (needs) => updateDraft('enquiry', { ...enquiry, needs }))}
          </>
        )
      case 'seo':
        return seo(service.seo, (value) => updateDraft('seo', value))
      default:
        return null
    }
  }

  const renderSection = (section: IServicesSection) => {
    const { banner, listing, howWeWork, areas, menu, enquiryForm } = section
    switch (tab) {
      case 'banner':
        return (
          <>
            {heading(banner, (value) => updateShared('banner', value))}
            {bilingual('Description', banner.description, (description) => updateShared('banner', { ...banner, description }), true)}
            {images('Watermark logo', section.watermark, 'watermark')}
          </>
        )
      case 'listing':
        return (
          <>
            {heading(listing, (value) => updateShared('listing', value))}
            {bilingual('Description', listing.description, (description) => updateShared('listing', { ...listing, description }), true)}
            {bilingual('Explore button', listing.exploreLabel, (exploreLabel) => updateShared('listing', { ...listing, exploreLabel }))}
            {bilingual('View all button', listing.viewAllLabel, (viewAllLabel) => updateShared('listing', { ...listing, viewAllLabel }))}
          </>
        )
      case 'process':
        return (
          <>
            {heading(howWeWork, (value) => updateShared('howWeWork', value))}
            {textItems('Steps', howWeWork.steps, (steps) => updateShared('howWeWork', { ...howWeWork, steps }))}
          </>
        )
      case 'areas':
        return (
          <>
            {heading(areas, (value) => updateShared('areas', value))}
            {options('Locations', areas.locations, (locations) => updateShared('areas', { ...areas, locations }))}
          </>
        )
      case 'menu':
        return (
          <>
            {(['heading', 'viewAll', 'label', 'title', 'cta'] as const).map((key) => (
              <div key={key}>{bilingual(key, menu[key], (value) => updateShared('menu', { ...menu, [key]: value }))}</div>
            ))}
            {images('Featured menu image', menu.image, 'menuImage')}
          </>
        )
      case 'enquiry':
        return (
          <>
            {heading(enquiryForm, (value) => updateShared('enquiryForm', value))}
            {bilingual('Description', enquiryForm.description, (description) => updateShared('enquiryForm', { ...enquiryForm, description }), true)}
            {bilingual('Quote title', enquiryForm.quoteTitle, (quoteTitle) => updateShared('enquiryForm', { ...enquiryForm, quoteTitle }))}
            {bilingual('Quote subtitle', enquiryForm.quoteSubtitle, (quoteSubtitle) =>
              updateShared('enquiryForm', { ...enquiryForm, quoteSubtitle }),
            )}
            {(['projectTypes', 'projectStages', 'drawings', 'contactMethods'] as const).map((key) => (
              <div key={key}>{options(key, enquiryForm[key], (value) => updateShared('enquiryForm', { ...enquiryForm, [key]: value }))}</div>
            ))}
            {bilingual('Trusted title', enquiryForm.trustedTitle, (trustedTitle) => updateShared('enquiryForm', { ...enquiryForm, trustedTitle }))}
            {bilingual('Trusted text', enquiryForm.trustedText, (trustedText) => updateShared('enquiryForm', { ...enquiryForm, trustedText }))}
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="mb-0">Trusted client images</h6>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                disabled={enquiryForm.clientImages.length >= 20}
                onClick={() => updateShared('enquiryForm', { ...enquiryForm, clientImages: [...enquiryForm.clientImages, emptyImage()] })}>
                + Add image slot
              </button>
            </div>
            {enquiryForm.clientImages.map((item, index) => (
              <div key={index} className="border rounded p-3 mb-3">
                <div className="text-end">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => {
                      updateShared('enquiryForm', { ...enquiryForm, clientImages: enquiryForm.clientImages.filter((_, i) => i !== index) })
                      // Shift queued indices to match the new saved array.
                      setPending((previous) =>
                        previous
                          .filter((file) => file.target !== 'clientImage' || file.index !== index)
                          .map((file) =>
                            file.target === 'clientImage' && file.index !== undefined && file.index > index
                              ? { ...file, index: file.index - 1 }
                              : file,
                          ),
                      )
                    }}>
                    Remove slot
                  </button>
                </div>
                {images(`Client image ${index + 1}`, item, 'clientImage', index)}
              </div>
            ))}
            <h6 className="mt-4">Form labels and messages</h6>
            {Object.entries(enquiryForm.labels).map(([key, value]) => (
              <div key={key}>
                {bilingual(key, value, (next) => updateShared('enquiryForm', { ...enquiryForm, labels: { ...enquiryForm.labels, [key]: next } }))}
              </div>
            ))}
          </>
        )
      case 'seo':
        return seo(section.seo, (value) => updateShared('seo', value))
      default:
        return null
    }
  }

  const tabs = editor?.mode === 'section' ? SECTION_TABS : SERVICE_TABS

  return (
    <div className="p-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Services</h4>
          <div className="text-muted small">Manage service cards and website content ({services.length})</div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={!data || !!deleting}
            onClick={() => {
              if (data) open({ mode: 'section', section: clone(data.section) }, 'banner')
            }}>
            Edit page content
          </button>
          <button type="button" className="btn btn-primary" disabled={!data || !!deleting} onClick={openAdd}>
            + Add Service
          </button>
        </div>
      </div>

      {notice && (
        <div className={`alert alert-${notice.type} d-flex justify-content-between align-items-center`} role="alert">
          <span>{notice.text}</span>
          <button type="button" className="btn-close" aria-label="Dismiss" onClick={() => setNotice(null)} />
        </div>
      )}

      <div className="card">
        <div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
          <input
            className="form-control"
            style={{ maxWidth: 320 }}
            placeholder="Search by name or slug..."
            aria-label="Search services"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <button type="button" className="btn btn-sm btn-outline-secondary" disabled={isFetching} onClick={() => void refetch()}>
            {isFetching ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
        {isLoading ? (
          <div className="card-body text-muted">
            <span className="spinner-border spinner-border-sm me-2" />
            Loading services...
          </div>
        ) : isError && !data ? (
          <div className="card-body text-danger">{'Could not load services. Click Refresh to try again.'}</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Image</th>
                  <th>Service (English)</th>
                  <th>Service (Arabic)</th>
                  <th>Slug</th>
                  <th>Order</th>
                  <th>Homepage</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((service, index) => {
                  const src = service.cardImage.en.url || service.cardImage.ar.url
                  return (
                    <tr key={service.slug}>
                      <td>{index + 1}</td>
                      <td>
                        {src ? (
                          <img
                            src={previewUrl(src)}
                            alt={service.title.en}
                            width={64}
                            height={48}
                            className="rounded border"
                            style={{ objectFit: 'cover' }}
                          />
                        ) : (
                          <span className="text-muted small">No image</span>
                        )}
                      </td>
                      <td className="fw-semibold">{service.title.en}</td>
                      <td dir="rtl" lang="ar">
                        {service.title.ar}
                      </td>
                      <td>
                        <code>{service.slug}</code>
                      </td>
                      <td>{service.order}</td>
                      <td>
                        <span className={`badge ${service.showOnHome ? 'bg-success' : 'bg-secondary'}`}>
                          {service.showOnHome ? 'Visible' : 'Hidden'}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex justify-content-end gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-primary"
                            disabled={!!deleting}
                            onClick={() => open({ mode: 'edit', service: clone(service) }, 'basic')}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            disabled={!!deleting}
                            onClick={() => void handleDelete(service)}>
                            {deleting === service.slug ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {!filtered.length && (
                  <tr>
                    <td colSpan={8} className="text-center text-muted py-4">
                      {search ? 'No matching services.' : 'No services found. Add a service to get started.'}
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
            {editor?.mode === 'section' ? 'Edit Services Page Content' : editor?.mode === 'add' ? 'Add Service' : 'Edit Service'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editor && (
            <form id="services-editor" onSubmit={handleSave}>
              <fieldset disabled={saving}>
                <div className="nav nav-pills flex-wrap gap-1 border-bottom pb-3 mb-4">
                  {tabs.map((item) => (
                    <button type="button" key={item.key} className={`nav-link ${tab === item.key ? 'active' : ''}`} onClick={() => setTab(item.key)}>
                      {item.label}
                    </button>
                  ))}
                </div>
                {editor.mode === 'section' ? renderSection(editor.section) : renderService(editor.service)}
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
          {pending.length > 0 && <span className="text-muted small me-auto">{pending.length} image(s) waiting to upload on Save</span>}
          <button type="button" className="btn btn-light" disabled={saving} onClick={close}>
            Cancel
          </button>
          <button type="submit" form="services-editor" className="btn btn-primary" disabled={saving || !editor}>
            {saving ? 'Saving...' : editor?.mode === 'add' ? 'Add Service' : 'Save Changes'}
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}
