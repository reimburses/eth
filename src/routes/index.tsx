import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { EthMark } from '@/components/eth/logo'
import { LetterDive } from '@/components/eth/letter-dive'
import { LetterDiveChrome } from '@/components/eth/letter-dive-chrome'
import { SiteFooter } from '@/components/eth/site-footer'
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
  const [introProgress, setIntroProgress] = useState(0)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  useLayoutEffect(() => {
    const section = introRef.current
    if (!section || experience.enabled !== true || experience.portalEnabled === false) {
      return
    }
    const measure = () => {
      const rect = section.getBoundingClientRect()
      const sectionTop = rect.top + window.scrollY
      const travel = Math.max(1, section.offsetHeight - window.innerHeight)
      const scrolled = window.scrollY - sectionTop
      setIntroProgress(Math.max(0, Math.min(1, scrolled / travel)))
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
    window.addEventListener('scroll', update, { passive: true, capture: true })
    window.addEventListener('resize', update)
     return () => {
      window.removeEventListener('scroll', update, true)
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

  // Crossfade the enlarged letter mask into one clean full-frame background.
  // Keeping the pattern and letter SVG out of the final frame prevents the mesh-like double image.
  const letterHandoffRaw = Math.max(0, Math.min(1, (revealProgress - 0.82) / 0.18))
  const letterHandoff = letterHandoffRaw * letterHandoffRaw * (3 - 2 * letterHandoffRaw)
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
          <div className="sticky top-0 z-10 h-svh overflow-hidden bg-black">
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
          </div>
        </section>
      )}

      {experience.enabled === true && experience.portalEnabled !== false && (
        <section className="eth-glass-handoff relative isolate flex min-h-[82svh] items-center justify-center overflow-hidden bg-[#030303] px-6 py-24" aria-label="ETH transition">
          <div className="eth-glass-handoff__backdrop absolute inset-[-8%] -z-20 scale-110 bg-cover bg-center opacity-35 blur-[34px]" style={{ backgroundImage: experience.backgroundImage ? `url("${experience.backgroundImage}")` : 'radial-gradient(ellipse at 50% 45%, rgba(190,210,220,.18), transparent 52%), radial-gradient(ellipse at 18% 80%, rgba(120,145,155,.12), transparent 35%)' }} />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,.48),rgba(0,0,0,.2)_45%,rgba(0,0,0,.78))]" />
          <div className="pointer-events-none absolute inset-0 -z-10" style={{ backdropFilter: 'blur(18px) saturate(115%)', WebkitBackdropFilter: 'blur(18px) saturate(115%)' }} />
          <div className="eth-glass-handoff__panel relative w-full max-w-2xl overflow-hidden rounded-[28px] border border-white/[.13] bg-white/[.045] px-8 py-14 text-center shadow-[0_30px_120px_rgba(0,0,0,.42),inset_0_1px_0_rgba(255,255,255,.12)] backdrop-blur-2xl sm:px-16 sm:py-20">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,255,255,.10),transparent_58%)]" />
            <div className="relative mx-auto flex size-12 items-center justify-center rounded-2xl border border-white/[.16] bg-white/[.055] shadow-[inset_0_1px_0_rgba(255,255,255,.12)]">
              <EthMark className="size-5 text-white/90" />
            </div>
            <p className="relative mt-8 text-[9px] font-medium uppercase tracking-[.38em] text-white/40">ETH / PRIVATE NETWORK</p>
            <div className="relative mx-auto mt-7 h-px w-20 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
            <p className="relative mt-7 text-[10px] uppercase tracking-[.3em] text-white/55">Beyond the surface.</p>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-9 flex justify-center">
            <span className="text-[9px] uppercase tracking-[.28em] text-white/25">Continue</span>
          </div>
        </section>
      )}

      <header className="eth-site-header sticky top-0 z-50 mx-auto flex w-full items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-white/80" aria-label="ETH home">
          <EthMark className="size-4" /> {homepage.siteBrandLabel}
        </Link>
        <nav className="flex items-center gap-1 text-xs sm:gap-2 sm:text-sm" aria-label="Main">
          {homepage.navMembersLabel && <Link to="/members" className="eth-nav-link">{homepage.navMembersLabel}</Link>}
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
      <SiteFooter />
    </div>
  )
}
