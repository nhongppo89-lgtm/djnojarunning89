import { useEffect, useRef, useState } from 'react'
import { Copy, ExternalLink, Heart, Play, Share2 } from 'lucide-react'
import { imageSrcSet, imageUrl } from '@/lib/images'

type MediaEmbedProps =
  | {
      kind: 'mixcloud'
      title: string
      url: string
      linkLabel?: string
    }
  | {
      kind: 'youtube'
      title: string
      url: string
      videoId: string
      thumbnail: string
    }

export function MediaEmbed(props: MediaEmbedProps) {
  const [loaded, setLoaded] = useState(false)
  const [canShare, setCanShare] = useState(false)
  const [shareStatus, setShareStatus] = useState('')
  const [showCopyField, setShowCopyField] = useState(false)
  const playerRef = useRef<HTMLIFrameElement>(null)
  const copyRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (loaded) playerRef.current?.focus({ preventScroll: true })
  }, [loaded])

  useEffect(() => {
    setCanShare(typeof navigator.share === 'function')
  }, [])

  useEffect(() => {
    if (showCopyField) {
      copyRef.current?.focus({ preventScroll: true })
      copyRef.current?.select()
    }
  }, [showCopyField])

  if (props.kind === 'mixcloud') {
    const feed = new URL(props.url).pathname
    const source = `https://player-widget.mixcloud.com/widget/iframe/?hide_cover=1&light=1&feed=${encodeURIComponent(feed)}`

    const shareMix = async () => {
      setShareStatus('')
      if (canShare) {
        try {
          await navigator.share({ title: props.title, url: props.url })
          return
        } catch (error) {
          if (error instanceof DOMException && error.name === 'AbortError') return
        }
      }
      try {
        await navigator.clipboard.writeText(props.url)
        setShowCopyField(false)
        setShareStatus('คัดลอกลิงก์แล้ว')
      } catch {
        setShowCopyField(true)
        copyRef.current?.focus({ preventScroll: true })
        copyRef.current?.select()
        setShareStatus('เลือกและคัดลอกลิงก์จากช่องด้านล่าง')
      }
    }

    return (
      <div className="media-embed media-embed--mixcloud">
        {loaded ? (
          <iframe
            ref={playerRef}
            title={`ฟัง ${props.title} บน Mixcloud`}
            src={source}
            width="100%"
            height="120"
            loading="lazy"
            allow="encrypted-media; fullscreen"
          />
        ) : (
          <button className="load-player" type="button" onClick={() => setLoaded(true)} title={props.title}>
            <span className="play-icon" aria-hidden="true"><Play size={18} fill="currentColor" /></span>
            <span><strong>Listen</strong><small>กดเพื่อโหลด Mixcloud Player</small></span>
          </button>
        )}
        <div className="mix-actions">
          <a className="mix-action" href={props.url} target="_blank" rel="noopener noreferrer" aria-label={`ไปที่ Mixcloud เพื่อกด Like: ${props.title}`}>
            <Heart size={16} aria-hidden="true" /> Like <ExternalLink size={12} aria-hidden="true" />
          </a>
          <button className="mix-action" type="button" onClick={shareMix}>
            {canShare ? <Share2 size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
            {canShare ? 'Share' : 'Copy Link'}
          </button>
        </div>
        <a className="text-link" href={props.url} target="_blank" rel="noopener noreferrer">
          {props.linkLabel ?? 'เปิดใน Mixcloud'} <ExternalLink size={14} aria-hidden="true" />
        </a>
        <p className="mix-share-status" role="status">{shareStatus}</p>
        {showCopyField && <input className="mix-copy-field" ref={copyRef} aria-label="ลิงก์ Mixcloud สำหรับคัดลอก" type="text" readOnly value={props.url} />}
      </div>
    )
  }

  return (
    <div className="media-embed media-embed--video">
      {loaded ? (
        <iframe
          ref={playerRef}
          title={`ดู ${props.title} บน YouTube`}
          src={`https://www.youtube-nocookie.com/embed/${props.videoId}?rel=0`}
          loading="lazy"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <button className="video-poster" type="button" onClick={() => setLoaded(true)} aria-label={`ดูวิดีโอ: ${props.title}`}>
          <img src={imageUrl(props.thumbnail, 480)} srcSet={imageSrcSet(props.thumbnail, [320, 480])} sizes="(min-width: 1352px) 1260px, calc(100vw - 40px)" width="480" height="360" alt="" loading="lazy" />
          <span className="video-shade" aria-hidden="true" />
          <span className="video-play"><Play size={25} fill="currentColor" aria-hidden="true" /> ดูวิดีโอ</span>
        </button>
      )}
      <a className="text-link" href={props.url} target="_blank" rel="noreferrer">
        ดูบน YouTube <ExternalLink size={14} aria-hidden="true" />
      </a>
    </div>
  )
}
