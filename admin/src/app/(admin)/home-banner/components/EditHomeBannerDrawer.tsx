/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, type FormEvent } from 'react'
import { Offcanvas } from 'react-bootstrap'
import { useCreateBannerMutation, useUpdateBannerMutation } from '@/store/bannerApi'
import type { Banner, BannerText, BannerFiles, Language, Localized, MediaFieldName } from '@/store/bannerApi'

const LANGS = ['en', 'ar'] as const
const languageName = { en: 'English', ar: 'Arabic' }
const frontendUrl = (process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '')
export const mediaUrl = (url: string) => (url.startsWith('/') && !url.startsWith('//') ? frontendUrl + url : url)

export function errorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'data' in error) {
    const data = error.data
    if (data && typeof data === 'object' && 'message' in data && typeof data.message === 'string') {
      return data.message
    }
  }
  if (error instanceof Error) return error.message
  return 'Request failed. Please try again.'
}

const fields = [
  { key: 'establishmentYear', label: 'Badge / years of excellence' },
  { key: 'titleRest', label: 'Heading (normal text)' },
  { key: 'titleHighlight', label: 'Heading (highlighted text)' },
  { key: 'intro', label: 'Description' },
  { key: 'ctaLabel', label: 'Button label' },
  { key: 'ctaHref', label: 'Button link' },
  { key: 'play', label: 'Play video' },
  { key: 'pause', label: 'Pause video' },
  { key: 'soundOn', label: 'Unmute label' },
  { key: 'soundOff', label: 'Mute label' },
] as const
type FieldKey = (typeof fields)[number]['key']
type Texts = Record<FieldKey, Localized>

const mediaGroups = [
  { key: 'bgImages', label: 'Background images', kind: 'image', max: 10, fields: { en: 'bgImagesEn', ar: 'bgImagesAr' } },
  { key: 'bgVideos', label: 'Background videos', kind: 'video', max: 5, fields: { en: 'bgVideosEn', ar: 'bgVideosAr' } },
  { key: 'posterImage', label: 'Poster image', kind: 'image', max: 1, fields: { en: 'posterImageEn', ar: 'posterImageAr' } },
] as const

function initialTexts(item?: Banner): Texts {
  const empty = (): Localized => ({ en: '', ar: '' })
  return {
    establishmentYear: item?.establishmentYear ?? empty(),
    titleRest: item?.titleRest ?? empty(),
    titleHighlight: item?.titleHighlight ?? empty(),
    intro: item?.intro ?? empty(),
    ctaLabel: item?.primaryCta.label ?? empty(),
    ctaHref: item?.primaryCta.href ?? empty(),
    play: item?.controls.play ?? empty(),
    pause: item?.controls.pause ?? empty(),
    soundOn: item?.controls.soundOn ?? empty(),
    soundOff: item?.controls.soundOff ?? empty(),
  }
}

function Editor({ item, onClose }: { item?: Banner; onClose: () => void }) {
  const [texts, setTexts] = useState(() => initialTexts(item))
  const [variant, setVariant] = useState<BannerText['primaryCta']['variant']>(item?.primaryCta.variant ?? 'primary')
  const [files, setFiles] = useState<BannerFiles>({})
  const [removed, setRemoved] = useState<string[]>([])
  const [notice, setNotice] = useState('')
  const [createBanner, { isLoading: creating }] = useCreateBannerMutation()
  const [updateBanner, { isLoading: updating }] = useUpdateBannerMutation()
  const busy = creating || updating

  const change = (key: FieldKey, language: Language, value: string) => {
    setTexts((prev) => ({ ...prev, [key]: { ...prev[key], [language]: value } }))
  }

  function selectFiles(field: MediaFieldName, selected: File[], kind: 'image' | 'video', max: number) {
    const maxMB = kind === 'image' ? 10 : 100
    if (selected.length > max || selected.some((file) => !file.type.startsWith(kind + '/') || file.size > maxMB * 1024 * 1024)) {
      setNotice('Select up to ' + max + ' ' + kind + ' files, each no larger than ' + maxMB + ' MB.')
      setFiles((prev) => ({ ...prev, [field]: [] }))
      return false
    }
    setNotice('')
    setFiles((prev) => ({ ...prev, [field]: selected }))
    return true
  }

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (busy) return
    setNotice('')
    if (fields.some(({ key }) => LANGS.some((lang) => !texts[key][lang].trim()))) {
      setNotice('Please complete all English and Arabic text fields.')
      return
    }

    const data: BannerText = {
      establishmentYear: texts.establishmentYear,
      titleRest: texts.titleRest,
      titleHighlight: texts.titleHighlight,
      intro: texts.intro,
      primaryCta: { label: texts.ctaLabel, href: texts.ctaHref, variant },
      controls: {
        play: texts.play,
        pause: texts.pause,
        soundOn: texts.soundOn,
        soundOff: texts.soundOff,
      },
    }

    try {
      if (item) {
        await updateBanner({ id: item._id, data, files, removePublicIds: removed }).unwrap()
      } else {
        await createBanner({ data, files }).unwrap()
      }
      onClose()
    } catch (error) {
      setNotice(errorMessage(error))
    }
  }

  return (
    <form onSubmit={save}>
      <fieldset disabled={busy}>
        {notice && (
          <div className="alert alert-danger" role="alert">
            {notice}
          </div>
        )}
        <div className="row g-3">
          {fields.map(({ key, label }) => (
            <div className="col-12" key={key}>
              <div className="fw-semibold mb-2">{label}</div>
              <div className="row g-2">
                {LANGS.map((lang) => (
                  <div className="col-sm-6" key={lang}>
                    <label className="form-label small" htmlFor={key + '-' + lang}>
                      {languageName[lang]}
                    </label>
                    {key === 'intro' ? (
                      <textarea
                        id={key + '-' + lang}
                        className="form-control"
                        rows={4}
                        required
                        maxLength={5000}
                        dir={lang === 'ar' ? 'rtl' : 'ltr'}
                        value={texts[key][lang]}
                        onChange={(e) => change(key, lang, e.target.value)}
                      />
                    ) : (
                      <input
                        id={key + '-' + lang}
                        className="form-control"
                        required
                        maxLength={key === 'ctaHref' ? 2048 : 5000}
                        dir={key !== 'ctaHref' && lang === 'ar' ? 'rtl' : 'ltr'}
                        value={texts[key][lang]}
                        onChange={(e) => change(key, lang, e.target.value)}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
          <div className="col-12">
            <label className="form-label" htmlFor="ctaVariant">
              Button style
            </label>
            <select
              id="ctaVariant"
              className="form-select"
              value={variant}
              onChange={(e) => setVariant(e.target.value === 'secondary' ? 'secondary' : 'primary')}>
              <option value="primary">Primary</option>
              <option value="secondary">Secondary</option>
            </select>
          </div>
        </div>

        <h5 className="mt-4">Media</h5>
        <p className="small text-muted">
          Uploads replace the selected language and media field. Images: 10 MB each; videos: 100 MB each, subject to Cloudinary limits.
        </p>
        {mediaGroups.map((group) => (
          <div className="border rounded p-3 mb-3" key={group.key}>
            <h6>{group.label}</h6>
            {LANGS.map((lang) => {
              const field = group.fields[lang]
              const current = item?.[group.key]?.[lang] ?? []
              return (
                <div className="mt-3" key={lang}>
                  <label className="form-label" htmlFor={field}>
                    {languageName[lang]}
                  </label>
                  <div className="d-flex flex-wrap gap-2 mb-2">
                    {current.map((media, index) => (
                      <div className="border rounded p-2" key={media.url + index}>
                        {group.kind === 'video' ? (
                          <video
                            src={mediaUrl(media.url)}
                            muted
                            controls
                            preload="metadata"
                            className="rounded"
                            style={{ width: 160, height: 95, objectFit: 'cover' }}
                          />
                        ) : (
                          <img
                            src={mediaUrl(media.url)}
                            alt={group.label}
                            className="rounded"
                            style={{ width: 160, height: 95, objectFit: 'cover' }}
                          />
                        )}
                        {media.publicId ? (
                          <label className="d-block small mt-1">
                            <input
                              type="checkbox"
                              className="form-check-input me-1"
                              checked={removed.includes(media.publicId)}
                              onChange={(e) => {
                                const checked = e.target.checked
                                setRemoved((prev) => (checked ? [...prev, media.publicId] : prev.filter((id) => id !== media.publicId)))
                              }}
                            />
                            Remove
                          </label>
                        ) : (
                          <div className="small text-muted">Original file (replace by uploading)</div>
                        )}
                      </div>
                    ))}
                  </div>
                  <input
                    id={field}
                    type="file"
                    className="form-control"
                    accept={group.kind + '/*'}
                    multiple={group.max > 1}
                    onChange={(e) => {
                      if (!selectFiles(field, Array.from(e.target.files ?? []), group.kind, group.max)) e.target.value = ''
                    }}
                  />
                  {!!files[field]?.length && <div className="small mt-1 text-muted">{files[field]?.length} replacement file(s) selected</div>}
                </div>
              )
            })}
          </div>
        ))}

        <div className="d-flex justify-content-end gap-2">
          <button className="btn btn-light" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" type="submit">
            {busy ? 'Saving...' : 'Save banner'}
          </button>
        </div>
      </fieldset>
    </form>
  )
}

export default function EditHomeBannerDrawer({ item, disabled = false }: { item?: Banner; disabled?: boolean }) {
  const [show, setShow] = useState(false)
  return (
    <>
      <button type="button" className={item ? 'btn btn-sm btn-outline-primary' : 'btn btn-primary'} disabled={disabled} onClick={() => setShow(true)}>
        {item ? 'Edit' : 'Add Banner'}
      </button>
      <Offcanvas show={show} placement="end" onHide={() => setShow(false)} style={{ width: 'min(760px, 100vw)' }}>
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>{item ? 'Edit Home Banner' : 'Add Home Banner'}</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>{show && <Editor item={item} onClose={() => setShow(false)} />}</Offcanvas.Body>
      </Offcanvas>
    </>
  )
}
