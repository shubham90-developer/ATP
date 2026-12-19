'use client'

import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Modal } from 'react-bootstrap'
import PageTItle from '@/components/PageTItle'
import {
  contactMethods,
  enquirySources,
  enquiryStatuses,
  useGetEnquiriesQuery,
  useLazyGetEnquiryQuery,
  useUpdateEnquiryMutation,
  useDeleteEnquiryMutation,
  useGetContactContentQuery,
  useUpdateContactContentMutation,
  type EnquirySource,
  type EnquiryStatus,
  type IContactContent,
  type IEnquiry,
  type ILocalizedString,
} from '@/store/enquiryApi'

type Editor = { mode: 'enquiry'; value: IEnquiry } | { mode: 'contact'; value: IContactContent }
type Notice = { type: 'success' | 'danger'; message: string }

const languages = ['en', 'ar'] as const
const fieldKeys = ['name', 'email', 'phone', 'message'] as const
const lineKeys = ['email', 'phone', 'whatsapp', 'office', 'hours'] as const
const bannerFields = [
  ['badge', 'Badge', 200, false],
  ['title', 'Heading', 500, false],
  ['highlightedTitle', 'Highlighted heading', 500, false],
  ['description', 'Description', 5000, true],
] as const
const formTextFields = [
  ['methodLabel', 'Preferred contact method heading', 200, false],
  ['submitLabel', 'Submit button', 200, false],
  ['sendingLabel', 'Submitting message', 200, false],
  ['successMessage', 'Success message', 500, true],
  ['errorMessage', 'Error message', 500, true],
] as const
const statusColors: Record<EnquiryStatus, string> = {
  new: 'primary',
  contacted: 'info',
  in_progress: 'warning',
  closed: 'success',
}
const sourceLabels: Record<EnquirySource, string> = {
  general: 'General / legacy',
  home: 'Home',
  project: 'Projects',
  location: 'Location',
  service: 'Services',
  contact: 'Contact Us',
  quote: 'Get A Quote',
}
const statusLabel = (status: string) => status.replace(/_/g, ' ').replace(/^./, (value) => value.toUpperCase())
const sourceLabel = (source: EnquirySource | undefined) => sourceLabels[source ?? 'general'] ?? 'General / legacy'
const phoneText = (item: IEnquiry) => item.phone || [item.countryCode, item.mobile].filter(Boolean).join(' ')
const contactLabel = (method: IEnquiry['preferredContact']) =>
  method === 'whatsapp' ? 'WhatsApp' : method === 'phone' ? 'Phone' : method === 'email' ? 'Email' : 'Not specified'

function formatDate(value?: string) {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('en-GB')
}

function errorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = error.data
    if (data && typeof data === 'object') {
      const msg = 'message' in data && typeof data.message === 'string' ? data.message : 'Request failed'
      if ('errors' in data) {
        const errors = data.errors
        if (Array.isArray(errors)) {
          const details = errors
            .map((issue: unknown) => {
              if (!issue || typeof issue !== 'object' || !('message' in issue) || typeof issue.message !== 'string') return ''
              const path = 'path' in issue && Array.isArray(issue.path) ? issue.path.join('.') : ''
              return path ? path + ': ' + issue.message : issue.message
            })
            .filter(Boolean)
          if (details.length) return msg + '. ' + details.join('; ')
        } else if (errors && typeof errors === 'object' && 'fieldErrors' in errors && errors.fieldErrors && typeof errors.fieldErrors === 'object') {
          const details = Object.entries(errors.fieldErrors).flatMap(([field, messages]) =>
            Array.isArray(messages)
              ? messages.filter((value): value is string => typeof value === 'string').map((value) => field + ': ' + value)
              : [],
          )
          if (details.length) return msg + '. ' + details.join('; ')
        }
      }
      return msg
    }
  }
  return error instanceof Error ? error.message : 'Request failed. Please try again.'
}

function BilingualField({
  label,
  value,
  onChange,
  max = 200,
  multiline = false,
}: {
  label: string
  value: ILocalizedString
  onChange: (next: ILocalizedString) => void
  max?: number
  multiline?: boolean
}) {
  return (
    <div className="mb-3">
      <div className="fw-semibold mb-2">{label}</div>
      <div className="row g-2">
        {languages.map((lang) => (
          <div className="col-md-6" key={lang}>
            <label className="d-block">
              <span className="form-label small">{lang === 'en' ? 'English' : 'Arabic'}</span>
              {multiline ? (
                <textarea
                  className="form-control"
                  rows={3}
                  required
                  maxLength={max}
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  lang={lang}
                  value={value[lang]}
                  onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
                />
              ) : (
                <input
                  className="form-control"
                  required
                  maxLength={max}
                  dir={lang === 'ar' ? 'rtl' : 'ltr'}
                  lang={lang}
                  value={value[lang]}
                  onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
                />
              )}
            </label>
          </div>
        ))}
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="card border shadow-none mb-3">
      <div className="card-header">
        <h6 className="mb-0">{title}</h6>
      </div>
      <div className="card-body">{children}</div>
    </div>
  )
}

function ContactEditor({ value, onChange }: { value: IContactContent; onChange: (value: IContactContent) => void }) {
  const { banner, form, directLines } = value
  return (
    <>
      <Section title="Contact page banner">
        {bannerFields.map(([key, label, max, multiline]) => (
          <BilingualField
            key={key}
            label={label}
            value={banner[key]}
            max={max}
            multiline={multiline}
            onChange={(next) => onChange({ ...value, banner: { ...banner, [key]: next } })}
          />
        ))}
      </Section>

      <Section title="Enquiry form labels and messages">
        <p className="text-muted small">The same Contact Us form is also used by the Get A Quote button.</p>
        {fieldKeys.map((key) => (
          <div className="border rounded p-3 mb-3" key={key}>
            <h6 className="text-capitalize">{key}</h6>
            <BilingualField
              label="Label"
              value={form.fields[key].label}
              onChange={(label) => onChange({ ...value, form: { ...form, fields: { ...form.fields, [key]: { ...form.fields[key], label } } } })}
            />
            <BilingualField
              label="Placeholder"
              value={form.fields[key].placeholder}
              max={500}
              onChange={(placeholder) =>
                onChange({ ...value, form: { ...form, fields: { ...form.fields, [key]: { ...form.fields[key], placeholder } } } })
              }
            />
          </div>
        ))}
        {formTextFields.map(([key, label, max, multiline]) => (
          <BilingualField
            key={key}
            label={label}
            value={form[key]}
            max={max}
            multiline={multiline}
            onChange={(next) => onChange({ ...value, form: { ...form, [key]: next } })}
          />
        ))}
        {contactMethods.map((method) => (
          <BilingualField
            key={method}
            label={contactLabel(method) + ' option label'}
            value={form.methods[method]}
            max={100}
            onChange={(next) => onChange({ ...value, form: { ...form, methods: { ...form.methods, [method]: next } } })}
          />
        ))}
      </Section>

      <Section title="Direct contact information">
        <BilingualField
          label="Section title"
          value={directLines.title}
          onChange={(title) => onChange({ ...value, directLines: { ...directLines, title } })}
        />
        {lineKeys.map((key) => (
          <BilingualField
            key={key}
            label={key === 'whatsapp' ? 'WhatsApp label' : statusLabel(key) + ' label'}
            value={directLines.labels[key]}
            max={100}
            onChange={(next) => onChange({ ...value, directLines: { ...directLines, labels: { ...directLines.labels, [key]: next } } })}
          />
        ))}
        <div className="row g-3 mb-3">
          <label className="col-md-6">
            <span className="form-label">Email address</span>
            <input
              type="email"
              className="form-control"
              required
              maxLength={254}
              value={directLines.email}
              onChange={(e) => onChange({ ...value, directLines: { ...directLines, email: e.target.value } })}
            />
          </label>
          <label className="col-md-6">
            <span className="form-label">Phone number (include country code)</span>
            <input
              type="tel"
              className="form-control"
              required
              maxLength={30}
              value={directLines.phone}
              onChange={(e) => onChange({ ...value, directLines: { ...directLines, phone: e.target.value } })}
            />
          </label>
          <label className="col-md-6">
            <span className="form-label">WhatsApp (include country code)</span>
            <input
              type="tel"
              className="form-control"
              required
              maxLength={30}
              value={directLines.whatsapp}
              onChange={(e) => onChange({ ...value, directLines: { ...directLines, whatsapp: e.target.value } })}
            />
          </label>
          <label className="col-md-6">
            <span className="form-label">Google Maps HTTPS link (optional)</span>
            <input
              type="url"
              className="form-control"
              maxLength={2000}
              value={directLines.googleMapsUrl}
              onChange={(e) => onChange({ ...value, directLines: { ...directLines, googleMapsUrl: e.target.value } })}
            />
          </label>
        </div>
        <BilingualField
          label="Office address"
          value={directLines.address}
          max={1000}
          multiline
          onChange={(address) => onChange({ ...value, directLines: { ...directLines, address } })}
        />
        <BilingualField
          label="Office hours"
          value={directLines.officeHours}
          max={500}
          onChange={(officeHours) => onChange({ ...value, directLines: { ...directLines, officeHours } })}
        />
      </Section>
    </>
  )
}

function EnquiryEditor({ value, onChange }: { value: IEnquiry; onChange: (value: IEnquiry) => void }) {
  return (
    <>
      <Section title="Customer details">
        <dl className="row mb-0 text-break">
          <dt className="col-sm-4">Name</dt>
          <dd className="col-sm-8">{value.name}</dd>
          <dt className="col-sm-4">Company</dt>
          <dd className="col-sm-8">{value.companyName || '—'}</dd>
          <dt className="col-sm-4">Email</dt>
          <dd className="col-sm-8">{value.email}</dd>
          <dt className="col-sm-4">Phone</dt>
          <dd className="col-sm-8">{phoneText(value) || '—'}</dd>
          <dt className="col-sm-4">Source</dt>
          <dd className="col-sm-8">{sourceLabel(value.source)}</dd>
          <dt className="col-sm-4">Service / interest</dt>
          <dd className="col-sm-8">{value.service || '—'}</dd>
          <dt className="col-sm-4">Preferred contact</dt>
          <dd className="col-sm-8">{contactLabel(value.preferredContact)}</dd>
          <dt className="col-sm-4">Language</dt>
          <dd className="col-sm-8">{value.language === 'ar' ? 'Arabic' : 'English'}</dd>
          <dt className="col-sm-4">Received</dt>
          <dd className="col-sm-8">{formatDate(value.createdAt)}</dd>
          <dt className="col-sm-4">Last updated</dt>
          <dd className="col-sm-8">{formatDate(value.updatedAt)}</dd>
          <dt className="col-sm-4">Requirements / message</dt>
          <dd className="col-sm-8" style={{ whiteSpace: 'pre-wrap' }}>
            {value.requirements || '—'}
          </dd>
        </dl>
      </Section>
      <Section title="Enquiry review">
        <label className="d-block mb-3">
          <span className="form-label">Status</span>
          <select
            className="form-select"
            value={value.status}
            onChange={(e) => {
              const status = enquiryStatuses.find((s) => s === e.target.value)
              if (status) onChange({ ...value, status })
            }}>
            {enquiryStatuses.map((status) => (
              <option key={status} value={status}>
                {statusLabel(status)}
              </option>
            ))}
          </select>
        </label>
        <label className="d-block">
          <span className="form-label">Internal admin notes</span>
          <textarea
            className="form-control"
            maxLength={5000}
            rows={5}
            value={value.adminNotes ?? ''}
            onChange={(e) => onChange({ ...value, adminNotes: e.target.value })}
          />
        </label>
      </Section>
    </>
  )
}

export default function EnquiriesPage() {
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)
  const [status, setStatus] = useState<EnquiryStatus | 'all'>('all')
  const [source, setSource] = useState<EnquirySource | 'all'>('all')
  const [search, setSearch] = useState('')
  const [editor, setEditor] = useState<Editor | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [opening, setOpening] = useState<string | null>(null)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState<Notice | null>(null)

  const list = useGetEnquiriesQuery(
    {
      page,
      limit,
      ...(status !== 'all' ? { status } : {}),
      ...(source !== 'all' ? { source } : {}),
    },
    { refetchOnMountOrArgChange: true },
  )
  const contact = useGetContactContentQuery(undefined, { refetchOnMountOrArgChange: true })
  const [getEnquiry] = useLazyGetEnquiryQuery()
  const [updateEnquiry] = useUpdateEnquiryMutation()
  const [deleteEnquiry] = useDeleteEnquiryMutation()
  const [updateContact] = useUpdateContactContentMutation()

  const busy = saving || deleting !== null || opening !== null
  const result = list.currentData
  const pagination = result?.pagination
  const rows = result?.data ?? []

  // Backend supports source/status filters but not a global text search.
  const query = search.trim().toLowerCase()
  const visible = rows.filter((item) =>
    [item.name, item.companyName, item.email, phoneText(item), item.service, item.requirements].some((field) =>
      String(field ?? '')
        .toLowerCase()
        .includes(query),
    ),
  )

  useEffect(() => {
    if (pagination && page > Math.max(1, pagination.pages)) setPage(Math.max(1, pagination.pages))
  }, [pagination, page])

  function open(value: Editor) {
    setNotice(null)
    setFormError('')
    setEditor(value)
  }

  function close() {
    if (saving) return
    setEditor(null)
    setFormError('')
  }

  async function review(item: IEnquiry) {
    if (busy) return
    setOpening(item._id)
    setNotice(null)
    try {
      // Fetch the latest record before editing status or notes.
      const value = await getEnquiry(item._id, false).unwrap()
      open({ mode: 'enquiry', value })
    } catch (error) {
      setNotice({ type: 'danger', message: errorMessage(error) })
    } finally {
      setOpening(null)
    }
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!editor || busy) return
    setSaving(true)
    setFormError('')
    try {
      if (editor.mode === 'contact') {
        await updateContact(editor.value).unwrap()
        setNotice({ type: 'success', message: 'Contact page content updated.' })
      } else {
        const { _id, status, adminNotes } = editor.value
        await updateEnquiry({ id: _id, data: { status, adminNotes: adminNotes ?? '' } }).unwrap()
        setNotice({ type: 'success', message: 'Enquiry updated.' })
      }
      setEditor(null)
    } catch (error) {
      setFormError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  async function remove(item: IEnquiry) {
    if (busy || !window.confirm('Permanently delete the enquiry from "' + item.name + '"?')) return
    setDeleting(item._id)
    setNotice(null)
    try {
      await deleteEnquiry(item._id).unwrap()
      setNotice({ type: 'success', message: 'Enquiry deleted.' })
    } catch (error) {
      setNotice({ type: 'danger', message: errorMessage(error) })
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="p-3">
      <PageTItle title="Enquiries" />
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h5 className="fw-bold mb-1">Enquiries</h5>
          <p className="text-muted mb-0">Manage website enquiries and contact page content.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!contact.data || contact.isFetching || contact.isError || busy}
          onClick={() => {
            if (contact.data) open({ mode: 'contact', value: contact.data })
          }}>
          Edit Contact Content
        </button>
      </div>
      {notice && (
        <div className={'alert alert-' + notice.type} role="alert">
          {notice.message}
        </div>
      )}
      {contact.isError && (
        <div className="alert alert-warning" role="alert">
          Unable to load contact page content. Enquiries can still be managed.
          <button type="button" className="btn btn-sm btn-light ms-2" disabled={contact.isFetching || busy} onClick={() => void contact.refetch()}>
            Retry
          </button>
        </div>
      )}
      {contact.isLoading && <p className="text-muted small">Loading contact page content...</p>}

      <div className="card">
        <div className="card-body">
          <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
            <input
              type="search"
              className="form-control"
              style={{ maxWidth: 300 }}
              aria-label="Search loaded enquiries"
              placeholder="Search this page..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              className="form-select w-auto"
              aria-label="Filter by status"
              value={status}
              disabled={busy}
              onChange={(e) => {
                setStatus(enquiryStatuses.find((s) => s === e.target.value) ?? 'all')
                setPage(1)
                setSearch('')
              }}>
              <option value="all">All statuses</option>
              {enquiryStatuses.map((value) => (
                <option key={value} value={value}>
                  {statusLabel(value)}
                </option>
              ))}
            </select>
            <select
              className="form-select w-auto"
              aria-label="Filter by enquiry source"
              value={source}
              disabled={busy}
              onChange={(e) => {
                setSource(enquirySources.find((s) => s === e.target.value) ?? 'all')
                setPage(1)
                setSearch('')
              }}>
              <option value="all">All sources</option>
              {enquirySources.map((value) => (
                <option key={value} value={value}>
                  {sourceLabels[value]}
                </option>
              ))}
            </select>
            <select
              className="form-select w-auto"
              aria-label="Results per page"
              value={limit}
              disabled={busy}
              onChange={(e) => {
                setLimit(Number(e.target.value))
                setPage(1)
                setSearch('')
              }}>
              {[10, 20, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size} per page
                </option>
              ))}
            </select>
            <button
              className="btn btn-outline-secondary ms-md-auto"
              type="button"
              disabled={list.isFetching || busy}
              onClick={() => void list.refetch()}>
              Refresh
            </button>
          </div>
          {list.isFetching && (
            <div className="d-flex align-items-center gap-2 text-muted mb-3" role="status">
              <span className="spinner-border spinner-border-sm" aria-hidden="true" /> Loading enquiries...
            </div>
          )}
          {list.isError && (
            <div className="alert alert-danger" role="alert">
              Unable to load enquiries. {result ? 'Showing last loaded results.' : ''}
              <button type="button" className="btn btn-sm btn-light ms-2" onClick={() => void list.refetch()}>
                Retry
              </button>
            </div>
          )}
          {result && (
            <>
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email / Phone</th>
                      <th>Service / Interest</th>
                      <th>Source</th>
                      <th>Status</th>
                      <th>Received</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <div className="fw-semibold">{item.name}</div>
                          {item.companyName && <small className="text-muted">{item.companyName}</small>}
                        </td>
                        <td>
                          <div className="text-break">{item.email}</div>
                          <small className="text-muted">{phoneText(item) || '—'}</small>
                        </td>
                        <td>{item.service || '—'}</td>
                        <td>
                          <span className="badge bg-light text-dark">{sourceLabel(item.source)}</span>
                        </td>
                        <td>
                          <span className={'badge bg-' + statusColors[item.status]}>{statusLabel(item.status)}</span>
                        </td>
                        <td>{formatDate(item.createdAt)}</td>
                        <td>
                          <div className="d-flex gap-2">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary"
                              disabled={busy || list.isFetching || list.isError}
                              onClick={() => void review(item)}>
                              {opening === item._id ? 'Opening...' : 'View / Edit'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              disabled={busy || list.isFetching || list.isError}
                              onClick={() => void remove(item)}>
                              {deleting === item._id ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {!visible.length && (
                      <tr>
                        <td className="text-center text-muted py-4" colSpan={7}>
                          {query ? 'No matching enquiries on this page.' : 'No enquiries found.'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
                <span className="text-muted small">
                  {result.pagination.total} total enquiries · Page {result.pagination.page} of {Math.max(1, result.pagination.pages)}
                  {query && ' · ' + visible.length + ' matches on this page'}
                </span>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    disabled={busy || list.isFetching || page <= 1}
                    onClick={() => {
                      setPage((previous) => previous - 1)
                      setSearch('')
                    }}>
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    disabled={busy || list.isFetching || page >= result.pagination.pages}
                    onClick={() => {
                      setPage((previous) => previous + 1)
                      setSearch('')
                    }}>
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <Modal show={editor !== null} onHide={close} size="xl" scrollable centered backdrop={saving ? 'static' : true} keyboard={!saving}>
        <Modal.Header closeButton={!saving}>
          <Modal.Title>{editor?.mode === 'contact' ? 'Edit Contact Content' : 'Review Enquiry'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {editor && (
            <form id="enquiry-editor-form" onSubmit={save}>
              <fieldset disabled={saving}>
                {formError && (
                  <div className="alert alert-danger" role="alert">
                    {formError}
                  </div>
                )}
                {editor.mode === 'contact' ? (
                  <ContactEditor value={editor.value} onChange={(value) => setEditor({ mode: 'contact', value })} />
                ) : (
                  <EnquiryEditor value={editor.value} onChange={(value) => setEditor({ mode: 'enquiry', value })} />
                )}
              </fieldset>
            </form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-outline-secondary" disabled={saving} onClick={close}>
            Cancel
          </button>
          <button type="submit" form="enquiry-editor-form" className="btn btn-primary" disabled={saving || !editor}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}
