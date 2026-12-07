import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react'
import { EthMark } from '@/components/eth/logo'
import { MemberRow } from '@/components/eth/member-row'
import { SiteFooter } from '@/components/eth/site-footer'
import { SITE, type Member } from '@/lib/fixtures'
import { getHomepageSettings, type HomepageSettings } from '@/lib/homepage.functions'
import { cdn, srcSet } from '@/lib/img'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/')({
  loader: () => getHomepageSettings(),
  component: Home,
})

function Home() {
  const homepage = Route.useLoaderData()
  return (
    <div className="relative min-h-svh overflow-clip bg-black text-white">
      <Main visible initialHomepage={homepage} />
    </div>
  )
}
function Main({ visible, initialHomepage }: { visible: boolean; initialHomepage: HomepageSettings }) {
  const [members, setMembers] = useState<Member[]>([])
  const roster = members.filter((member) => member.featured).slice(0, 5)
  const rosterRef = useRef<HTMLElement>(null)
  const [arcadeNav, setArcadeNav] = useState({ enabled: true, label: 'Arcade' })
  const [homepage] = useState<HomepageSettings>(initialHomepage)
  const [experience, setExperience] = useState<{ enabled?: boolean; portalEnabled?: boolean; portalShape?: string; portalColor?: string; backgroundImage?: string; backgroundColor?: string; backgroundPosition?: string; previewTopLeft?: string; previewEyebrow?: string; previewHeadline?: string; previewDescription?: string; previewFooterLeft?: string }>({})
  const introRef = useRef<HTMLElement>(null)
  const [introProgress, setIntroProgress] = useState(0)
  useEffect(() => {
    let active = true
    fetch('/api/members', { cache: 'no-store' }).then((response) => { if (!response.ok) throw new Error('Could not load the community'); return response.json() as Promise<{ members?: Member[]; settings?: { homepage?: HomepageSettings; experience?: typeof experience; arcade?: { enabled?: boolean; tabLabel?: string } } }> }).then((data) => { if (active) { setMembers(data.members ?? []); if (data.settings?.experience) setExperience(data.settings.experience); if (data.settings?.arcade) setArcadeNav({ enabled: data.settings.arcade.enabled !== false, label: data.settings.arcade.tabLabel || 'Arcade' }) } }).catch(() => {})
    return () => { active = false }
  }, [])

  useEffect(() => {
    const section = introRef.current
    if (!section || experience.enabled !== true || experience.portalEnabled === false) return
    let frame = 0
    const update = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        const rect = section.getBoundingClientRect()
        const travel = Math.max(1, section.offsetHeight - window.innerHeight)
        setIntroProgress(Math.max(0, Math.min(1, -rect.top / travel)))
      })
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [experience.enabled, experience.portalEnabled])

  const revealProgress = Math.max(0, Math.min(1, introProgress))
  const portalClip = revealProgress >= 0.99 ? 'inset(0)' : experience.portalShape === 'circle'
    ? `circle(${8 + revealProgress * 145}% at 50% 50%)`
    : experience.portalShape === 'diamond'
      ? `polygon(50% ${50 - revealProgress * 90}%, ${50 + revealProgress * 90}% 50%, 50% ${50 + revealProgress * 90}%, ${50 - revealProgress * 90}% 50%)`
      : `polygon(${50 - revealProgress * 90}% ${50 - revealProgress * 90}%, ${50 + revealProgress * 90}% ${50 - revealProgress * 90}%, ${50 + revealProgress * 90}% ${50 + revealProgress * 90}%, ${50 - revealProgress * 90}% ${50 + revealProgress * 90}%)`

  return (
    <div className={cn('min-h-svh bg-black text-white transition-opacity duration-700 motion-reduce:transition-none', visible ? 'opacity-100' : 'opacity-0')}>
      {experience.enabled === true && experience.portalEnabled !== false && (
        <section ref={introRef} className="relative h-[185svh] bg-black" aria-label="Scroll to enter ETH">
          <div className="sticky top-0 h-svh overflow-hidden bg-black">
            <div className="absolute inset-0" style={{ backgroundColor: experience.portalColor || experience.backgroundColor || "#030405" }} />
            <div className="absolute inset-0 transition-[clip-path] duration-100 ease-linear motion-reduce:transition-none" style={{ clipPath: portalClip, backgroundColor: '#030405' }}>
              <img src={experience.backgroundImage || cdn('/img/hero.png', 1600)} srcSet={experience.backgroundImage ? undefined : srcSet('/img/hero.png', [800, 1200, 1600, 2400])} sizes="100vw" alt="" style={{ objectPosition: experience.backgroundPosition || 'center center', backgroundColor: experience.backgroundColor || '#030405' }} className="h-full w-full object-cover brightness-[0.38] saturate-[0.7]" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/20 to-black/70" />
            </div>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between px-6 py-10 text-center">
              <p className="text-[10px] uppercase tracking-[.32em] text-white/45">{experience.previewTopLeft || 'ETH / PRIVATE NETWORK'}</p>
              <div className="max-w-xl">
                <p className="text-[10px] uppercase tracking-[.35em] text-white/55">{experience.previewEyebrow || 'A PRIVATE NETWORK'}</p>
                <h1 className="mt-5 text-4xl font-semibold tracking-[-.06em] text-white sm:text-6xl">{experience.previewHeadline || 'Beyond the surface.'}</h1>
                <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/55">{experience.previewDescription || 'A cinematic space for identity, people, and the things they build.'}</p>
              </div>
              <div className="flex items-center gap-3 text-[10px] uppercase tracking-[.28em] text-white/65">
                <ArrowDown className="size-4 animate-bounce" />
                <span>{experience.previewFooterLeft || 'SCROLL TO ENTER'}</span>
              </div>
            </div>
            <div className="pointer-events-none absolute inset-x-0 bottom-5 text-center font-mono text-[9px] tracking-[.25em] text-white/25">{String(Math.round(revealProgress * 100)).padStart(2, '0')}% / KEEP SCROLLING</div>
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
              <EthMark aria-hidden="true" />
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

      {homepage.showFeaturedMembers && roster.length > 0 && <button
              type="button"
              onClick={() => rosterRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="eth-button eth-button-secondary"
            >
              Members
            </button>}
            <a href="https://discord.gg/Zgfnu3j4h" target="_blank" rel="noreferrer" className="eth-button eth-button-secondary">
              Discord <ArrowUpRight className="size-3.5" />
            </a>
          </div>
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-content items-center justify-between border-t border-white/[0.08] px-4 py-5 text-[10px] uppercase tracking-[0.18em] text-white/40 sm:px-6">
          <span>Invite only</span>
          {homepage.showCommunityStats && <span className="font-mono tracking-normal">{members.length} members</span>}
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
