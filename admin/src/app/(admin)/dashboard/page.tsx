'use client'

import Link from 'next/link'
import { Card, CardBody, CardHeader, CardTitle, Col, Row } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useGetEnquiriesQuery } from '@/store/enquiryApi'
import { useGetServicesQuery } from '@/store/servicesApi'

const RECENT_LIMIT = 10
const COLUMN_COUNT = 8
const queryOptions = { refetchOnMountOrArgChange: true }

const formatLabel = (value?: string) => (value ? value.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : '-')

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

const statusClass = (status?: string) => {
  switch (status) {
    case 'new':
      return 'bg-warning-subtle text-warning'
    case 'contacted':
      return 'bg-info-subtle text-info'
    case 'in_progress':
      return 'bg-primary-subtle text-primary'
    case 'closed':
      return 'bg-success-subtle text-success'
    default:
      return 'bg-light text-muted'
  }
}

const formatLanguage = (language?: string) => (language === 'ar' ? 'Arabic' : language === 'en' ? 'English' : '-')

// Zero is displayed only when the API actually returned a zero count.
const formatCount = (value: number | undefined, loading: boolean): string =>
  typeof value === 'number' && Number.isFinite(value) ? value.toLocaleString('en-US') : loading ? '...' : '—'

const responseError = (error: unknown): string | undefined => {
  if (!error || typeof error !== 'object') return undefined
  if ('data' in error && error.data && typeof error.data === 'object' && 'message' in error.data) {
    if (typeof error.data.message === 'string') return error.data.message
  }
  if ('status' in error && (typeof error.status === 'string' || typeof error.status === 'number')) {
    return String(error.status)
  }
  return undefined
}

type StatsCardProps = {
  name: string
  amount: string
  icon: string
  bg: string
}

const StatsCard = ({ name, amount, icon, bg }: StatsCardProps) => (
  <Col md={4}>
    <Card className="overflow-hidden border-1" style={{ backgroundColor: bg }}>
      <CardBody>
        <Row className="align-items-center">
          <Col xs={5}>
            <div className="avatar-md bg-white bg-opacity-75 rounded flex-centered">
              <IconifyIcon icon={icon} className="fs-24" />
            </div>
          </Col>
          <Col xs={7} className="text-end">
            <p className="text-dark mb-1">{name}</p>
            <h4 className="text-dark mt-1 mb-0">{amount}</h4>
          </Col>
        </Row>
      </CardBody>
    </Card>
  </Col>
)

export default function DashboardPage() {
  // One request returns both the most recent enquiries and the total count.
  // The backend already orders enquiries by createdAt descending.
  const enquiries = useGetEnquiriesQuery({ page: 1, limit: RECENT_LIMIT }, queryOptions)

  // A separate filtered count returns ALL new enquiries, not just the ones
  // present in the first page. Fetching one document keeps the request small.
  const newEnquiries = useGetEnquiriesQuery({ page: 1, limit: 1, status: 'new' }, queryOptions)

  // The services endpoint returns the complete service list in data.services.
  const services = useGetServicesQuery(undefined, queryOptions)

  const total = enquiries.data?.pagination?.total
  const newTotal = newEnquiries.data?.pagination?.total
  const serviceCount = Array.isArray(services.data?.services) ? services.data.services.length : undefined
  const latest = Array.isArray(enquiries.data?.data) ? enquiries.data.data : undefined

  const fetching = enquiries.isFetching || newEnquiries.isFetching || services.isFetching

  // Distinguish genuine empty data from failed/incorrect API responses.
  // A stale cached result may remain visible, but a warning flags that it
  // could not be refreshed successfully.
  const failures = [
    {
      name: 'Total enquiries',
      failed: enquiries.isError || (enquiries.isSuccess && (total === undefined || !latest)),
      error: responseError(enquiries.error),
    },
    {
      name: 'New enquiries',
      failed: newEnquiries.isError || (newEnquiries.isSuccess && newTotal === undefined),
      error: responseError(newEnquiries.error),
    },
    {
      name: 'Total services',
      failed: services.isError || (services.isSuccess && serviceCount === undefined),
      error: responseError(services.error),
    },
  ].filter(({ failed }) => failed)

  const refresh = () => {
    void enquiries.refetch()
    void newEnquiries.refetch()
    void services.refetch()
  }

  return (
    <Row>
      <Col xxl={12}>
        <div className="alert alert-primary d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3" role="status">
          <span>👋 Welcome to the Dashboard</span>
          <button className="btn btn-sm btn-outline-primary" type="button" disabled={fetching} onClick={refresh}>
            {fetching ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {failures.length > 0 && (
          <div className="alert alert-warning" role="alert">
            Unable to refresh: {failures.map(({ name, error }) => (error ? name + ' (' + error + ')' : name)).join(', ')}. Previously loaded values
            may be outdated. Select Refresh to try again.
          </div>
        )}

        <Row>
          <StatsCard name="Total Enquiries" amount={formatCount(total, enquiries.isLoading)} icon="solar:cart-large-2-bold-duotone" bg="#ECFDF3" />
          <StatsCard name="New Enquiries" amount={formatCount(newTotal, newEnquiries.isLoading)} icon="solar:box-bold-duotone" bg="#EAF2FF" />
          <StatsCard name="Total Services" amount={formatCount(serviceCount, services.isLoading)} icon="solar:bag-check-bold-duotone" bg="#FFF8E6" />
        </Row>
      </Col>

      <Col lg={12}>
        <Card className="card-height-100">
          <CardHeader className="d-flex align-items-center justify-content-between gap-2">
            <CardTitle as="h4" className="grow mb-0">
              Latest Enquiries
            </CardTitle>
            <Link href="/enquiries" className="btn btn-sm btn-primary">
              View All
            </Link>
          </CardHeader>
          <CardBody>
            <div className="table-responsive">
              <table className="table table-hover table-bordered align-middle mb-0">
                <thead className="bg-light-subtle">
                  <tr>
                    <th className="text-nowrap">Sr. No.</th>
                    <th className="text-nowrap">Full Name</th>
                    <th className="text-nowrap">Company / Business</th>
                    <th className="text-nowrap">Email</th>
                    <th className="text-nowrap">Service</th>
                    <th className="text-nowrap">Language</th>
                    <th className="text-nowrap">Status</th>
                    <th className="text-nowrap">Created At</th>
                  </tr>
                </thead>

                <tbody>
                  {enquiries.isLoading ? (
                    <tr>
                      <td colSpan={COLUMN_COUNT} className="text-center py-4" role="status">
                        <span className="spinner-border spinner-border-sm text-primary me-2" aria-hidden="true" />
                        Loading enquiries...
                      </td>
                    </tr>
                  ) : !latest ? (
                    <tr>
                      <td colSpan={COLUMN_COUNT} className="text-center text-danger py-4">
                        Unable to load enquiries. Please refresh the dashboard.
                      </td>
                    </tr>
                  ) : latest.length > 0 ? (
                    latest.map((item, index) => (
                      <tr key={item._id}>
                        <td>{index + 1}</td>
                        <td className="text-nowrap">{item.name || '-'}</td>
                        <td>{item.companyName || '-'}</td>
                        <td>{item.email || '-'}</td>
                        <td>{item.service || '-'}</td>
                        <td>{formatLanguage(item.language)}</td>
                        <td>
                          <span className={'badge ' + statusClass(item.status)}>{formatLabel(item.status)}</span>
                        </td>
                        <td className="text-nowrap">{formatDate(item.createdAt)}</td>
                      </tr>
                    ))
                  ) : enquiries.isError ? (
                    <tr>
                      <td colSpan={COLUMN_COUNT} className="text-center text-danger py-4">
                        Unable to refresh enquiries. Please try again.
                      </td>
                    </tr>
                  ) : (
                    <tr>
                      <td colSpan={COLUMN_COUNT} className="text-center py-4">
                        <div className="d-flex flex-column align-items-center gap-2">
                          <IconifyIcon icon="solar:inbox-line-linear" />
                          <span>No enquiries found.</span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      </Col>
    </Row>
  )
}
