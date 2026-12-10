import { useEffect, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Bell, Menu, Command, Search, X, ArrowRight, ChevronDown, Compass, Bookmark, Users } from 'lucide-react'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { EthMark } from './logo'
import { cn } from '@/lib/utils'
import { getHomepageSettings, type HomepageSettings } from '@/lib/homepage.functions'

const navGroups = [
  { label: 'Explore', icon: Compass, items: [{ to: '/discover', label: 'Discover' }, { to: '/toolkit', label: 'Toolkit' }, { to: '/communities', label: 'Communities' }, { to: '/arcade', label: 'Arcade', arcadeOnly: true }] },
  { label: 'Library', icon: Bookmark, items: [{ to: '/saved', label: 'Saved' }, { to: '/highlights', label: 'Highlights' }, { to: '/recent', label: 'Recent' }] },
  { label: 'Social', icon: Users, items: [{ to: '/social', label: 'Social' }, { to: '/feed', label: 'Feed' }] },
] as const

const discordInvite = 'https://discord.gg/eths'

function NotificationsLink({ mobile = false }: { mobile?: boolean }) {
  const [unread, setUnread] = useState(0)
  useEffect(() => {
    let active = true
    const read = () => setUnread(0)
    window.addEventListener('eth:notifications-read', read)
    fetch('/api/community/notifications', { cache: 'no-store' })
      .then(async response => response.ok ? await response.json() as { unreadCount?: number } : null)
      .then(data => { if (active && data) setUnread(data.unreadCount ?? 0) })
      .catch(() => undefined)
    return () => {
      active = false
      window.removeEventListener('eth:notifications-read', read)
    }
  }, [])
  return (
    <Link to="/notifications" className={mobile ? "inline-flex items-center gap-2 rounded-md px-3 py-2 text-text-2 hover:bg-white/5 hover:text-foreground" : "inline-flex items-center gap-2 rounded-md px-3 py-2 text-text-2 hover:bg-white/5 hover:text-foreground"}>
      <Bell className="size-3.5" /> Notifications
      {unread > 0 && <span className="rounded-full bg-[#758DEB] px-1.5 py-0.5 font-mono text-[9px] leading-none text-white">{unread > 99 ? '99+' : unread}</span>}
    </Link>
  )
}

export function SiteHeader({ transparent }: { transparent?: boolean }) {
  const navigate = useNavigate()
  const [authenticated, setAuthenticated] = useState(false)
  const [copy, setCopy] = useState<HomepageSettings | null>(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [paletteQuery, setPaletteQuery] = useState('')
  const commands = [
    { label: 'Home', detail: 'ETH homepage', to: '/' },
    { label: 'Discover', detail: 'Find profiles and creators', to: '/discover' },
    { label: 'Members', detail: 'Browse the member directory', to: '/members' },
    { label: 'Social', detail: 'Posts, stories and messages', to: '/social' },
    { label: 'Following feed', detail: 'Updates from people you follow', to: '/feed' },
    { label: 'Communities', detail: 'Explore channels and groups', to: '/communities' },
    { label: 'Arcade', detail: 'Games and demo credits', to: '/arcade' },
    { label: 'Saved posts', detail: 'Your private reading list', to: '/saved' },
    { label: 'Story highlights', detail: 'Your saved story collections', to: '/highlights' },
    { label: 'Recently viewed', detail: 'Profiles you opened recently', to: '/recent' },
    { label: 'Notifications', detail: 'Mentions and account activity', to: '/notifications' },
    { label: 'Settings', detail: 'Privacy, profile and notifications', to: '/settings' },
    { label: 'Profile editor', detail: 'Customize your ETH profile', to: '/editor' },
    { label: 'Owner dashboard', detail: 'Platform administration', to: '/owner' },
  ]
  const filteredCommands = commands.filter(command => (command.label + ' ' + command.detail).toLowerCase().includes(paletteQuery.trim().toLowerCase()))
  useEffect(() => {
    let active = true
    getHomepageSettings().then(value => { if (active) setCopy(value) }).catch(() => undefined)
    fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' }).then(response => { if (active) setAuthenticated(response.ok) }).catch(() => { if (active) setAuthenticated(false) })
    return () => { active = false }
  }, [])
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setPaletteOpen(true) }
      if (event.key === 'Escape') setPaletteOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
  const openCommand = (to: string) => { setPaletteOpen(false); setPaletteQuery(''); void navigate({ to: to as never }) }
  const [arcade, setArcade] = useState({ enabled: true, label: 'Arcade' })
  useEffect(() => {
    let active = true
    fetch('/api/members?settings=1', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(data => {
      if (active && data?.settings?.arcade) setArcade({ enabled: data.settings.arcade.enabled !== false, label: typeof data.settings.arcade.tabLabel === 'string' ? data.settings.arcade.tabLabel : 'Arcade' })
    }).catch(() => undefined)
    return () => { active = false }
  }, [])
  return (
    <>
    <header
      className={cn('eth-site-header', transparent && 'border-transparent')}
    >
      <div className="eth-site-header__inner mx-auto flex max-w-content items-center justify-between px-4 sm:px-6">
        <Link to="/" className="rounded-md text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="ETH home">
          <span className="flex items-center gap-2"><EthMark className="size-4" />{copy?.siteBrandLabel ?? 'ethereums.me'}</span>
        </Link>
        <nav className="hidden items-center gap-1 text-sm sm:flex" aria-label="Main">
          {(copy?.navMembersLabel ?? 'Members') && <Link to="/members" className="rounded-md px-3 py-2 text-text-2 transition-colors hover:text-foreground" activeProps={{ className: 'text-foreground' }}>{copy?.navMembersLabel ?? 'Members'}</Link>}
          {authenticated && navGroups.map(group => {
            const Icon = group.icon
            return <details key={group.label} className="group relative">
              <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-md px-3 py-2 text-text-2 transition-colors hover:bg-white/[.04] hover:text-foreground [&::-webkit-details-marker]:hidden">
                <Icon className="size-3.5" />{group.label}<ChevronDown className="size-3 opacity-60 transition-transform group-open:rotate-180" />
              </summary>
              <div className="absolute left-0 top-full z-50 mt-2 min-w-44 rounded-xl border border-border bg-eth-bg-2 p-1.5 shadow-2xl">
                {group.items.filter(item => !('arcadeOnly' in item) || arcade.enabled).map(item => <Link key={item.to} to={item.to} className="block rounded-lg px-3 py-2 text-text-2 transition hover:bg-white/[.06] hover:text-foreground">{item.label}</Link>)}
                {group.label === 'Social' && <div className="my-1 border-t border-border" />}
                {group.label === 'Social' && <NotificationsLink />}
              </div>
            </details>
          })}
          {authenticated && <Link to="/settings" className="rounded-md px-3 py-2 text-text-2 transition-colors hover:text-foreground" activeProps={{ className: 'text-foreground' }}>Settings</Link>}
          {authenticated && <button type="button" onClick={() => setPaletteOpen(true)} className="ml-1 inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-2 text-[11px] text-text-3 transition hover:text-foreground" aria-label="Open command palette"><Command className="size-3.5"/><span>⌘K</span></button>}
          {(copy?.navDiscordLabel ?? 'Discord') && <a href={discordInvite} target="_blank" rel="noreferrer" className="rounded-md px-3 py-2 text-text-2 transition-colors hover:text-foreground">{copy?.navDiscordLabel ?? 'Discord'}</a>}
          <span className="mx-1 h-4 w-px bg-border" />
          {(copy?.navSignInLabel ?? 'Sign in') && <Link to="/login" className="eth-site-header__sign-in rounded-md border border-border bg-white/[0.04] px-3 py-2 text-foreground transition-colors hover:bg-white/[0.08]">{copy?.navSignInLabel ?? 'Sign in'}</Link>}
        </nav>
        <Sheet>
          <SheetTrigger className="rounded-md p-2 text-text-2 hover:text-foreground sm:hidden" aria-label="Open menu">
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="right" className="w-64 border-border bg-eth-bg-2">
            <SheetTitle className="px-4 pt-4 text-sm">
              <span className="flex items-center gap-2"><EthMark className="size-4" />{copy?.siteBrandLabel ?? 'ethereums.me'}</span>
            </SheetTitle>
            <SheetDescription className="sr-only">Site navigation</SheetDescription>
            <nav className="flex flex-col gap-1 p-4 text-sm" aria-label="Mobile">
              {(copy?.navMembersLabel ?? 'Members') && <Link to="/members" className="rounded-md px-3 py-2 text-text-2 hover:bg-white/5 hover:text-foreground">{copy?.navMembersLabel ?? 'Members'}</Link>}
              {authenticated && navGroups.map(group => {
                const Icon = group.icon
                return <div key={group.label} className="pt-3">
                  <p className="flex items-center gap-2 px-3 pb-1 text-[10px] font-medium uppercase tracking-[.16em] text-text-3"><Icon className="size-3" />{group.label}</p>
                  {group.items.filter(item => !('arcadeOnly' in item) || arcade.enabled).map(item => <Link key={item.to} to={item.to} className="block rounded-md px-3 py-2 text-text-2 hover:bg-white/5 hover:text-foreground">{item.to === '/arcade' ? arcade.label : item.label}</Link>)}
                  {group.label === 'Social' && <NotificationsLink mobile />}
                </div>
              })}
              <div className="my-2 border-t border-border" />
              {authenticated && <Link to="/settings" className="rounded-md px-3 py-2 text-text-2 hover:bg-white/5 hover:text-foreground">Settings</Link>}
              {(copy?.navDiscordLabel ?? 'Discord') && <a href={discordInvite} target="_blank" rel="noreferrer" className="rounded-md px-3 py-2 text-text-2 hover:bg-white/5 hover:text-foreground">{copy?.navDiscordLabel ?? 'Discord'}</a>}
              {(copy?.navSignInLabel ?? 'Sign in') && <Link to="/login" className="rounded-md px-3 py-2 text-text-2 hover:bg-white/5 hover:text-foreground">{copy?.navSignInLabel ?? 'Sign in'}</Link>}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
    {authenticated && paletteOpen && <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="ETH command palette" onMouseDown={() => setPaletteOpen(false)}><div className="w-full max-w-xl overflow-hidden rounded-xl border border-border bg-eth-bg-2 shadow-2xl" onMouseDown={event => event.stopPropagation()}><div className="flex items-center gap-3 border-b border-border px-4"><Search className="size-4 text-text-3"/><input autoFocus value={paletteQuery} onChange={event => setPaletteQuery(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && filteredCommands[0]) openCommand(filteredCommands[0].to) }} placeholder="Search ETH or jump to…" className="h-14 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-text-3"/><kbd className="rounded border border-border px-1.5 py-1 text-[10px] text-text-3">ESC</kbd><button onClick={() => setPaletteOpen(false)} aria-label="Close command palette" className="text-text-3 hover:text-foreground"><X className="size-4"/></button></div><div className="max-h-[55vh] overflow-y-auto p-2">{filteredCommands.map(command=><button key={command.to} onClick={() => openCommand(command.to)} className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition hover:bg-white/[.06]"><span className="grid size-8 place-items-center rounded-md border border-border bg-white/[.03]"><ArrowRight className="size-3.5 text-text-3"/></span><span className="min-w-0 flex-1"><span className="block text-sm">{command.label}</span><span className="block text-[11px] text-text-3">{command.detail}</span></span><span className="font-mono text-[10px] text-text-3">↵</span></button>)}{!filteredCommands.length&&<p className="px-3 py-8 text-center text-xs text-text-3">No matching ETH destinations.</p>}</div><div className="flex items-center justify-between border-t border-border px-4 py-2 text-[10px] text-text-3"><span>Navigate anywhere in ETH</span><span>Enter · Esc</span></div></div></div>}
    </>
  )
}
