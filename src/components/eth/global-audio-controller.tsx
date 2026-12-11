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
  const audioContext = useRef<AudioContext | null>(null)
  const bassFilter = useRef<BiquadFilterNode | null>(null)
  const bassBodyFilter = useRef<BiquadFilterNode | null>(null)
  const subBassFilter = useRef<BiquadFilterNode | null>(null)
  const resolved = resolveMusicSource(config, profileMusic)

  // Route every music source through one low-shelf EQ. This changes the actual
  // song's low end instead of layering a separate bass sound over playback.
  useEffect(() => {
    const element = audio.current
    if (!element) return

    try {
      const context = new AudioContext()
      const source = context.createMediaElementSource(element)
      const filter = context.createBiquadFilter()
      const body = context.createBiquadFilter()
      const sub = context.createBiquadFilter()
      const compressor = context.createDynamicsCompressor()
      filter.type = 'lowshelf'
      filter.frequency.value = 90
      filter.gain.value = 0
      body.type = 'peaking'
      body.frequency.value = 55
      body.Q.value = 0.85
      body.gain.value = 0
      sub.type = 'peaking'
      sub.frequency.value = 34
      sub.Q.value = 0.9
      sub.gain.value = 0
      // Keep the extra low end controlled without flattening the whole track.
      compressor.threshold.value = -3
      compressor.knee.value = 6
      compressor.ratio.value = 8
      compressor.attack.value = 0.003
      compressor.release.value = 0.22
      source.connect(filter)
      filter.connect(body)
      body.connect(sub)
      sub.connect(compressor)
      compressor.connect(context.destination)
      audioContext.current = context
      bassFilter.current = filter
      bassBodyFilter.current = body
      subBassFilter.current = sub
    } catch {
      // Keep native playback available if Web Audio is unsupported.
      audioContext.current = null
      bassFilter.current = null
    }

    return () => {
      bassFilter.current = null
      bassBodyFilter.current = null
      subBassFilter.current = null
      const context = audioContext.current
      audioContext.current = null
      if (context && context.state !== 'closed') void context.close().catch(() => {})
    }
  }, [])

  useEffect(() => {
    const filter = bassFilter.current
    const body = bassBodyFilter.current
    const sub = subBassFilter.current
    const context = audioContext.current
    if (!filter || !body || !sub || !context || context.state === 'closed') return
    // Three-band low end: warmth, kick weight, and deep 34 Hz sub-bass.
    // At 200%, the maximum lift is +14 dB / +9 dB / +7 dB respectively.
    const bassAmount = Number.isFinite(config.bassBoost) ? (config.bassBoost ?? 110) : 110
    const level = Math.max(0, Math.min(2, bassAmount / 100))
    filter.gain.setTargetAtTime(level * 7, context.currentTime, 0.12)
    body.gain.setTargetAtTime(level * 4.5, context.currentTime, 0.12)
    sub.gain.setTargetAtTime(level * 3.5, context.currentTime, 0.12)
  }, [config.bassBoost])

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
      const context = audioContext.current
      const resume = context && context.state === 'suspended'
        ? context.resume()
        : Promise.resolve()
      void resume.then(() => element.play()).then(() => {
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
