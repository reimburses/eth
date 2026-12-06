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
    let unlocked = false
    const removeGestureListeners = () => {
      document.removeEventListener('pointerdown', unlockAndPlay, true)
      document.removeEventListener('click', unlockAndPlay, true)
      document.removeEventListener('keydown', unlockAndPlay, true)
      document.removeEventListener('touchstart', unlockAndPlay, true)
    }
    const retryPlayback = () => {
      if (!active || document.visibilityState === 'hidden') return
      void element.play().then(() => {
        unlocked = true
        removeGestureListeners()
      }).catch(() => {
        // Chrome may reject audible autoplay until this origin has user activation
        // or sufficient media engagement. Keep listening for a real gesture.
      })
    }
    const unlockAndPlay = () => {
      if (!unlocked) retryPlayback()
    }
    const retryWhenAvailable = () => {
      if (!unlocked) retryPlayback()
    }
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') retryPlayback()
    }

    // Try immediately, then again when the media is ready or the tab returns.
    retryPlayback()
    element.addEventListener('canplay', retryWhenAvailable)
    window.addEventListener('pageshow', retryWhenAvailable)
    document.addEventListener('visibilitychange', handleVisibility)
    document.addEventListener('pointerdown', unlockAndPlay, true)
    document.addEventListener('click', unlockAndPlay, true)
    document.addEventListener('keydown', unlockAndPlay, true)
    document.addEventListener('touchstart', unlockAndPlay, true)

    return () => {
      active = false
      removeGestureListeners()
      element.removeEventListener('canplay', retryWhenAvailable)
      window.removeEventListener('pageshow', retryWhenAvailable)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [resolved.src, resolved.volume, config.autoplay])

  return <audio ref={audio} autoPlay loop preload="auto" aria-hidden="true" className="hidden" />
}
