import { useEffect, useMemo, useRef, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Search, X, ArrowUpRight, Users, ChevronDown, ArrowDown } from 'lucide-react'
import { EthMark } from '@/components/eth/logo'
import { SiteFooter } from '@/components/eth/site-footer'
import { Avatar } from '@/components/eth/avatar'
import { BadgeRow } from '@/components/eth/badges'
import { type BadgeDef, type Member } from '@/lib/fixtures'
import { cn } from '@/lib/utils'
import { getHomepageSettings, type HomepageSettings } from '@/lib/homepage.functions'

export const Route = createFileRoute('/members')({
  head: () => ({ meta: [{ title: 'Members · ETH' }] }),
  component: MembersPage,
})

const sorts = [
  { id: 'recent', label: 'membersSortRecentLabel' },
  { id: 'views', label: 'membersSortViewsLabel' },
  { id: 'likes', label: 'membersSortLikesLabel' },
  { id: 'alpha', label: 'membersSortAlphaLabel' },
] as const

type Sort = (typeof sorts)[number]['id']

function presenceColor(status?: string) {
  if (status === 'online') return 'bg-emerald-400'
  if (status === 'idle') return 'bg-amber-300'
  if (status === 'dnd') return 'bg-rose-400'
  return 'bg-white/20'
}

function MembersPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [badgeDefinitions, setBadgeDefinitions] = useState<BadgeDef[]>([])
  const [loading, setLoading] = useState(false)
  const [shouldLoad, setShouldLoad] = useState(false)
  const [visibleCount, setVisibleCount] = useState(9)
  const hasLoadedRef = useRef(false)
  const directoryRef = useRef<HTMLElement>(null)
  const loadMoreRef = useRef<HTMLDivElement>(null)
  const [q, setQ] = useState('')
  const [debounced, setDebounced] = useState('')
  const [badge, setBadge] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>('recent')
  const [copy, setCopy] = useState<HomepageSettings | null>(null)

  useEffect(() => { getHomepageSettings().then(setCopy).catch(() => undefined) }, [])

  // Keep /api/members available, but only request its data as the visitor
  // scrolls toward the directory section.
  useEffect(() => {
    const target = directoryRef.current
    if (!target || shouldLoad) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setShouldLoad(true)
        observer.disconnect()
      }
    }, { rootMargin: '560px 0px', threshold: 0 })
    observer.observe(target)
    useEffect(() => {
    setVisibleCount(9)
  }, [debounced, badge, sort])

  useEffect(() => {
    const target = loadMoreRef.current
    if (!shouldLoad || !target || visibleCount >= results.length) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setVisibleCount((count) => Math.min(count + 9, results.length))
    }, { rootMargin: '420px 0px', threshold: 0 })
    observer.observe(target)
    return () => observer.disconnect()
  }, [shouldLoad, visibleCount, results.length])

  return () => observer.disconnect()
  }, [shouldLoad])

  useEffect(() => {
    if (!shouldLoad) return
    let active = true
    const load = async () => {
      if (active && !hasLoadedRef.current) setLoading(true)
      try {
        const response = await fetch('/api/members', { cache: 'no-store' })
        if (!response.ok) throw new Error('Could not load members')
        const data = await response.json() as { members: Member[]; badgeDefinitions?: { id: string; name: string; description: string; color: string }[] }
        if (active) {
          setMembers(data.members)
          hasLoadedRef.current = true
          setBadgeDefinitions((data.badgeDefinitions ?? []).map((item) => ({ id: item.id, name: item.name, tooltip: item.description, color: item.color, category: item.name })))
        }
      } catch {
        if (active) setMembers([])
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    const interval = window.setInterval(() => void load(), 30_000)
    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [shouldLoad])

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(q.trim().toLowerCase()), 180)
    return () => window.clearTimeout(timer)
  }, [q])

  const results = useMemo(() => {
    let list = members

    if (debounced) {
      list = list.filter((m) => {
        const badgeText = m.badges.map((id) => {
          const item = badgeDefinitions.find((definition) => definition.id === id)
          return `${item?.name ?? ''} ${item?.id ?? ''} ${item?.color ?? ''}`
        }).join(' ')

        const searchable = [
          m.username,
          m.discord?.username ?? '',
          m.discord?.globalName ?? '',
          m.displayName,
          m.bio,
          m.accent,
          badgeText,
        ].join(' ').toLowerCase()

        return searchable.includes(debounced)
      })
    }

    if (badge) list = list.filter((m) => m.badges.includes(badge))

    return [...list].sort((a, b) =>
      sort === 'views' ? b.stats.views - a.stats.views
        : sort === 'likes' ? b.stats.likes - a.stats.likes
          : sort === 'alpha' ? a.username.localeCompare(b.username)
            : b.joined.localeCompare(a.joined),
    )
  }, [members, badgeDefinitions, debounced, badge, sort])


  return (
    <div className="eth-page-members flex min-h-svh flex-col bg-background">
      <header className="eth-members-header sticky top-0 z-50">
        <div className="eth-members-header__inner">
          <Link to="/" className="eth-members-brand" aria-label="ETH home"><EthMark className="size-4" /><span>{copy?.siteBrandLabel ?? 'ethereums.me'}</span></Link>
          <nav aria-label="Public navigation">
            <a href="#directory">{copy?.navMembersLabel ?? 'Members'}</a>
            <Link to="/terms">{copy?.footerTermsLabel ?? 'Terms'}</Link>
            <Link to="/privacy">{copy?.footerPrivacyLabel ?? 'Privacy'}</Link>
            <a href="https://discord.gg/eths" target="_blank" rel="noreferrer">{copy?.navDiscordLabel ?? 'Discord'}</a>
            <Link to="/login" className="eth-members-signin">{copy?.navSignInLabel ?? 'Sign in'}</Link>
          </nav>
        </div>
      </header>

      <section className="eth-members-intro" aria-labelledby="eth-members-title">
        <div className="eth-members-intro__content">
          <p className="eth-members-kicker">ETH / NETWORK</p>
          <h1 id="eth-members-title">{copy?.membersTitle ?? 'Members'}</h1>
          <p className="eth-members-intro__description">The people behind the network.</p>
          <a className="eth-members-scroll" href="#directory"><span>SCROLL TO EXPLORE</span><ArrowDown className="size-3.5" /></a>
        </div>
        <div className="eth-members-intro__index" aria-hidden="true">01 / MEMBERS</div>
      </section>

      <main id="directory" ref={directoryRef} className="mx-auto w-full max-w-[1180px] flex-1 scroll-mt-24 px-4 pb-10 pt-16 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-center justify-between pb-2">
          <div><p className="eth-members-kicker">THE NETWORK</p><h2 className="text-2xl font-medium tracking-tight">{copy?.membersTitle ?? 'Members'}</h2></div>
          <span className="text-xs tabular-nums text-text-3">{shouldLoad ? members.length : '—'}</span>
        </div>
        {!shouldLoad ? (
          <div className="eth-members-deferred"><span className="eth-members-deferred__line" /><span>Scroll to load members</span></div>
        ) : (
        <>
        {/* Search and filters */}
        <section className="mb-5">
          <div className="flex flex-col gap-3 lg:flex-row">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search members</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-text-3" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={copy?.membersSearchPlaceholder ?? "Search members"}
                className="h-10 w-full rounded-full border border-white/10 bg-white/[0.035] pl-11 pr-11 text-sm outline-none transition placeholder:text-text-3 focus:border-white/25 focus:bg-white/[0.045]"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ('')}
                  aria-label="Clear search"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-3 hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </label>

            <label className="flex h-10 items-center gap-3 rounded-full border border-white/10 bg-white/[0.035] px-4 text-xs text-text-3 lg:w-[210px]">
              <span className="shrink-0">{copy?.membersBadgeLabel ?? "Badge"}</span>
              <span className="h-4 w-px bg-border" />
              <select
                value={badge ?? ''}
                onChange={(e) => setBadge(e.target.value || null)}
                className="min-w-0 flex-1 appearance-none bg-transparent text-right text-xs text-foreground outline-none"
                aria-label="Filter by badge"
              >
                <option value="">{copy?.membersAllBadgesLabel ?? "All badges"}</option>
                {badgeDefinitions.filter((item) => item.id !== 'owner').map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
              <ChevronDown className="size-3.5 shrink-0" />
            </label>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {sorts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSort(item.id)}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[11px] transition',
                    sort === item.id
                      ? 'bg-white/[0.11] text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,.08)]'
                      : 'text-text-3 hover:bg-white/[0.04] hover:text-text-2',
                  )}
                >
                  {(copy?.[item.label as keyof HomepageSettings] as string | undefined) ?? item.label}
                </button>
              ))}
            </div>
            <p className="font-mono text-[10px] uppercase tracking-wider text-text-3">
              {results.length} / {members.length} {copy?.membersResultsLabel ?? "listed"}
            </p>
          </div>
        </section>

        {/* Member cards */}
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Loading members">
            <span className="sr-only">Loading members…</span>
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="eth-member-skeleton aspect-[1.42/1] rounded-[24px] border border-white/[0.08] bg-white/[0.02]" />
            ))}
          </div>
        ) : results.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {results.slice(0, visibleCount).map((m, index) => (
              <Link
                key={m.id}
                to="/$username"
                params={{ username: m.username }}
                style={{ animationDelay: `${Math.min(index, 10) * 42}ms` }}
                className="eth-member-card eth-member-card--arrive group relative flex min-h-[250px] flex-col justify-end overflow-hidden rounded-[24px] border border-white/[0.09] p-6 transition duration-300 focus-visible:outline-2 focus-visible:outline-ring sm:min-h-[280px]"
              >
                <div className="relative z-10 mb-5 flex items-end justify-between">
                  <div className="relative">
                    <Avatar name={m.discord?.globalName ?? m.displayName} accent={m.accent} url={m.avatarUrl || m.discord?.avatarUrl} size="xl" className="eth-member-card__avatar" />
                    <span className={cn("absolute -bottom-1 -right-1 size-[18px] rounded-full border-[5px] border-[#090909]", presenceColor(m.discord?.presenceStatus))} title={m.discord?.presenceStatus && m.discord.presenceStatus !== "unknown" ? m.discord.presenceStatus : "Presence unavailable"} />
                  </div>
                  <ArrowUpRight className="mb-1 size-4 text-white/35 opacity-0 transition duration-200 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:opacity-100" />
                </div>
                <div className="relative z-10 min-w-0">
                  <p className="truncate text-[23px] font-semibold leading-tight tracking-[-0.035em] text-white/95 transition-colors group-hover:text-white">{m.displayName}</p>
                  <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5">
                    <span className="max-w-full truncate text-[14px] tracking-tight text-white/65">{m.username}</span>
                    <BadgeRow ids={m.badges} definitions={m.badgeDetails} max={6} compact className="gap-1" />
                  </div>
                  {m.bio && <p className="mt-2 max-w-[34ch] truncate text-xs text-white/40">{m.bio}</p>}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] px-6 py-12 text-center backdrop-blur-xl">
            <Users className="mx-auto size-6 text-text-3" />
            <p className="mt-4 text-sm">{q || badge ? (copy?.membersNoMatchLabel ?? "No members match those filters.") : (copy?.membersEmptyLabel ?? "No members yet.")}</p>
            <p className="mt-1 text-xs text-text-3">{copy?.membersEmptyHint ?? "Try another search or clear the selected filters."}</p>
            {(q || badge) && <button type="button" onClick={() => { setQ(""); setBadge(null) }} className="mt-4 text-xs text-text-2 underline underline-offset-4 hover:text-foreground">Clear filters</button>}
          </div>
        )}
        {results.length > visibleCount && <div ref={loadMoreRef} className="eth-members-load-more" aria-hidden="true"><span /></div>}
        </>
        )}

      </main>

      <SiteFooter />
    </div>
  )
}
