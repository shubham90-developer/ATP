'use client'

import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Modal } from 'react-bootstrap'
import {
  applicationStatuses,
  roleStatuses,
  useGetAdminCareersQuery,
  useUpdateCareersSectionMutation,
  useCreateCareerRoleMutation,
  useUpdateCareerRoleMutation,
  useDeleteCareerRoleMutation,
  useGetCareerApplicationsQuery,
  useUpdateCareerApplicationMutation,
  useDeleteCareerApplicationMutation,
  type ApplicationStatus,
  type CreateCareerRoleInput,
  type ICareerApplication,
  type ICareerRole,
  type ICareersSection,
  type ILocalizedString,
  type IHeading,
} from '@/store/careersApi'

type Editor =
  | { mode: 'section'; value: ICareersSection }
  | { mode: 'role'; id: string | null; value: CreateCareerRoleInput }
  | { mode: 'application'; value: ICareerApplication }

const languages = ['en', 'ar'] as const
const empty = (): ILocalizedString => ({ en: '', ar: '' })
const emptyItem = () => ({ title: empty(), description: empty() })
const statusColors: Record<ICareerRole['status'] | ApplicationStatus, string> = {
  draft: 'secondary',
  open: 'success',
  closed: 'dark',
  new: 'primary',
  reviewing: 'warning',
  shortlisted: 'info',
  rejected: 'danger',
  hired: 'success',
}
const roleFields = [
  ['title', 'Job title', 250, false],
  ['department', 'Department', 200, false],
  ['description', 'Card description', 5000, true],
  ['location', 'Location', 200, false],
  ['type', 'Employment type', 150, false],
  ['summary', 'Job summary', 5000, true],
] as const
const detailFields = [
  ['responsibilitiesTitle', 'Responsibilities heading', 200, false],
  ['requirementsTitle', 'Requirements heading', 200, false],
  ['applyTitle', 'Application heading', 200, false],
  ['applyDescription', 'Application description', 5000, true],
  ['submitLabel', 'Submit button label', 200, false],
] as const
const formFields = ['name', 'email', 'phone', 'linkedin', 'note'] as const

function newRole(order: number): CreateCareerRoleInput {
  return {
    slug: '',
    department: empty(),
    title: empty(),
    description: empty(),
    location: empty(),
    type: empty(),
    summary: empty(),
    responsibilities: [],
    requirements: [],
    status: 'draft',
    order,
  }
}

function editRole(role: ICareerRole): CreateCareerRoleInput {
  const { id, ...value } = role
  void id
  return value
}

function errorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = error.data
    if (data && typeof data === 'object') {
      const message = 'message' in data && typeof data.message === 'string' ? data.message : 'Request failed'
      const issues =
        'errors' in data && Array.isArray(data.errors)
          ? data.errors
              .map((issue: unknown) => {
                if (!issue || typeof issue !== 'object' || !('message' in issue) || typeof issue.message !== 'string') return ''
                const path = 'path' in issue && Array.isArray(issue.path) ? issue.path.join('.') : ''
                return path ? path + ': ' + issue.message : issue.message
              })
              .filter(Boolean)
          : []
      return issues.length ? message + '. ' + issues.join('; ') : message
    }
  }
  return error instanceof Error ? error.message : 'Request failed. Please try again.'
}

function LocalizedField({
  label,
  value,
  onChange,
  max = 200,
  multiline = false,
}: {
  label: string
  value: ILocalizedString
  onChange: (value: ILocalizedString) => void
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

function HeadingFields({ value, onChange }: { value: IHeading; onChange: (value: IHeading) => void }) {
  return (
    <>
      <LocalizedField label="Badge" value={value.badge} onChange={(badge) => onChange({ ...value, badge })} />
      <LocalizedField label="Heading" value={value.title} max={500} onChange={(title) => onChange({ ...value, title })} />
      <LocalizedField
        label="Highlighted heading"
        value={value.highlightedTitle}
        max={500}
        onChange={(highlightedTitle) => onChange({ ...value, highlightedTitle })}
      />
    </>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="card border shadow-none mb-3">
      <div className="card-header">
        <h6 className="mb-0">{title}</h6>
      </div>
      <div className="card-body">{children}</div>
    </div>
  )
}

// The backend stores ordered arrays, so moving an item changes its website order.
function ListEditor<T>({
  title,
  items,
  onChange,
  makeItem,
  renderItem,
  max,
}: {
  title: string
  items: T[]
  onChange: (items: T[]) => void
  makeItem: () => T
  renderItem: (item: T, change: (item: T) => void) => ReactNode
  max: number
}) {
  function move(index: number, delta: number) {
    const next = [...items]
    const target = index + delta
    if (target < 0 || target >= next.length) return
    const item = next[index]
    next[index] = next[target]
    next[target] = item
    onChange(next)
  }
  return (
    <div className="mt-3">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <h6 className="mb-0">
          {title} ({items.length})
        </h6>
        <button
          type="button"
          className="btn btn-sm btn-outline-primary"
          disabled={items.length >= max}
          onClick={() => onChange([...items, makeItem()])}>
          Add item
        </button>
      </div>
      {items.length === 0 && <p className="text-muted small">No items added.</p>}
      {items.map((item, index) => (
        <div className="border rounded p-3 mb-3" key={index}>
          <div className="d-flex justify-content-between flex-wrap gap-2 mb-3">
            <span className="fw-semibold">Item {index + 1}</span>
            <div className="d-flex gap-2">
              <button type="button" className="btn btn-sm btn-outline-secondary" disabled={index === 0} onClick={() => move(index, -1)}>
                Up
              </button>
              <button type="button" className="btn btn-sm btn-outline-secondary" disabled={index === items.length - 1} onClick={() => move(index, 1)}>
                Down
              </button>
              <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onChange(items.filter((_, i) => i !== index))}>
                Remove
              </button>
            </div>
          </div>
          {renderItem(item, (value) => onChange(items.map((old, i) => (i === index ? value : old))))}
        </div>
      ))}
    </div>
  )
}

function SectionForm({ value, onChange }: { value: ICareersSection; onChange: (value: ICareersSection) => void }) {
  return (
    <>
      <Group title="Careers banner">
        <HeadingFields value={value.banner} onChange={(heading) => onChange({ ...value, banner: { ...value.banner, ...heading } })} />
        <LocalizedField
          label="Description"
          value={value.banner.description}
          max={5000}
          multiline
          onChange={(description) => onChange({ ...value, banner: { ...value.banner, description } })}
        />
        <ListEditor
          title="Counters"
          items={value.banner.counters}
          max={30}
          makeItem={() => ({ value: empty(), label: empty() })}
          onChange={(counters) => onChange({ ...value, banner: { ...value.banner, counters } })}
          renderItem={(item, change) => (
            <>
              <LocalizedField label="Counter value" value={item.value} max={100} onChange={(next) => change({ ...item, value: next })} />
              <LocalizedField label="Counter label" value={item.label} onChange={(label) => change({ ...item, label })} />
            </>
          )}
        />
      </Group>
      <Group title="Hiring steps">
        <HeadingFields value={value.hiring} onChange={(heading) => onChange({ ...value, hiring: { ...value.hiring, ...heading } })} />
        <ListEditor
          title="Steps"
          items={value.hiring.steps}
          max={30}
          makeItem={emptyItem}
          onChange={(steps) => onChange({ ...value, hiring: { ...value.hiring, steps } })}
          renderItem={(item, change) => (
            <>
              <LocalizedField label="Step title" value={item.title} max={250} onChange={(title) => change({ ...item, title })} />
              <LocalizedField
                label="Step description"
                value={item.description}
                max={5000}
                multiline
                onChange={(description) => change({ ...item, description })}
              />
            </>
          )}
        />
      </Group>
      <Group title="Open roles section">
        <LocalizedField
          label="Badge"
          value={value.listing.badge}
          onChange={(badge) => onChange({ ...value, listing: { ...value.listing, badge } })}
        />
        <LocalizedField
          label="Heading"
          value={value.listing.title}
          onChange={(title) => onChange({ ...value, listing: { ...value.listing, title } })}
        />
      </Group>
      <Group title="Job details and application form">
        {detailFields.map(([key, label, max, multiline]) => (
          <LocalizedField
            key={key}
            label={label}
            value={value.details[key]}
            max={max}
            multiline={multiline}
            onChange={(next) => onChange({ ...value, details: { ...value.details, [key]: next } })}
          />
        ))}
        {formFields.map((key) => (
          <div className="border rounded p-3 mb-3" key={key}>
            <h6 className="text-capitalize">{key}</h6>
            <LocalizedField
              label="Field label"
              value={value.details.fields[key].label}
              onChange={(label) =>
                onChange({
                  ...value,
                  details: { ...value.details, fields: { ...value.details.fields, [key]: { ...value.details.fields[key], label } } },
                })
              }
            />
            <LocalizedField
              label="Field placeholder"
              value={value.details.fields[key].placeholder}
              max={300}
              onChange={(placeholder) =>
                onChange({
                  ...value,
                  details: { ...value.details, fields: { ...value.details.fields, [key]: { ...value.details.fields[key], placeholder } } },
                })
              }
            />
          </div>
        ))}
      </Group>
    </>
  )
}

function RoleForm({ value, onChange }: { value: CreateCareerRoleInput; onChange: (value: CreateCareerRoleInput) => void }) {
  return (
    <>
      <Group title="Job information">
        <div className="row g-3 mb-3">
          <div className="col-md-8">
            <label className="d-block">
              <span className="form-label">Slug</span>
              <input
                className="form-control"
                required
                maxLength={180}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                placeholder="property-consultant"
                value={value.slug}
                onChange={(e) => onChange({ ...value, slug: e.target.value.toLowerCase() })}
              />
            </label>
            <small className="text-muted">Use lowercase letters, numbers and hyphens. Changing a slug changes the website URL.</small>
          </div>
          <div className="col-md-4 d-flex align-items-start">
            <button
              type="button"
              className="btn btn-outline-secondary mt-4"
              onClick={() =>
                onChange({
                  ...value,
                  slug: value.title.en
                    .toLowerCase()
                    .trim()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-+|-+$/g, '')
                    .slice(0, 180)
                    .replace(/-+$/, ''),
                })
              }>
              Generate from title
            </button>
          </div>
        </div>
        {roleFields.map(([key, label, max, multiline]) => (
          <LocalizedField
            key={key}
            label={label}
            max={max}
            multiline={multiline}
            value={value[key]}
            onChange={(next) => onChange({ ...value, [key]: next })}
          />
        ))}
        <div className="row g-3">
          <label className="col-md-6">
            <span className="form-label">Status</span>
            <select
              className="form-select"
              value={value.status}
              onChange={(e) => {
                const status = roleStatuses.find((s) => s === e.target.value)
                if (status) onChange({ ...value, status })
              }}>
              {roleStatuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="col-md-6">
            <span className="form-label">Display order</span>
            <input
              type="number"
              className="form-control"
              required
              min={0}
              max={100000}
              step={1}
              value={Number.isNaN(value.order) ? '' : value.order}
              onChange={(e) => onChange({ ...value, order: e.target.valueAsNumber })}
            />
          </label>
        </div>
      </Group>
      <Group title="Responsibilities and requirements">
        <ListEditor
          title="Responsibilities"
          items={value.responsibilities}
          max={100}
          makeItem={emptyItem}
          onChange={(responsibilities) => onChange({ ...value, responsibilities })}
          renderItem={(item, change) => (
            <>
              <LocalizedField label="Title" value={item.title} max={250} onChange={(title) => change({ ...item, title })} />
              <LocalizedField
                label="Description"
                value={item.description}
                max={5000}
                multiline
                onChange={(description) => change({ ...item, description })}
              />
            </>
          )}
        />
        <ListEditor
          title="Requirements"
          items={value.requirements}
          max={100}
          makeItem={empty}
          onChange={(requirements) => onChange({ ...value, requirements })}
          renderItem={(item, change) => <LocalizedField label="Requirement" value={item} max={5000} multiline onChange={change} />}
        />
      </Group>
    </>
  )
}

function ApplicationForm({ value, onChange }: { value: ICareerApplication; onChange: (value: ICareerApplication) => void }) {
  const safeLinkedin = (() => {
    try {
      const url = new URL(value.linkedin)
      return url.protocol === 'https:' && (url.hostname === 'linkedin.com' || url.hostname.endsWith('.linkedin.com')) ? url.href : null
    } catch {
      return null
    }
  })()
  return (
    <>
      <Group title="Candidate details">
        <dl className="row mb-0 text-break">
          <dt className="col-sm-4">Name</dt>
          <dd className="col-sm-8">{value.name}</dd>
          <dt className="col-sm-4">Job role</dt>
          <dd className="col-sm-8">
            {value.roleTitle.en} <div dir="rtl">{value.roleTitle.ar}</div>
          </dd>
          <dt className="col-sm-4">Email</dt>
          <dd className="col-sm-8">{value.email}</dd>
          <dt className="col-sm-4">Phone</dt>
          <dd className="col-sm-8">{value.phone}</dd>
          <dt className="col-sm-4">LinkedIn</dt>
          <dd className="col-sm-8">
            {safeLinkedin ? (
              <a href={safeLinkedin} target="_blank" rel="noopener noreferrer">
                {value.linkedin}
              </a>
            ) : (
              value.linkedin || '—'
            )}
          </dd>
          <dt className="col-sm-4">Language</dt>
          <dd className="col-sm-8">{value.language === 'ar' ? 'Arabic' : 'English'}</dd>
          <dt className="col-sm-4">Applied on</dt>
          <dd className="col-sm-8">{value.createdAt ? new Date(value.createdAt).toLocaleString('en-GB') : '—'}</dd>
          <dt className="col-sm-4">Cover note</dt>
          <dd className="col-sm-8" style={{ whiteSpace: 'pre-wrap' }}>
            {value.note || '—'}
          </dd>
        </dl>
      </Group>
      <Group title="Application review">
        <label className="d-block mb-3">
          <span className="form-label">Application status</span>
          <select
            className="form-select"
            value={value.status}
            onChange={(e) => {
              const status = applicationStatuses.find((s) => s === e.target.value)
              if (status) onChange({ ...value, status })
            }}>
            {applicationStatuses.map((s) => (
              <option value={s} key={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <label className="d-block">
          <span className="form-label">Internal admin notes</span>
          <textarea
            className="form-control"
            rows={5}
            maxLength={5000}
            value={value.adminNotes ?? ''}
            onChange={(e) => onChange({ ...value, adminNotes: e.target.value })}
          />
        </label>
      </Group>
    </>
  )
}

export default function CareersPage() {
  const careers = useGetAdminCareersQuery()
  const [tab, setTab] = useState<'roles' | 'applications'>('roles')
  const [search, setSearch] = useState('')
  const [roleStatus, setRoleStatus] = useState<'all' | ICareerRole['status']>('all')
  const [applicationStatus, setApplicationStatus] = useState<'all' | ApplicationStatus>('all')
  const [roleId, setRoleId] = useState('')
  const [page, setPage] = useState(1)
  const applications = useGetCareerApplicationsQuery(
    {
      page,
      limit: 20,
      ...(applicationStatus !== 'all' ? { status: applicationStatus } : {}),
      ...(roleId ? { roleId } : {}),
    },
    { skip: tab !== 'applications', refetchOnMountOrArgChange: true },
  )

  const [updateSection] = useUpdateCareersSectionMutation()
  const [createRole] = useCreateCareerRoleMutation()
  const [updateRole] = useUpdateCareerRoleMutation()
  const [deleteRole] = useDeleteCareerRoleMutation()
  const [updateApplication] = useUpdateCareerApplicationMutation()
  const [deleteApplication] = useDeleteCareerApplicationMutation()

  const [editor, setEditor] = useState<Editor | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState<{ type: 'success' | 'danger'; message: string } | null>(null)
  const busy = saving || deleting
  const roles = careers.data?.roles ?? []
  const visibleRoles = roles.filter(
    (role) =>
      (roleStatus === 'all' || role.status === roleStatus) &&
      [role.title.en, role.title.ar, role.department.en, role.department.ar, role.location.en, role.location.ar, role.slug].some((text) =>
        text.toLowerCase().includes(search.trim().toLowerCase()),
      ),
  )
  const applicationData = applications.currentData
  const pagination = applicationData?.pagination

  // Deleting the last application on a page, or changing its status, may reduce page count.
  useEffect(() => {
    if (pagination && page > Math.max(1, pagination.pages)) setPage(Math.max(1, pagination.pages))
  }, [pagination, page])

  function open(value: Editor) {
    setFormError('')
    setNotice(null)
    setEditor(value)
  }

  function close() {
    if (busy) return
    setEditor(null)
    setFormError('')
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!editor || busy) return
    setSaving(true)
    setFormError('')
    try {
      if (editor.mode === 'section') await updateSection(editor.value).unwrap()
      else if (editor.mode === 'role') {
        if (editor.id) await updateRole({ id: editor.id, data: editor.value }).unwrap()
        else await createRole(editor.value).unwrap()
      } else {
        const { _id, status, adminNotes } = editor.value
        await updateApplication({ id: _id, data: { status, adminNotes } }).unwrap()
      }
      setNotice({
        type: 'success',
        message: editor.mode === 'section' ? 'Careers section saved.' : editor.mode === 'role' ? 'Job saved.' : 'Application updated.',
      })
      setEditor(null)
    } catch (error) {
      setFormError(errorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  async function remove(kind: 'role' | 'application', id: string, label: string) {
    const message =
      kind === 'role'
        ? 'Delete job "' + label + '"? Existing applications will be retained.'
        : 'Permanently delete the application from "' + label + '"?'
    if (busy || !window.confirm(message)) return
    setDeleting(true)
    setNotice(null)
    try {
      if (kind === 'role') {
        await deleteRole(id).unwrap()
        if (roleId === id) {
          setRoleId('')
          setPage(1)
        }
      } else await deleteApplication(id).unwrap()
      setNotice({ type: 'success', message: kind === 'role' ? 'Job deleted.' : 'Application deleted.' })
    } catch (error) {
      setNotice({ type: 'danger', message: errorMessage(error) })
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="p-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h5 className="fw-bold mb-0">Careers</h5>
        <div className="d-flex gap-2">
          <button
            type="button"
            className="btn btn-outline-primary"
            disabled={!careers.data || busy || careers.isFetching || careers.isError}
            onClick={() => {
              if (careers.data) open({ mode: 'section', value: careers.data.section })
            }}>
            Edit Section
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!careers.data || busy || careers.isFetching || careers.isError}
            onClick={() => open({ mode: 'role', id: null, value: newRole(Math.min(100000, Math.max(-1, ...roles.map((r) => r.order)) + 1)) })}>
            Add Job
          </button>
        </div>
      </div>
      {notice && (
        <div className={'alert alert-' + notice.type} role="alert">
          {notice.message}
        </div>
      )}
      <div className="d-flex gap-2 border-bottom mb-3">
        <button type="button" className={'btn ' + (tab === 'roles' ? 'btn-primary' : 'btn-light')} onClick={() => setTab('roles')} disabled={busy}>
          Job openings
        </button>
        <button
          type="button"
          className={'btn ' + (tab === 'applications' ? 'btn-primary' : 'btn-light')}
          onClick={() => setTab('applications')}
          disabled={busy}>
          Applications
        </button>
      </div>
      {careers.isError && (
        <div className="alert alert-danger">
          Unable to load careers content.{' '}
          <button type="button" className="btn btn-sm btn-light" onClick={() => void careers.refetch()}>
            Retry
          </button>
        </div>
      )}

      {tab === 'roles' ? (
        careers.isLoading ? (
          <p className="text-muted">Loading jobs...</p>
        ) : (
          careers.data && (
            <div className="card">
              <div className="card-body">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                  <input
                    className="form-control"
                    type="search"
                    placeholder="Search jobs..."
                    aria-label="Search jobs"
                    style={{ maxWidth: 340 }}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <select
                    className="form-select w-auto"
                    aria-label="Filter job status"
                    value={roleStatus}
                    onChange={(e) => setRoleStatus(roleStatuses.find((s) => s === e.target.value) ?? 'all')}>
                    <option value="all">All statuses</option>
                    {roleStatuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                {careers.isFetching && <p className="text-muted small">Refreshing...</p>}
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Job title</th>
                        <th>Department</th>
                        <th>Location</th>
                        <th>Type</th>
                        <th>Status</th>
                        <th>Order</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleRoles.map((role) => (
                        <tr key={role.id}>
                          <td>
                            <div className="fw-semibold">{role.title.en}</div>
                            <small className="text-muted" dir="rtl">
                              {role.title.ar}
                            </small>
                          </td>
                          <td>{role.department.en}</td>
                          <td>{role.location.en}</td>
                          <td>{role.type.en}</td>
                          <td>
                            <span className={'badge bg-' + statusColors[role.status]}>{role.status}</span>
                          </td>
                          <td>{role.order}</td>
                          <td>
                            <div className="d-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary"
                                disabled={busy || careers.isFetching || careers.isError}
                                onClick={() => open({ mode: 'role', id: role.id, value: editRole(role) })}>
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                disabled={busy}
                                onClick={() => {
                                  setRoleId(role.id)
                                  setApplicationStatus('all')
                                  setPage(1)
                                  setTab('applications')
                                }}>
                                Applicants
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                disabled={busy || careers.isFetching || careers.isError}
                                onClick={() => void remove('role', role.id, role.title.en)}>
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {!visibleRoles.length && (
                        <tr>
                          <td colSpan={7} className="text-center text-muted py-4">
                            No jobs found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )
        )
      ) : (
        <div className="card">
          <div className="card-body">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <select
                className="form-select w-auto"
                aria-label="Application status"
                value={applicationStatus}
                onChange={(e) => {
                  setApplicationStatus(applicationStatuses.find((s) => s === e.target.value) ?? 'all')
                  setPage(1)
                }}>
                <option value="all">All statuses</option>
                {applicationStatuses.map((status) => (
                  <option value={status} key={status}>
                    {status}
                  </option>
                ))}
              </select>
              <select
                className="form-select w-auto"
                aria-label="Filter applications by job"
                value={roleId}
                onChange={(e) => {
                  setRoleId(e.target.value)
                  setPage(1)
                }}>
                <option value="">All jobs</option>
                {roleId && !roles.some((r) => r.id === roleId) && <option value={roleId}>Selected job</option>}
                {roles.map((role) => (
                  <option value={role.id} key={role.id}>
                    {role.title.en}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={applications.isFetching || busy}
                onClick={() => void applications.refetch()}>
                Refresh
              </button>
            </div>
            {applications.isError && (
              <div className="alert alert-danger">
                Unable to load applications.
                <button className="btn btn-sm btn-light ms-2" type="button" onClick={() => void applications.refetch()}>
                  Retry
                </button>
              </div>
            )}
            {applications.isFetching && <p className="text-muted small">Loading applications...</p>}
            {applicationData && (
              <>
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Candidate</th>
                        <th>Job</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Status</th>
                        <th>Applied on</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applicationData.data.map((app) => (
                        <tr key={app._id}>
                          <td className="fw-semibold">{app.name}</td>
                          <td>{app.roleTitle.en}</td>
                          <td>{app.email}</td>
                          <td>{app.phone}</td>
                          <td>
                            <span className={'badge bg-' + statusColors[app.status]}>{app.status}</span>
                          </td>
                          <td>{app.createdAt ? new Date(app.createdAt).toLocaleDateString('en-GB') : '—'}</td>
                          <td>
                            <div className="d-flex gap-2">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary"
                                disabled={busy || applications.isFetching || applications.isError}
                                onClick={() => open({ mode: 'application', value: app })}>
                                View/Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger"
                                disabled={busy || applications.isFetching || applications.isError}
                                onClick={() => void remove('application', app._id, app.name)}>
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {!applicationData.data.length && (
                        <tr>
                          <td colSpan={7} className="text-center text-muted py-4">
                            No applications found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mt-3">
                  <span className="text-muted">
                    {applicationData.pagination.total} applications · Page {page} of {Math.max(1, applicationData.pagination.pages)}
                  </span>
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      type="button"
                      disabled={busy || applications.isFetching || page <= 1}
                      onClick={() => setPage((old) => old - 1)}>
                      Previous
                    </button>
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      type="button"
                      disabled={busy || applications.isFetching || page >= applicationData.pagination.pages}
                      onClick={() => setPage((old) => old + 1)}>
                      Next
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <Modal show={editor !== null} onHide={close} size="xl" scrollable centered backdrop="static" keyboard={!busy}>
        {editor && (
          <form onSubmit={save} className="d-flex flex-column overflow-hidden" style={{ minHeight: 0 }}>
            <Modal.Header closeButton={!busy}>
              <Modal.Title>
                {editor.mode === 'section'
                  ? 'Edit careers section'
                  : editor.mode === 'role'
                    ? editor.id
                      ? 'Edit job'
                      : 'Add job'
                    : 'Review application'}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body style={{ overflowY: 'auto', minHeight: 0 }}>
              {formError && (
                <div className="alert alert-danger" role="alert">
                  {formError}
                </div>
              )}
              <fieldset disabled={busy}>
                {editor.mode === 'section' && <SectionForm value={editor.value} onChange={(value) => setEditor({ mode: 'section', value })} />}
                {editor.mode === 'role' && <RoleForm value={editor.value} onChange={(value) => setEditor({ mode: 'role', id: editor.id, value })} />}
                {editor.mode === 'application' && (
                  <ApplicationForm value={editor.value} onChange={(value) => setEditor({ mode: 'application', value })} />
                )}
              </fieldset>
            </Modal.Body>
            <Modal.Footer>
              <button type="button" className="btn btn-outline-secondary" disabled={busy} onClick={close}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </Modal.Footer>
          </form>
        )}
      </Modal>
    </div>
  )
}
