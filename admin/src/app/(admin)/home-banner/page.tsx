/* eslint-disable @next/next/no-img-element */
'use client'

import { useState } from 'react'
import { useGetBannersQuery, useDeleteBannerMutation } from '@/store/bannerApi'
import EditHomeBannerDrawer, { errorMessage, mediaUrl } from './components/EditHomeBannerDrawer'

export default function HomeBannerPage() {
  const { data: banners, isLoading, isFetching, isError, refetch } = useGetBannersQuery()
  const [deleteBanner, { isLoading: deleting }] = useDeleteBannerMutation()
  const [notice, setNotice] = useState('')

  const remove = async (id: string) => {
    if (!window.confirm('Delete this banner? If no banners remain, the backend will recreate the default banner.')) return
    setNotice('')
    try {
      await deleteBanner(id).unwrap()
    } catch (error) {
      setNotice(errorMessage(error))
    }
  }

  return (
    <div className="p-3">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h5 className="fw-bold mb-0">Home Banner</h5>
        <EditHomeBannerDrawer disabled={isLoading || isError || isFetching || deleting} />
      </div>
      {notice && (
        <div className="alert alert-danger" role="alert">
          {notice}
        </div>
      )}
      {isLoading ? (
        <p>Loading banners...</p>
      ) : isError ? (
        <div className="alert alert-danger">
          Unable to load banners.{' '}
          <button
            type="button"
            className="btn btn-sm btn-light"
            onClick={() => {
              void refetch()
            }}>
            Retry
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="card-body">
            <p className="text-muted small">The first banner is displayed on the homepage. Edit it to update the live website.</p>
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Media</th>
                    <th>English</th>
                    <th>Arabic</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(banners ?? []).map((banner, index) => {
                    const video = banner.bgVideos.en[0]?.url || banner.bgVideos.ar[0]?.url
                    const image =
                      banner.posterImage.en[0]?.url || banner.bgImages.en[0]?.url || banner.posterImage.ar[0]?.url || banner.bgImages.ar[0]?.url
                    return (
                      <tr key={banner._id}>
                        <td>
                          {video ? (
                            <video
                              src={mediaUrl(video)}
                              poster={image ? mediaUrl(image) : undefined}
                              muted
                              controls
                              preload="metadata"
                              className="rounded"
                              style={{ width: 150, height: 88, objectFit: 'cover' }}
                            />
                          ) : image ? (
                            <img src={mediaUrl(image)} alt="Banner" className="rounded" style={{ width: 150, height: 88, objectFit: 'cover' }} />
                          ) : (
                            <span className="text-muted">No media</span>
                          )}
                        </td>
                        <td>
                          <div className="small text-muted">{banner.establishmentYear.en}</div>
                          <div className="fw-semibold">
                            {banner.titleRest.en} {banner.titleHighlight.en}
                          </div>
                          <div className="small">{banner.primaryCta.label.en}</div>
                        </td>
                        <td dir="rtl" lang="ar">
                          <div className="small text-muted">{banner.establishmentYear.ar}</div>
                          <div className="fw-semibold">
                            {banner.titleRest.ar} {banner.titleHighlight.ar}
                          </div>
                          <div className="small">{banner.primaryCta.label.ar}</div>
                        </td>
                        <td>
                          <span className={'badge ' + (index === 0 ? 'bg-success' : 'bg-secondary')}>{index === 0 ? 'Active' : 'Additional'}</span>
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <EditHomeBannerDrawer item={banner} disabled={deleting || isFetching} />
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              disabled={deleting || isFetching}
                              onClick={() => {
                                void remove(banner._id)
                              }}>
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {!banners?.length && (
                    <tr>
                      <td colSpan={5} className="text-center text-muted py-4">
                        No banners found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
