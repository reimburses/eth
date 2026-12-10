import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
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
  const membersRef = useRef<HTMLElement>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [membersLoaded, setMembersLoaded] = useState(false)
  const [memberCount, setMemberCount] = useState(6)
  const [introProgress, setIntroProgress] = useState(0)
  const [isFirstVisitImpact] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      return experience.firstVisitImpact && window.localStorage.getItem('eth-intro-seen') !== '1'
    } catch {
      return false
    }
  })
  const impactSoundPlayedRef = useRef(false)
  const impactTriggeredRef = useRef(false)
  const impactLayerRef = useRef<HTMLDivElement>(null)
  const impactFlashRef = useRef<HTMLDivElement>(null)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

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

  useEffect(() => {
    const section = membersRef.current
    if (!section || membersLoaded) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setMembersLoaded(true)
      observer.disconnect()
      fetch('/api/members', { cache: 'no-store' })
        .then((response) => { if (!response.ok) throw new Error('Could not load members'); return response.json() as Promise<{ members: Member[] }> })
        .then((data) => setMembers(data.members))
        .catch(() => setMembers([]))
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 })
    observer.observe(section)
    return () => observer.disconnect()
  }, [membersLoaded])

  useEffect(() => {
    const target = membersRef.current?.querySelector('[data-members-load-more]')
    if (!target || memberCount >= members.length) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setMemberCount((count) => Math.min(count + 6, members.length))
    }, { rootMargin: '260px 0px', threshold: 0 })
    observer.observe(target)
    return () => observer.disconnect()
  }, [memberCount, members.length])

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
  const impactEnabled = isFirstVisitImpact && experience.firstVisitImpact
    && (!experience.respectReducedMotion || !prefersReducedMotion)
  const revealProgress = isFirstVisitImpact && experience.firstVisitImpact
    ? 1 - Math.pow(1 - easedProgress, 2.35)
    : easedProgress
  // Trigger once when the visitor starts entering. Web Animations starts the
  // punch directly on the compositor, even if a fast scroll skips progress values.
  useEffect(() => {
    if (!impactEnabled || rawProgress < 0.035 || impactTriggeredRef.current) return
    impactTriggeredRef.current = true
    impactLayerRef.current?.animate([
      { transform: 'translate3d(0,0,0) scale(1)' },
      { transform: 'translate3d(0,22px,0) scale(1.065)', offset: 0.34 },
      { transform: 'translate3d(0,-5px,0) scale(.995)', offset: 0.58 },
      { transform: 'translate3d(0,2px,0) scale(1.008)', offset: 0.76 },
      { transform: 'translate3d(0,0,0) scale(1)' },
    ], { duration: 820, easing: 'cubic-bezier(.18,.72,.22,1)' })
    impactFlashRef.current?.animate([
      { opacity: 0 },
      { opacity: 0.82, offset: 0.3 },
      { opacity: 0.24, offset: 0.52 },
      { opacity: 0.08, offset: 0.68 },
      { opacity: 0 },
    ], { duration: 820, easing: 'ease-out' })
  }, [impactEnabled, rawProgress])

  useEffect(() => {
    if (!isFirstVisitImpact || !experience.firstVisitImpact || prefersReducedMotion) return
    if (rawProgress >= 0.16 && !impactSoundPlayedRef.current) {
      impactSoundPlayedRef.current = true
      try {
        const AudioContextClass = window.AudioContext
        if (AudioContextClass) {
          const context = new AudioContextClass()
          const oscillator = context.createOscillator()
          const gain = context.createGain()
          const filter = context.createBiquadFilter()
          oscillator.type = 'sine'
          oscillator.frequency.setValueAtTime(78, context.currentTime)
          oscillator.frequency.exponentialRampToValueAtTime(34, context.currentTime + 0.22)
          filter.type = 'lowpass'
          filter.frequency.value = 150
          gain.gain.setValueAtTime(0.0001, context.currentTime)
          gain.gain.exponentialRampToValueAtTime(0.22, context.currentTime + 0.012)
          gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.34)
          oscillator.connect(filter)
          filter.connect(gain)
          gain.connect(context.destination)
          oscillator.start()
          oscillator.stop(context.currentTime + 0.36)
          oscillator.onended = () => { void context.close() }
          if (context.state === 'suspended') void context.resume()
        }
      } catch {
        // Audio is optional; the visual impact still works when playback is blocked.
      }
    }
    if (rawProgress >= 0.995) {
      try { window.localStorage.setItem('eth-intro-seen', '1') } catch { /* storage may be unavailable */ }
    }
  }, [rawProgress, experience.firstVisitImpact, prefersReducedMotion])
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
          <div ref={impactLayerRef} className="sticky top-0 z-10 h-svh overflow-hidden bg-black">
            {experience.mode === 'letter' ? (
              <div className="absolute inset-0 overflow-hidden bg-black">
                {letterBackground && <img src={letterBackground} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: experience.backgroundPosition || 'center center', filter: `blur(${letterHandoff * 0.35}px) brightness(${experience.backgroundBrightness / 100}) saturate(.96)`, opacity: letterHandoff, transform: `scale(${1.035 - letterHandoff * .015})` }} /> }
                <LetterDive background={letterBackground} brightness={experience.backgroundBrightness} progress={revealProgress} zoom={experience.letterZoom} focusX={experience.letterFocusX} focusY={experience.letterFocusY} depth={experience.letterDepth} />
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
            <div ref={impactFlashRef} className="eth-first-visit-impact-flash pointer-events-none absolute inset-0 z-40" aria-hidden="true" />
            {experience.mode === 'letter' && <div className="eth-intro-exit-blur pointer-events-none absolute inset-0" aria-hidden="true" style={{ opacity: exitBlur, backdropFilter: `blur(${exitBlur * 24}px) saturate(${100 + exitBlur * 8}%)`, WebkitBackdropFilter: `blur(${exitBlur * 24}px) saturate(${100 + exitBlur * 8}%)` }} />}
          </div>
        </section>
      )}



      <header className="eth-site-header sticky top-0 z-50 mx-auto flex w-full items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-white/80" aria-label="ETH home">
          <EthMark className="size-4" /> {homepage.siteBrandLabel}
        </Link>
        <nav className="flex items-center gap-1 text-xs sm:gap-2 sm:text-sm" aria-label="Main">
          {homepage.navMembersLabel && <a href="#homepage-members" className="eth-nav-link">{homepage.navMembersLabel}</a>}
          {homepage.navDiscordLabel && <a href={discordInviteUrl} target="_blank" rel="noreferrer" className="eth-nav-link">{homepage.navDiscordLabel}</a>}
          {homepage.navSignInLabel && <Link to="/login" className="eth-button eth-button-secondary ml-1">{homepage.navSignInLabel}</Link>}
        </nav>
      </header>
      <section className="eth-home-hero eth-home-hero--minimal" aria-labelledby="eth-home-title">
        <div className="eth-home-hero__inner">
          <div className="eth-home-hero__main">
            <h1 id="eth-home-title" className={cn('eth-home-hero__title', visible && 'eth-rise')}>
              <EthMark />
              {homepage.eyebrow && <span className="mr-[-0.08em]">{homepage.eyebrow}</span>}
            </h1>
            {homepage.headline && <p className="eth-home-hero__headline">{homepage.headline}</p>}
            {homepage.description && <p className="eth-home-hero__description">{homepage.description}</p>}
            {homepage.primaryLabel && <div className="eth-home-hero__actions">
              <a href={homepage.primaryUrl || 'https://discord.gg/eths'} target={homepage.primaryUrl?.startsWith('https://') ? '_blank' : undefined} rel={homepage.primaryUrl?.startsWith('https://') ? 'noreferrer' : undefined} className="eth-button eth-button-primary">
                {homepage.primaryLabel} <ArrowUpRight className="size-3.5" />
              </a>
            </div>}
          </div>
        </div>
      </section>
      <section id="homepage-members" ref={membersRef} className="eth-home-members scroll-mt-24" aria-labelledby="homepage-members-title">
        <div className="eth-home-members__inner">
          <div className="eth-home-members__heading">
            <div><p className="eth-home-members__eyebrow">THE NETWORK / PEOPLE</p><h2 id="homepage-members-title">Members</h2><p className="eth-home-members__description">The people behind ETH.</p></div>
            <span className="eth-home-members__count">{membersLoaded ? members.length : '—'} MEMBERS</span>
          </div>
          {!membersLoaded ? <div className="eth-home-members__placeholder"><span />Members appear as you enter the directory.</div> : members.length ? (
            <div className="eth-home-members__grid">
              {members.slice(0, memberCount).map((member) => <Link key={member.id} to="/$username" params={{ username: member.username }} className="eth-home-member-card"><Avatar name={member.discord?.globalName ?? member.displayName} accent={member.accent} url={member.avatarUrl || member.discord?.avatarUrl} size="lg" /><div className="eth-home-member-card__info"><strong>{member.displayName}</strong><span>{member.username}</span><BadgeRow ids={member.badges} definitions={member.badgeDetails} max={4} compact /></div><ArrowUpRight className="eth-home-member-card__arrow size-4" /></Link>)}
            </div>
          ) : <div className="eth-home-members__placeholder"><Users className="size-4" />No members to display.</div>}
          {members.length > memberCount && <div data-members-load-more className="eth-home-members__more" />}
          <Link to="/members" className="eth-home-members__all">VIEW ALL MEMBERS <ArrowUpRight className="size-3.5" /></Link>
        </div>
      </section>
      <SiteFooter />
    </div>
  )
}
