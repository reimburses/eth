import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react'
import { EthMark } from '@/components/eth/logo'
import { MemberRow } from '@/components/eth/member-row'
import { SiteFooter } from '@/components/eth/site-footer'
import { SITE, type Member } from '@/lib/fixtures'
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
    <div className="relative min-h-svh overflow-clip bg-black text-white">
      <Main visible initialHomepage={homepage} initialExperience={experience} />
    </div>
  )
}
function Main({ visible, initialHomepage, initialExperience }: { visible: boolean; initialHomepage: HomepageSettings; initialExperience: ExperienceSettings }) {
  const [members, setMembers] = useState<Member[]>([])
  const roster = members.filter((member) => member.featured).slice(0, 5)
  const rosterRef = useRef<HTMLElement>(null)
  const [arcadeNav, setArcadeNav] = useState({ enabled: true, label: 'Arcade' })
  const [homepage] = useState<HomepageSettings>(initialHomepage)
  const [experience] = useState<ExperienceSettings>(initialExperience)
  const introRef = useRef<HTMLElement>(null)
  const [introProgress, setIntroProgress] = useState(0)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  useEffect(() => {
    let active = true
    fetch('/api/members', { cache: 'no-store' }).then((response) => { if (!response.ok) throw new Error('Could not load the community'); return response.json() as Promise<{ members?: Member[]; settings?: { arcade?: { enabled?: boolean; tabLabel?: string } } }> }).then((data) => { if (active) { setMembers(data.members ?? []); if (data.settings?.arcade) setArcadeNav({ enabled: data.settings.arcade.enabled !== false, label: data.settings.arcade.tabLabel || 'Arcade' }) } }).catch(() => {})
    return () => { active = false }
  }, [])

  useLayoutEffect(() => {
    const section = introRef.current
    if (!section || experience.enabled !== true || experience.portalEnabled === false) {
      return
    }
    const measure = () => {
      const rect = section.getBoundingClientRect()
      const travel = Math.max(1, section.offsetHeight - window.innerHeight)
      setIntroProgress(Math.max(0, Math.min(1, -rect.top / travel)))
    }
    // Measure synchronously before the first paint. This prevents restored scroll
    // positions from briefly rendering the closed portal over the completed page.
    measure()
    let frame = 0
    const update = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        measure()
      })
    }
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
     return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
       if (frame) window.cancelAnimationFrame(frame)
    }
  }, [experience.enabled, experience.portalEnabled, experience.scrollLength])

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
  const revealProgress = rawProgress * rawProgress * (3 - 2 * rawProgress)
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

  const letterScale = 1 + revealProgress * (experience.letterZoom - 1)
  // Crossfade the enlarged letter mask into one clean full-frame background.
  // Keeping the pattern and letter SVG out of the final frame prevents the mesh-like double image.
  const letterHandoffRaw = Math.max(0, Math.min(1, (revealProgress - 0.76) / 0.24))
  const letterHandoff = letterHandoffRaw * letterHandoffRaw * (3 - 2 * letterHandoffRaw)
  const letterBackground = experience.backgroundImage || cdn('/img/hero.png', 1600)

  return (
    <div className={cn('min-h-svh bg-black text-white transition-opacity duration-700 motion-reduce:transition-none', visible ? 'opacity-100' : 'opacity-0')}>
      {experience.enabled === true && experience.portalEnabled !== false && (
        <section ref={introRef} className="relative bg-black" style={{ height: `${100 + experience.scrollLength}svh` }} aria-label="Scroll to enter ETH">
          <div className="sticky top-0 h-svh overflow-hidden bg-black">
            {experience.mode === 'letter' ? (
              <div className="absolute inset-0 overflow-hidden bg-black">
                <img src={letterBackground} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: experience.backgroundPosition || 'center center', filter: `blur(${3.2 - letterHandoff * 2.05}px) brightness(${experience.backgroundBrightness / 100}) saturate(.92)`, opacity: letterHandoff, transform: `scale(${1.035 - letterHandoff * .015})`, transition: 'opacity 140ms linear' }} />
                <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 h-full w-full" style={{ opacity: 1 - letterHandoff, transform: `perspective(1400px) rotateX(${(1 - revealProgress) * 1.35}deg) scale(${letterScale})`, transformOrigin: `${experience.letterFocusX}% ${experience.letterFocusY}%`, willChange: 'transform, opacity', filter: 'drop-shadow(0 12px 20px rgba(0,0,0,.52))' }}>
                  <defs>
                    <mask id="eth-letter-mask">
                      <rect width="1600" height="900" fill="black" />
                      <text x="800" y="610" textAnchor="middle" textLength="1320" lengthAdjust="spacingAndGlyphs" fontFamily="Arial, Helvetica, sans-serif" fontSize="560" fontWeight="800" fill="white">ETH</text>
                    </mask>
                    <linearGradient id="eth-letter-wall" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#777b7b" />
                      <stop offset=".16" stopColor="#242829" />
                      <stop offset=".48" stopColor="#070909" />
                      <stop offset=".76" stopColor="#343a39" />
                      <stop offset="1" stopColor="#090b0b" />
                    </linearGradient>
                    <linearGradient id="eth-letter-rim" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#a5aaaa" stopOpacity=".62" />
                      <stop offset=".22" stopColor="#363c3c" stopOpacity=".82" />
                      <stop offset=".58" stopColor="#090b0b" />
                      <stop offset=".86" stopColor="#596160" stopOpacity=".7" />
                      <stop offset="1" stopColor="#111515" />
                    </linearGradient>
                    <linearGradient id="eth-letter-gloss" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#ffffff" stopOpacity=".18" />
                      <stop offset=".28" stopColor="#d9ffff" stopOpacity=".035" />
                      <stop offset=".58" stopColor="#ffffff" stopOpacity="0" />
                      <stop offset="1" stopColor="#d9ffff" stopOpacity=".09" />
                    </linearGradient>
                    <filter id="eth-letter-soft-glow" x="-30%" y="-30%" width="160%" height="160%">
                      <feGaussianBlur stdDeviation="15" />
                    </filter>
                  </defs>
                  {/* Deep, continuous extrusion: stacked faces create real visible sidewalls as the camera pushes in. */}
                  {Array.from({ length: 28 }, (_, index) => {
                    const depth = index + 1
                    return (
                      <text key={depth} x="800" y="610" textAnchor="middle" textLength="1320" lengthAdjust="spacingAndGlyphs" fontFamily="Arial, Helvetica, sans-serif" fontSize="560" fontWeight="800" fill="url(#eth-letter-wall)" stroke="#050707" strokeWidth="1.15" strokeLinejoin="round" transform={`translate(${depth * 1.55} ${depth * 1.9})`} opacity={.98 - depth * .008}>ETH</text>
                    )
                  })}
                  <text x="800" y="610" textAnchor="middle" textLength="1320" lengthAdjust="spacingAndGlyphs" fontFamily="Arial, Helvetica, sans-serif" fontSize="560" fontWeight="800" fill="none" stroke="#030505" strokeWidth="8" strokeLinejoin="round" transform="translate(2 3)" opacity={.95}>ETH</text>
                  <image href={letterBackground} x="0" y="0" width="1600" height="900" preserveAspectRatio="xMidYMid slice" mask="url(#eth-letter-mask)" style={{ filter: `blur(${(1 - revealProgress) * 1.8}px) brightness(${experience.backgroundBrightness / 100}) saturate(.88)` }} />
                  <rect width="1600" height="900" fill="url(#eth-letter-gloss)" mask="url(#eth-letter-mask)" />
                  <text x="800" y="610" textAnchor="middle" textLength="1320" lengthAdjust="spacingAndGlyphs" fontFamily="Arial, Helvetica, sans-serif" fontSize="560" fontWeight="800" fill="none" stroke="#080b0b" strokeWidth="7" strokeLinejoin="round" opacity={.92}>ETH</text>
                  <text x="800" y="610" textAnchor="middle" textLength="1320" lengthAdjust="spacingAndGlyphs" fontFamily="Arial, Helvetica, sans-serif" fontSize="560" fontWeight="800" fill="none" stroke="#8c9694" strokeWidth="2.5" strokeLinejoin="round" opacity={.42}>ETH</text>
                  <text x="800" y="610" textAnchor="middle" textLength="1320" lengthAdjust="spacingAndGlyphs" fontFamily="Arial, Helvetica, sans-serif" fontSize="560" fontWeight="800" fill="none" stroke="#d8eeee" strokeOpacity=".2" strokeWidth="1.1">ETH</text>
                </svg>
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
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between px-6 py-10 text-center">
              <div className="flex w-full items-center justify-between text-[10px] uppercase tracking-[.32em] text-white/45">{experience.showTopLabels ? <><span>{experience.previewTopLeft}</span><span>{(experience.previewTopRight || '').trim().toUpperCase() === 'EXPERIENCE PREVIEW' ? 'ETH NETWORK' : experience.previewTopRight}</span></> : <span />}</div>
              {experience.mode !== 'letter' && <div className="max-w-xl">
                <p className="text-[10px] uppercase tracking-[.35em] text-white/55">{experience.previewEyebrow || 'A PRIVATE NETWORK'}</p>
                <h1 className="mt-5 text-4xl font-semibold tracking-[-.06em] text-white sm:text-6xl">{experience.previewHeadline || 'Beyond the surface.'}</h1>
                <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/55">{experience.previewDescription || 'A cinematic space for identity, people, and the things they build.'}</p><p className="mt-5 text-[9px] uppercase tracking-[.24em] text-white/35">{experience.previewAction}</p>
              </div>}
              <div className="flex w-full items-center justify-between text-[10px] uppercase tracking-[.28em] text-white/65">{experience.showBottomLabels ? <><span className="flex items-center gap-3"><ArrowDown className={cn("size-4", (!experience.respectReducedMotion || !prefersReducedMotion) && "animate-bounce")} />{experience.scrollHint || experience.previewFooterLeft}</span><span className="text-white/35">{experience.previewFooterRight}</span></> : <span />}</div>
            </div>
            {experience.showProgress && <div className="pointer-events-none absolute inset-x-0 bottom-5 text-center font-mono text-[9px] tracking-[.25em] text-white/25">{String(Math.round(revealProgress * 100)).padStart(2, '0')}% / {experience.progressLabel}</div>}
          </div>
        </section>
      )}

      <header className="eth-site-header sticky top-0 z-50 mx-auto flex w-full items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-white/80" aria-label="ETH home">
          <EthMark className="size-4" /> ethereums.me
        </Link>
        <nav className="flex items-center gap-1 text-xs sm:gap-2 sm:text-sm" aria-label="Main">
          <Link to="/members" className="eth-nav-link">Members</Link>
          <Link to="/discover" className="eth-nav-link">Discover</Link>
          {arcadeNav.enabled && <Link to="/arcade" className="eth-nav-link">{arcadeNav.label}</Link>}
          <Link to="/login" className="eth-button eth-button-secondary ml-1">Sign in</Link>
        </nav>
      </header>

      <section className="eth-home-hero" aria-labelledby="eth-home-title">
        <div className="eth-home-hero__inner">
          <div className="eth-home-hero__main">
            <p className="eth-home-hero__eyebrow">A private corner of the internet <span className="text-white/30">/</span> est. by its members</p>
            <h1 id="eth-home-title" className={cn('eth-home-hero__title', visible && 'eth-rise')}>
              <EthMark />
              <span className="mr-[-0.08em]">{homepage.eyebrow || 'ETH'}</span>
            </h1>
            <p className="eth-home-hero__headline">{homepage.headline || SITE.tagline}</p>
            <p className="eth-home-hero__description">{homepage.description || SITE.supporting}</p>
            <div className="eth-home-hero__actions">
              <a href={homepage.primaryUrl || '/discover'} className="eth-button eth-button-primary">
                {homepage.primaryLabel || 'Discover'} <ArrowUpRight className="size-3.5" />
              </a>
              {homepage.showFeaturedMembers && roster.length > 0 && <button
                type="button"
                onClick={() => rosterRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="eth-button eth-button-secondary"
              >
                Meet the members
              </button>}
              <a href="https://discord.gg/Zgfnu3j4h" target="_blank" rel="noreferrer" className="eth-button eth-button-secondary">
                Discord <ArrowUpRight className="size-3.5" />
              </a>
            </div>
          </div>
          <aside className="eth-home-hero__side" aria-label="Inside ETH">
            <p className="eth-home-hero__side-label">A small index</p>
            <div className="eth-home-hero__index">
              <div className="eth-home-hero__index-item"><span>01</span><span>People, not metrics</span></div>
              <div className="eth-home-hero__index-item"><span>02</span><span>Profiles with personality</span></div>
              <div className="eth-home-hero__index-item"><span>03</span><span>Things made together</span></div>
            </div>
          </aside>
        </div>
        <div className="eth-home-hero__footer">
          <span>Invite only · Member built</span>
          {homepage.showCommunityStats && <span>{members.length.toString().padStart(2, '0')} people here</span>}
          {!homepage.showCommunityStats && <span>ethereums.me</span>}
        </div>
      </section>

      {homepage.showFeaturedMembers && roster.length > 0 && <section ref={rosterRef} className="min-h-[50vh] bg-black px-4 py-16 sm:px-6" aria-labelledby="roster-title">
        <div className="mx-auto max-w-2xl">
          <div className="mb-4 flex items-end justify-between px-1">
            <div>
              <h2 id="roster-title" className="text-sm font-medium text-white">Featured</h2>
              <p className="mt-1 text-xs text-white/45">People, projects, and the things they're building.</p>
            </div>
            <Link to="/members" className="flex items-center gap-1 text-xs text-white/55 transition-colors hover:text-white">
              All members <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </div>
          <div className="eth-roster divide-y divide-white/[0.07] rounded-xl border border-white/[0.09] bg-[#050505] p-1">
            {roster.map((m) => <MemberRow key={m.id} m={m} />)}
          </div>
        </div>
      </section>}
      <SiteFooter />
    </div>
  )
}
