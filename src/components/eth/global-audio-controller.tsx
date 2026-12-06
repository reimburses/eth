import { useEffect, useRef } from 'react'

import type { ProfileMusic, SiteMusic } from '@/lib/music'
import { resolveMusicSource } from '@/lib/music'

/**
 * One invisible audio element mounted by the root document. It survives
 * client-side route changes and retries audible autoplay on the first gesture
 * when the browser blocks playback on initial page load.
 */
export function GlobalAudioController({ config, profileMusic }: { config: SiteMusic; profileMusic?: ProfileMusic | null }) {
  const audio = useRef<HTMLAudioElement>(null)
  const resolved = resolveMusicSource(config, profileMusic)

  useEffect(() => {
    const element = audio.current
    if (!element) return

    if (!resolved.src) {
      element.pause()
      element.removeAttribute('src')
      element.load()
      return
    }

    const nextUrl = new URL(resolved.src, window.location.href).href
    if (element.src !== nextUrl) {
      element.src = nextUrl
      element.load()
    }
    element.volume = resolved.volume

    let active = true
    const retryPlayback = () => {
      if (!active) return
      void element.play().then(() => {
        document.removeEventListener('pointerdown', retryPlayback, true)
        document.removeEventListener('keydown', retryPlayback, true)
        document.removeEventListener('touchstart', retryPlayback, true)
      }).catch(() => {
        // Audible autoplay can be blocked until a real visitor gesture.
      })
    }

    retryPlayback()
    document.addEventListener('pointerdown', retryPlayback, true)
    document.addEventListener('keydown', retryPlayback, true)
    document.addEventListener('touchstart', retryPlayback, true)

    return () => {
      active = false
      document.removeEventListener('pointerdown', retryPlayback, true)
      document.removeEventListener('keydown', retryPlayback, true)
      document.removeEventListener('touchstart', retryPlayback, true)
    }
  }, [resolved.src, resolved.volume, config.autoplay])

  return <audio ref={audio} loop preload="auto" aria-hidden="true" className="hidden" />
}
