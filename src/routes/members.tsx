import { useEffect, useMemo, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Search, X, ArrowUpRight, Users, ChevronDown } from 'lucide-react'
import { SiteHeader } from '@/components/eth/site-header'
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
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [debounced, setDebounced] = useState('')
  const [badge, setBadge] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>('recent')
  const [copy, setCopy] = useState<HomepageSettings | null>(null)

  useEffect(() => { getHomepageSettings().then(setCopy).catch(() => undefined) }, [])

  useEffect(() => {
    let active = true

    const load = async () => {
      try {
        const response = await fetch('/api/members', { cache: 'no-store' })
        if (!response.ok) throw new Error('Could not load members')
        const data = await response.json() as { members: Member[]; badgeDefinitions?: { id: string; name: string; description: string; color: string }[] }
        if (active) {
          setMembers(data.members)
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
  }, [])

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
      <SiteHeader />

      <main className="mx-auto w-full max-w-[1180px] flex-1 px-4 pb-10 pt-5 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-center justify-between pb-2">
          <h1 className="text-xl font-medium tracking-tight">{copy?.membersTitle ?? "Members"}</h1>
          <span className="text-xs tabular-nums text-text-3">{members.length}</span>
        </div>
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
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-28 animate-pulse rounded-2xl border border-border bg-white/[0.02]" />
            ))}
          </div>
        ) : results.length ? (
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((m) => (
              <Link
                key={m.id}
                to="/$username"
                params={{ username: m.username }}
                className="group relative flex min-h-[112px] flex-col rounded-2xl border border-white/[0.085] bg-white/[0.025] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,.035)] backdrop-blur-xl transition duration-200 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.045] focus-visible:outline-2 focus-visible:outline-ring"
              >
                <div className="flex items-start gap-3">
                  <div className="relative shrink-0">
                    <Avatar
                      name={m.discord?.globalName ?? m.displayName}
                      accent={m.accent}
                      url={m.avatarUrl || m.discord?.avatarUrl}
                      size="lg"
                    />
                    {m.discord?.presenceStatus && m.discord.presenceStatus !== 'unknown' && <span className={cn('absolute -bottom-0.5 -right-0.5 size-3 rounded-full border-2 border-background', presenceColor(m.discord.presenceStatus))} title={m.discord.presenceStatus} /> }
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold tracking-tight group-hover:text-white">
                        {m.displayName}
                      </p>
                      <ArrowUpRight className="size-3.5 shrink-0 text-text-3 opacity-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </div>
                    <p className="mt-1 truncate font-mono text-[11px] text-text-3">@{m.username}</p>
                    {m.bio && <p className="mt-2 truncate text-[11px] text-text-2">{m.bio}</p>}
                  </div>
                </div>

                <div className="mt-auto flex min-h-6 items-end justify-between gap-2 pt-2">
                  <BadgeRow ids={m.badges} definitions={m.badgeDetails} max={4} compact />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-white/[0.02] px-6 py-12 text-center">
            <Users className="mx-auto size-6 text-text-3" />
            <p className="mt-4 text-sm">
              {q || badge ? (copy?.membersNoMatchLabel ?? 'No members match those filters.') : (copy?.membersEmptyLabel ?? 'No members yet.')}
            </p>
            <p className="mt-1 text-xs text-text-3">{copy?.membersEmptyHint ?? 'Try another search or clear the selected filters.'}</p>
            {(q || badge) && (
              <button
                type="button"
                onClick={() => { setQ(''); setBadge(null) }}
                className="mt-4 text-xs text-text-2 underline underline-offset-4 hover:text-foreground"
              >
                Clear filters
              </button>
            )}
          </div>
        )}


      </main>

      <SiteFooter />
    </div>
  )
}
