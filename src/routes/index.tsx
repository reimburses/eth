import { createFileRoute, Link } from '@tanstack/react-router'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Users } from 'lucide-react'
import { EthMark } from '@/components/eth/logo'
import { LetterDive } from '@/components/eth/letter-dive'
import { LetterDiveChrome } from '@/components/eth/letter-dive-chrome'
import { SiteFooter } from '@/components/eth/site-footer'
import { Avatar } from '@/components/eth/avatar'
import { BadgeRow } from '@/components/eth/badges'
import { type Member } from '@/lib/fixtures'
import { getExperienceSettings, getHomepageSettings, type ExperienceSettings, type HomepageSettings } from '@/lib/homepage.functions'
import { cdn, srcSet } from '@/lib/img'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/')({
  loader: async () => { const [homepage, experience] = await Promise.all([getHomepageSettings(), getExperienceSettings()]); return { homepage, experience } },
  component: Home,
})

function Home() {
  const { homepage, experience } = Route.useLoaderData()
  return (
    <div className="relative min-h-svh bg-transparent text-white">
      <Main visible initialHomepage={homepage} initialExperience={experience} />
    </div>
  )
}
function Main({ visible, initialHomepage, initialExperience }: { visible: boolean; initialHomepage: HomepageSettings; initialExperience: ExperienceSettings }) {
  const [homepage] = useState<HomepageSettings>(initialHomepage)
  const [experience] = useState<ExperienceSettings>(initialExperience)
  const introRef = useRef<HTMLElement>(null)
  const impactScreenRef = useRef<HTMLDivElement>(null)
  const [impactScreenVisible, setImpactScreenVisible] = useState(false)
  const membersRef = useRef<HTMLElement>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [membersStatus, setMembersStatus] = useState<'idle' | 'loading' | 'loaded' | 'error'>('idle')
  const membersLoaded = membersStatus === 'loaded'
  const [memberCount, setMemberCount] = useState(6)
  const [memberSearch, setMemberSearch] = useState('')
  const [introProgress, setIntroProgress] = useState(0)
  const impactLettersRef = useRef<HTMLDivElement>(null)
  const impactFlashRef = useRef<HTMLDivElement>(null)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const filteredMembers = members.filter((member) => `${member.displayName} ${member.username} ${member.title ?? ''}`.toLowerCase().includes(memberSearch.trim().toLowerCase()))
  const impactEnabled = experience.enabled === true
    && experience.portalEnabled !== false
    && experience.firstVisitImpact
    && experience.paparazziEnabled !== false
    && (!experience.respectReducedMotion || !prefersReducedMotion)

  useLayoutEffect(() => {
    const section = introRef.current
    if (!section || experience.enabled !== true || experience.portalEnabled === false) {
      setIntroProgress(0)
      return
    }

    let frame: number | null = null
    let previousProgress = -1
    const measure = () => {
      const travel = Math.max(1, section.offsetHeight - window.innerHeight)
      const nextProgress = Math.max(0, Math.min(1, -section.getBoundingClientRect().top / travel))
      if (Math.abs(nextProgress - previousProgress) > 0.0005) {
        previousProgress = nextProgress
        setIntroProgress(nextProgress)
      }
    }
    const update = () => {
      if (frame !== null) return
      frame = window.requestAnimationFrame(() => {
        frame = null
        measure()
      })
    }
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') update()
    }

    // Recheck after scroll restoration, tab resumes, viewport changes, and layout changes.
    measure()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('pageshow', update)
    document.addEventListener('visibilitychange', onVisibilityChange)
    const viewport = window.visualViewport
    viewport?.addEventListener('resize', update)
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null
    observer?.observe(section)

    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('pageshow', update)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      viewport?.removeEventListener('resize', update)
      observer?.disconnect()
      if (frame !== null) window.cancelAnimationFrame(frame)
    }
  }, [experience.enabled, experience.portalEnabled, experience.scrollLength])


  // Track the actual sticky intro screen, not the taller scroll container.
  // The intro remains visible throughout its configured scroll journey, then
  // becomes non-intersecting as soon as the visitor leaves the Paparazzi screen.
  useEffect(() => {
    const screen = impactScreenRef.current
    if (!screen || !experience.enabled || experience.portalEnabled === false) return
    const observer = new IntersectionObserver(([entry]) => {
      setImpactScreenVisible(entry.isIntersecting && entry.intersectionRatio > 0.01)
    }, { threshold: [0, 0.01] })
    observer.observe(screen)
    return () => {
      observer.disconnect()
      setImpactScreenVisible(false)
    }
  }, [experience.enabled, experience.portalEnabled])

  const loadMembers = useCallback(async () => {
    setMembersStatus('loading')
    try {
      const response = await fetch('/api/members', { cache: 'no-store', headers: { Accept: 'application/json' } })
      if (!response.ok) throw new Error('Could not load members')
      const data = await response.json() as { members?: Member[] }
      if (!Array.isArray(data.members)) throw new Error('Invalid member response')
      setMembers(data.members)
      setMemberCount(6)
      setMembersStatus('loaded')
    } catch {
      setMembersStatus('error')
    }
  }, [])

  useEffect(() => {
    const section = membersRef.current
    if (!section || membersStatus !== 'idle') return
    if (typeof IntersectionObserver === 'undefined') {
      void loadMembers()
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      void loadMembers()
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 })
    observer.observe(section)
    return () => observer.disconnect()
  }, [membersStatus, loadMembers])

  useEffect(() => {
    const target = membersRef.current?.querySelector('[data-members-load-more]')
    if (!target || memberCount >= filteredMembers.length) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setMemberCount((count) => Math.min(count + 6, filteredMembers.length))
    }, { rootMargin: '260px 0px', threshold: 0 })
    observer.observe(target)
    return () => observer.disconnect()
  }, [memberCount, filteredMembers.length])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setPrefersReducedMotion(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])

  // Smoothstep keeps the reveal gentle at the beginning and eases it into
  // its final shape instead of rushing through the last few percent.
  const rawProgress = Math.max(0, Math.min(1, introProgress))
  const easedProgress = rawProgress * rawProgress * (3 - 2 * rawProgress)
  // On a visitor's first pass, front-load the camera travel so the intro
  // feels like one deliberate impact instead of a slow, linear zoom.
  // Skip scroll-driven zoom/clip transitions when the visitor requests reduced motion.
  const revealProgress = experience.respectReducedMotion && prefersReducedMotion
    ? 1
    : experience.firstVisitImpact
      ? 1 - Math.pow(1 - easedProgress, 2.35)
      : easedProgress

  // Configurable Paparazzi arrival with custom audio and camera controls.
  useEffect(() => {
    if (!impactEnabled || !impactScreenVisible) return
    let firstFrame = 0
    let secondFrame = 0
    let unlocked = false
    let unlockHandler: (() => void) | null = null
    let audio: HTMLAudioElement | null = null
    let context: AudioContext | null = null
    const activeAnimations = new Set<Animation>()
    const activeOscillators = new Set<OscillatorNode>()
    const count = Math.max(1, Math.min(12, Math.round(experience.paparazziFlashCount ?? 5)))
    const intensity = Math.max(0, Math.min(1, (experience.paparazziFlashIntensity ?? 92) / 100))
    const repeats = Math.max(1, Math.min(12, Math.round(experience.paparazziRepeats ?? 1)))
    const globalRepeats = Math.max(1, Math.min(8, Math.round(experience.paparazziGlobalRepeats ?? 1)))
    const totalPlays = repeats * globalRepeats
    const volume = Math.max(0, Math.min(1, (experience.paparazziVolume ?? 75) / 100))
    const punch = Math.max(0, Math.min(1, (experience.paparazziShake ?? experience.paparazziPunch ?? 82) / 100))
    const shakeCount = Math.max(1, Math.min(12, Math.round(experience.paparazziShakeCount ?? 3)))
    const shutterAmount = Math.max(0, Math.min(1, (experience.paparazziShutter ?? 72) / 100))
    const flashDuration = Math.max(100, Math.min(700, experience.paparazziFlashDuration ?? 280))
    const flashGap = Math.max(80, Math.min(1000, experience.paparazziFlashSpacing ?? 220)) / 1000
    const syncOffset = Math.max(-250, Math.min(250, experience.paparazziSyncOffset ?? -25)) / 1000
    const rawFlashPoints = Array.isArray(experience.paparazziSyncPoints) && experience.paparazziSyncPoints.length ? experience.paparazziSyncPoints.slice(0, count) : Array.from({ length: count }, (_, n) => count > 1 ? n / (count - 1) : .5)
    const flashPoints = rawFlashPoints.filter((point, n) => n === 0 || (point - rawFlashPoints[n - 1]) * 10 > flashGap)
    const shakePoints = Array.from({ length: shakeCount }, (_, n) => experience.paparazziSyncPoints?.[n] ?? (n + 1) / (shakeCount + 1))
    const trackAnimation = (animation: Animation | undefined) => {
      if (!animation) return
      activeAnimations.add(animation)
      animation.onfinish = () => activeAnimations.delete(animation)
      animation.oncancel = () => activeAnimations.delete(animation)
    }
    const triggerFlash = () => trackAnimation(impactFlashRef.current?.animate([{ opacity: 0 }, { opacity: intensity, offset: .16 }, { opacity: intensity * .42, offset: .42 }, { opacity: 0 }], { duration: flashDuration, easing: 'cubic-bezier(.16,.78,.22,1)', fill: 'none' }))
    const triggerShake = () => {
      if (experience.mode !== 'letter' || punch <= 0) return
      trackAnimation(impactLettersRef.current?.animate([
        { transform: 'translate3d(0,0,0) rotate(0deg) scale(1)' },
        { transform: `translate3d(0,${-Math.round(8 + punch * 28)}px,0) rotate(-.7deg) scale(${1 + punch * .06})`, offset: .2 },
        { transform: `translate3d(${Math.round(8 + punch * 24)}px,${Math.round(3 + punch * 9)}px,0) rotate(.85deg) scale(${1 + punch * .08})`, offset: .42 },
        { transform: `translate3d(-${Math.round(7 + punch * 22)}px,-${Math.round(3 + punch * 8)}px,0) rotate(-.65deg) scale(${1 + punch * .04})`, offset: .68 },
        { transform: 'translate3d(0,0,0) rotate(0deg) scale(1)' },
      ], { duration: Math.max(220, flashDuration), easing: 'cubic-bezier(.16,.78,.22,1)', fill: 'none' }))
    }
    const triggerShutter = () => {
      if (!context || context.state !== 'running' || shutterAmount <= 0) return
      const now = context.currentTime, osc = context.createOscillator(), gain = context.createGain()
      osc.type = 'triangle'; osc.frequency.setValueAtTime(1900, now); osc.frequency.exponentialRampToValueAtTime(720, now + .035)
      gain.gain.setValueAtTime(.0001, now); gain.gain.exponentialRampToValueAtTime(.055 * shutterAmount, now + .002); gain.gain.exponentialRampToValueAtTime(.0001, now + .045)
      osc.connect(gain); gain.connect(context.destination); activeOscillators.add(osc); osc.addEventListener('ended', () => activeOscillators.delete(osc), { once: true }); osc.start(now); osc.stop(now + .05)
    }
    const triggerImpact = (doFlash: boolean, doShake: boolean) => { if (doFlash) triggerFlash(); if (doShake) triggerShake(); triggerShutter() }
    const startAudioSync = (element: HTMLAudioElement) => {
      let fi = 0, si = 0
      const tick = () => {
        if (element !== audio || element.paused || !Number.isFinite(element.duration) || element.duration <= 0) return
        const time = element.currentTime
        while (fi < flashPoints.length && time >= flashPoints[fi] * element.duration + syncOffset) {
          const point = flashPoints[fi++]; triggerImpact(true, shakePoints.some(p => Math.abs(p - point) < .012))
        }
        while (si < shakePoints.length && time >= shakePoints[si] * element.duration + syncOffset) {
          const point = shakePoints[si++]; if (!flashPoints.some(p => Math.abs(p - point) < .012)) triggerImpact(false, true)
        }
        firstFrame = requestAnimationFrame(tick)
      }
      return { tick, reset: () => { fi = 0; si = 0 } }
    }
    const playCustom = () => {
      if (!experience.paparazziAudioUrl || unlocked) return
      unlocked = true
      audio = new Audio(experience.paparazziAudioUrl); audio.preload = 'auto'; audio.volume = volume
      let played = 0
      const sync = startAudioSync(audio)
      audio.addEventListener('ended', () => {
        played++
        if (played < totalPlays && audio) { sync.reset(); audio.currentTime = 0; void audio.play().then(() => { firstFrame = requestAnimationFrame(sync.tick) }).catch(() => { unlocked = false }) }
      })
      try {
        context = new AudioContext()
        const source = context.createMediaElementSource(audio)
        const filter = context.createBiquadFilter()
        const compressor = context.createDynamicsCompressor()
        filter.type = 'lowshelf'
        filter.frequency.value = 115
        filter.gain.value = Math.max(0, Math.min(9, ((experience.paparazziBass ?? 110) / 100) * 6))
        compressor.threshold.value = -8
        compressor.knee.value = 12
        compressor.ratio.value = 4
        compressor.attack.value = 0.003
        compressor.release.value = 0.18
        source.connect(filter); filter.connect(compressor); compressor.connect(context.destination)
        void context.resume().catch(() => {})
      } catch { context = null }
      void audio.play().then(() => { firstFrame = requestAnimationFrame(sync.tick) }).catch(() => { unlocked = false })
    }
    const playSynthetic = (ctx: AudioContext) => {
      const start = ctx.currentTime + 0.015
      const spacing = count > 1 ? 1.27 / (count - 1) : 0
      for (let cycle = 0; cycle < totalPlays; cycle++) {
      for (let index = 0; index < count; index++) {
        const at = start + cycle * 1.27 + index * spacing
        const osc = ctx.createOscillator(), gain = ctx.createGain()
        osc.type = 'triangle'; osc.frequency.setValueAtTime(1450 - (index % 5) * 70, at); osc.frequency.exponentialRampToValueAtTime(620, at + .045)
        gain.gain.setValueAtTime(.0001, at); gain.gain.exponentialRampToValueAtTime(.045 * volume * shutterAmount, at + .003); gain.gain.exponentialRampToValueAtTime(.0001, at + .075)
        osc.connect(gain); gain.connect(ctx.destination)
        activeOscillators.add(osc); osc.addEventListener('ended', () => activeOscillators.delete(osc), { once: true }); osc.start(at); osc.stop(at + .06)
      }
      }
    }
    const syntheticTimers: number[] = []
    const scheduleSyntheticImpacts = () => {
      const flashSpacing = count > 1 ? 1.27 / (count - 1) : .635
      const shakeSpacing = shakeCount > 1 ? 1.27 / (shakeCount - 1) : .635
      for (let cycle = 0; cycle < totalPlays; cycle++) {
        for (let index = 0; index < count; index++) {
          const at = (cycle * 1.27 + index * flashSpacing) * 1000
          syntheticTimers.push(window.setTimeout(triggerFlash, at))
        }
        for (let index = 0; index < shakeCount; index++) {
          const at = (cycle * 1.27 + index * shakeSpacing) * 1000
          syntheticTimers.push(window.setTimeout(triggerShake, at))
        }
      }
    }
    const unlock = () => {
      if (unlocked) { if (context && context.state !== 'running') void context.resume().catch(() => {}); return }
      if (experience.paparazziAudioUrl) playCustom()
      else if (context) { unlocked = true; void context.resume().then(() => { playSynthetic(context!); scheduleSyntheticImpacts() }).catch(() => {}) }
      if (unlockHandler) {
        window.removeEventListener('pointerdown', unlockHandler); window.removeEventListener('keydown', unlockHandler); window.removeEventListener('touchstart', unlockHandler)
      }
    }
    firstFrame = requestAnimationFrame(() => { secondFrame = requestAnimationFrame(() => {
      // Letter-only shakes are scheduled from the same audio hit map as the flashes.
      if (experience.paparazziAudioUrl) {
        playCustom()
        // Keep a one-time gesture fallback in case autoplay is rejected asynchronously.
        unlockHandler = unlock
        window.addEventListener('pointerdown', unlockHandler, { once: true })
        window.addEventListener('keydown', unlockHandler, { once: true })
        window.addEventListener('touchstart', unlockHandler, { once: true, passive: true })
      } else {
        try {
          if (window.AudioContext) {
            context = new AudioContext()
            if (context.state === 'running') { unlocked = true; playSynthetic(context); scheduleSyntheticImpacts() }
          }
        } catch { /* Browser audio may be unavailable. */ }
        if (!unlocked) {
          unlockHandler = unlock
          window.addEventListener('pointerdown', unlockHandler, { once: true })
          window.addEventListener('keydown', unlockHandler, { once: true })
          window.addEventListener('touchstart', unlockHandler, { once: true, passive: true })
        }
      }
    }) })
    return () => {
      cancelAnimationFrame(firstFrame); cancelAnimationFrame(secondFrame)
      if (unlockHandler) { window.removeEventListener('pointerdown', unlockHandler); window.removeEventListener('keydown', unlockHandler); window.removeEventListener('touchstart', unlockHandler) }
      if (audio) { audio.pause(); audio.currentTime = 0; audio.removeAttribute('src'); audio.load() }
      for (const animation of activeAnimations) animation.cancel()
      activeAnimations.clear()
      for (const oscillator of activeOscillators) { try { oscillator.stop() } catch { /* Already stopped. */ } }
      activeOscillators.clear()
      if (impactFlashRef.current) impactFlashRef.current.style.opacity = '0'
      for (const timer of syntheticTimers) window.clearTimeout(timer)
      if (context) void context.close()
    }
  }, [impactEnabled, impactScreenVisible, experience.paparazziAudioUrl, experience.paparazziVolume, experience.paparazziRepeats, experience.paparazziGlobalRepeats, experience.paparazziSyncPoints, experience.paparazziFlashCount, experience.paparazziFlashIntensity, experience.paparazziPunch, experience.paparazziShake, experience.paparazziShakeCount, experience.paparazziBass, experience.paparazziShutter, experience.paparazziFlashDuration, experience.paparazziFlashSpacing, experience.paparazziSyncOffset, experience.mode])
  const patternBackground = experience.backgroundPattern === 'clouds'
    ? 'radial-gradient(ellipse at 18% 28%,rgba(225,235,255,.44),transparent 24%),radial-gradient(ellipse at 76% 36%,rgba(170,194,220,.36),transparent 30%),radial-gradient(ellipse at 55% 78%,rgba(210,222,245,.24),transparent 28%),radial-gradient(ellipse at 34% 70%,rgba(125,151,180,.22),transparent 22%)'
    : experience.backgroundPattern === 'aurora'
      ? 'conic-gradient(from 210deg at 22% 35%,transparent 0deg,rgba(90,150,130,.28) 45deg,rgba(95,125,180,.24) 85deg,transparent 135deg),conic-gradient(from 25deg at 76% 52%,transparent 0deg,rgba(115,170,155,.24) 55deg,rgba(110,125,185,.2) 105deg,transparent 150deg)'
      : experience.backgroundPattern === 'stars'
        ? 'radial-gradient(1px 1px at 12% 20%,#fff 99%,transparent),radial-gradient(1px 1px at 72% 16%,#fff 99%,transparent),radial-gradient(2px 2px at 42% 62%,#fff 99%,transparent),radial-gradient(1px 1px at 86% 76%,#fff 99%,transparent),radial-gradient(1px 1px at 24% 84%,#fff 99%,transparent)'
        : experience.backgroundPattern === 'topographic'
          ? 'repeating-radial-gradient(ellipse at 30% 45%,transparent 0 18px,rgba(255,255,255,.18) 19px,transparent 20px 34px)'
          : experience.backgroundPattern === 'grid'
            ? 'linear-gradient(rgba(255,255,255,.14) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.14) 1px,transparent 1px)'
            : 'none'
  // Let each silhouette expand beyond the viewport at 100%; switching to
  // inset(0) at 99% caused a visible one-frame snap at the end.
  const portalClip = experience.portalShape === 'circle'
    ? `circle(${8 + revealProgress * 152}% at 50% 50%)`
    : experience.portalShape === 'diamond'
      ? `polygon(50% ${50 - revealProgress * 100}%, ${50 + revealProgress * 100}% 50%, 50% ${50 + revealProgress * 100}%, ${50 - revealProgress * 100}% 50%)`
      : `polygon(${50 - revealProgress * 100}% ${50 - revealProgress * 100}%, ${50 + revealProgress * 100}% ${50 - revealProgress * 100}%, ${50 + revealProgress * 100}% ${50 + revealProgress * 100}%, ${50 - revealProgress * 100}% ${50 + revealProgress * 100}%)`

  // Crossfade the enlarged letter mask into one clean full-frame background.
  // Keeping the pattern and letter SVG out of the final frame prevents the mesh-like double image.
  const letterHandoffRaw = Math.max(0, Math.min(1, (revealProgress - 0.82) / 0.18))
  const letterHandoff = letterHandoffRaw * letterHandoffRaw * (3 - 2 * letterHandoffRaw)
  // Blur only during the middle of the handoff, then clear completely.
  const exitBlur = Math.sin(letterHandoff * Math.PI)
  const letterBackground = experience.backgroundImage
  const configuredInvite = experience.discordInviteUrl.trim()
  const isLegacyInvite = /^https:\/\/discord\.gg\/Zgfnu3j4h\/?$/i.test(configuredInvite)
  const discordInviteUrl = /^https:\/\/(discord\.gg\/|discord\.com\/invite\/)/i.test(configuredInvite) && !isLegacyInvite
    ? configuredInvite
    : 'https://discord.gg/eths'
  const serverPfpUrl = experience.serverPfpUrl

  return (
    <div className={cn('eth-home-main min-h-svh text-white transition-opacity duration-700 motion-reduce:transition-none', visible ? 'opacity-100' : 'opacity-0')}>
      {experience.enabled === true && experience.portalEnabled !== false && (
        <section ref={introRef} className={cn("relative isolate bg-black", experience.mode === 'letter' && "eth-letter-dive-intro")} style={{ height: `${100 + experience.scrollLength}svh` }} aria-label="Scroll to enter ETH">
          <div ref={impactScreenRef} className="sticky top-0 z-10 h-svh overflow-hidden bg-black">
            {experience.mode === 'letter' ? (
              <div className="absolute inset-0 overflow-hidden bg-black">
                {letterBackground && <img src={letterBackground} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: experience.backgroundPosition || 'center center', filter: `blur(${letterHandoff * 0.35}px) brightness(${experience.backgroundBrightness / 100}) saturate(.96)`, opacity: letterHandoff, transform: `scale(${1.035 - letterHandoff * .015})` }} /> }
                <div ref={impactLettersRef} className="pointer-events-none absolute inset-0 z-10" style={{ transformOrigin: '50% 50%' }}><LetterDive background={letterBackground} brightness={experience.backgroundBrightness} progress={revealProgress} zoom={experience.letterZoom} focusX={experience.letterFocusX} focusY={experience.letterFocusY} depth={experience.letterDepth} /></div>
              </div>
            ) : (
              <>
                <div className="absolute inset-0" style={{ backgroundColor: experience.portalColor || experience.backgroundColor || "#030405" }} />
                <div className={cn("eth-intro-scroll-portal absolute inset-0", experience.glitch && "eth-experience-glitch", experience.glitch && experience.respectReducedMotion && prefersReducedMotion && "motion-reduce:animate-none")} style={{ clipPath: portalClip, backgroundColor: '#030405', willChange: 'clip-path' }}>
                  <img src={experience.backgroundImage || cdn('/img/hero.png', 1600)} srcSet={experience.backgroundImage ? undefined : srcSet('/img/hero.png', [800, 1200, 1600, 2400])} sizes="100vw" alt="" style={{ objectPosition: experience.backgroundPosition || 'center center', backgroundColor: experience.backgroundColor || '#030405', filter: `brightness(${experience.backgroundBrightness / 100}) saturate(.7)`, transform: `translateY(${(1 - revealProgress) * experience.parallax * -0.12}px) scale(${experience.backgroundScale / 100 + (revealProgress * experience.scrollZoom / 1000)})` }} className="eth-experience-image h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/20 to-black/70" style={{ opacity: experience.backgroundOpacity / 100 }} />
                  {experience.backgroundPattern !== 'none' && <div className="eth-experience-pattern pointer-events-none absolute inset-0" style={{ backgroundImage: patternBackground, backgroundSize: experience.backgroundPattern === 'grid' ? `${experience.patternScale}px ${experience.patternScale}px` : `${experience.patternScale}% ${experience.patternScale}%`, opacity: experience.patternOpacity / 100, animation: experience.patternMotion && (!experience.respectReducedMotion || !prefersReducedMotion) ? 'eth-experience-drift 38s ease-in-out infinite alternate' : 'none' }} />}
                  {experience.ambient && <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 25%,rgba(180,205,230,.16),transparent 58%)' }} />}
                  {experience.grain && <div className="pointer-events-none absolute inset-0 grain opacity-40" />}
                  {experience.scanlines && <div className="pointer-events-none absolute inset-0" style={{ background: 'repeating-linear-gradient(to bottom,transparent 0,transparent 3px,rgba(255,255,255,.08) 4px)' }} />}
                  {experience.fog && <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 25% 55%,rgba(215,225,240,.14),transparent 42%),radial-gradient(ellipse at 75% 35%,rgba(185,205,230,.12),transparent 38%)' }} />}
                  {experience.montageUrl && <img src={experience.montageUrl} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-screen" />}
                  {experience.chromatic && <div className="pointer-events-none absolute inset-0 shadow-[inset_8px_0_24px_rgba(80,120,255,.08),inset_-8px_0_24px_rgba(255,80,120,.07)]" />}
                  {experience.vignette && <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at center,transparent 34%,rgba(0,0,0,.72) 100%)' }} />}
                </div>
              </>
            )}
            {experience.mode === 'letter' ? <LetterDiveChrome serverPfpUrl={serverPfpUrl} discordInviteUrl={discordInviteUrl} brandLabel={homepage.introBrandLabel} inviteLabel={homepage.introInviteLabel} footerLabel={homepage.introFooterLabel} /> : (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between px-6 py-10 text-center">
                {experience.showTopLabels && <div className="flex w-full items-center justify-between text-[10px] uppercase tracking-[.32em] text-white/45"><span>{(experience.previewTopLeft || '').trim().toUpperCase() === 'EXPERIENCE PREVIEW' ? 'ETH / PRIVATE NETWORK' : experience.previewTopLeft}</span><span>{(experience.previewTopRight || '').trim().toUpperCase() === 'EXPERIENCE PREVIEW' ? 'ETH NETWORK' : experience.previewTopRight}</span></div>}
                <div className="max-w-xl text-center"><p className="text-[10px] uppercase tracking-[.35em] text-white/55">{experience.previewEyebrow || 'A PRIVATE NETWORK'}</p><h1 className="mt-5 text-4xl font-semibold tracking-[-.06em] text-white sm:text-6xl">{experience.previewHeadline || 'Beyond the surface.'}</h1><p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/55">{experience.previewDescription || 'A cinematic space for identity, people, and the things they build.'}</p><p className="mt-5 text-[9px] uppercase tracking-[.24em] text-white/35">{experience.previewAction}</p></div>
                {experience.showBottomLabels && <div className="flex w-full items-center justify-between text-[10px] uppercase tracking-[.28em] text-white/45"><span>{experience.scrollHint || experience.previewFooterLeft}</span><span>{experience.previewFooterRight}</span></div>}
              </div>
            )}
            {experience.showProgress && experience.mode !== 'letter' && <div className="pointer-events-none absolute inset-x-0 bottom-5 text-center font-mono text-[9px] tracking-[.25em] text-white/25">{String(Math.round(revealProgress * 100)).padStart(2, '0')}% / {experience.progressLabel}</div>}
            <div className="pointer-events-none absolute inset-0 z-30 bg-black" style={{ opacity: (experience.paparazziBlackness ?? 48) / 100 }} aria-hidden="true" /><div ref={impactFlashRef} className="pointer-events-none absolute inset-0 z-50" style={{ backgroundColor: experience.paparazziFlashColor || "#F4F7FF", opacity: 0, willChange: 'opacity' }} aria-hidden="true" />
            {experience.mode === 'letter' && <div className="eth-intro-exit-blur pointer-events-none absolute inset-0" aria-hidden="true" style={{ opacity: exitBlur, backdropFilter: `blur(${exitBlur * 24}px) saturate(${100 + exitBlur * 8}%)`, WebkitBackdropFilter: `blur(${exitBlur * 24}px) saturate(${100 + exitBlur * 8}%)` }} />}
          </div>
        </section>
      )}



      <header className="eth-site-header sticky top-0 z-50 mx-auto flex w-full items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-white/80" aria-label="ETH home">
          <EthMark className="size-4" /> {homepage.siteBrandLabel}
        </Link>
        <nav className="flex items-center gap-1 text-xs sm:gap-2 sm:text-sm" aria-label="Main">
          {homepage.showMembersSection && homepage.navMembersLabel && <a href="#homepage-members" className="eth-nav-link">{homepage.navMembersLabel}</a>}
          {homepage.navDiscordLabel && <a href={discordInviteUrl} target="_blank" rel="noreferrer" className="eth-nav-link">{homepage.navDiscordLabel}</a>}
          {homepage.navSignInLabel && <Link to="/login" className="eth-button eth-button-secondary ml-1">{homepage.navSignInLabel}</Link>}
        </nav>
      </header>
      <section className="eth-home-hero eth-home-hero--minimal" aria-labelledby="eth-home-title">
        <div className="eth-home-hero__inner">
          <div className="eth-home-hero__main">
            <h1 id="eth-home-title" className={cn('eth-home-hero__title', visible && 'eth-rise')}>
              <EthMark />
              {homepage.showHeroEyebrow && homepage.eyebrow && <span className="mr-[-0.08em]">{homepage.eyebrow}</span>}
            </h1>
            {homepage.showHeroHeadline && homepage.headline && <p className="eth-home-hero__headline">{homepage.headline}</p>}
            {homepage.showHeroDescription && homepage.description && <p className="eth-home-hero__description">{homepage.description}</p>}
            {homepage.showPrimaryAction && homepage.primaryLabel && <div className="eth-home-hero__actions">
              <a href={homepage.primaryUrl || 'https://discord.gg/eths'} target={homepage.primaryUrl?.startsWith('https://') ? '_blank' : undefined} rel={homepage.primaryUrl?.startsWith('https://') ? 'noreferrer' : undefined} className="eth-button eth-button-primary">
                {homepage.primaryLabel} <ArrowUpRight className="size-3.5" />
              </a>
            </div>}
          </div>
        </div>
      </section>
      {homepage.showMembersSection && <section id="homepage-members" ref={membersRef} className="eth-home-members scroll-mt-24" aria-labelledby="homepage-members-title">
        <div className="eth-home-members__inner">
          <div className="eth-home-members__heading">
            <div>{homepage.membersEyebrow && <p className="eth-home-members__eyebrow">{homepage.membersEyebrow}</p>}<h2 id="homepage-members-title">{homepage.membersTitle}</h2>{homepage.membersDescription && <p className="eth-home-members__description">{homepage.membersDescription}</p>}</div>
            {homepage.showMemberCount && <span className="eth-home-members__count">{membersLoaded ? members.length : '—'} {homepage.membersCountLabel}</span>}
          </div>
          {homepage.showMemberSearch && membersLoaded && <div className="mb-5 flex flex-wrap items-center gap-3">
            <input type="search" value={memberSearch} onChange={(event) => { setMemberSearch(event.target.value); setMemberCount(6) }} placeholder={homepage.membersSearchPlaceholder} aria-label="Search members" className="h-9 w-full max-w-xs rounded-md border border-white/10 bg-white/[0.03] px-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-white/25" />
            {memberSearch && <button type="button" onClick={() => setMemberSearch('')} className="text-xs text-white/50 transition hover:text-white" aria-label="Clear member search">Clear search</button>}
          </div>}
          {membersStatus === 'error' ? (
            <div className="eth-home-members__placeholder" role="alert">
              <span />Could not load members.
              <button type="button" onClick={() => { void loadMembers() }} className="ml-2 border-b border-white/35 pb-0.5 text-white/75 transition hover:text-white">Try again</button>
            </div>
          ) : membersStatus !== 'loaded' ? (
            <div className="eth-home-members__placeholder" role="status" aria-live="polite"><span />{homepage.membersLoadingText}</div>
          ) : filteredMembers.length ? (
            <div className="eth-home-members__grid">
              {filteredMembers.slice(0, memberCount).map((member) => <Link key={member.id} to="/$username" params={{ username: member.username }} className="eth-home-member-card"><Avatar name={member.discord?.globalName ?? member.displayName} accent={member.accent} url={member.avatarUrl || member.discord?.avatarUrl} size="lg" /><div className="eth-home-member-card__info"><strong>{member.displayName}</strong><span>{member.username}</span><BadgeRow ids={member.badges} definitions={member.badgeDetails} max={4} compact /></div><ArrowUpRight className="eth-home-member-card__arrow size-4" /></Link>)}
            </div>
          ) : (
            <div className="eth-home-members__placeholder">
              <Users className="size-4" />
              <span>{memberSearch ? homepage.membersNoMatchLabel : homepage.membersEmptyLabel}</span>
              {!memberSearch && <span className="normal-case tracking-normal">{homepage.membersEmptyHint}</span>}
              {memberSearch && <button type="button" onClick={() => setMemberSearch('')} className="ml-2 border-b border-white/35 pb-0.5 text-white/75 transition hover:text-white">Clear search</button>}
            </div>
          )}
          {membersLoaded && filteredMembers.length > memberCount && <div data-members-load-more className="eth-home-members__more" />}
          {membersLoaded && members.length > 0 && <Link to="/members" className="eth-home-members__all">{homepage.membersViewAllLabel} <ArrowUpRight className="size-3.5" /></Link>}
        </div>
      </section>}
      <SiteFooter />
    </div>
  )
}
