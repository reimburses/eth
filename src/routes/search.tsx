import { useEffect, useState } from 'react'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Search as SearchIcon, Users, FolderKanban, MessageSquare } from 'lucide-react'
import { SiteHeader } from '@/components/eth/site-header'
import { SiteFooter } from '@/components/eth/site-footer'

export const Route = createFileRoute('/search')({ component: SearchPage })
type Kind = 'people' | 'posts' | 'projects'
type Result = Record<string, unknown>
function SearchPage() {
  const [kind, setKind] = useState<Kind>('people')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('relevance')
  const [badge, setBadge] = useState('')
  const [skill, setSkill] = useState('')
  const [media, setMedia] = useState('all')
  const [results, setResults] = useState<Result[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ q: query, sort, page: '1', limit: '30' })
      if (kind === 'people') { if (badge) params.set('badge', badge); if (skill) params.set('skill', skill) }
      if (kind === 'posts') params.set('media', media)
      setLoading(true); setError('')
      fetch('/api/search/' + kind + '?' + params.toString(), { cache: 'no-store' })
        .then(async response => { const data = await response.json() as { results?: Result[]; error?: string }; if (!response.ok) throw new Error(data.error || 'Search failed.'); return data })
        .then(data => { if (active) setResults(data.results ?? []) })
        .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Search failed.') })
        .finally(() => { if (active) setLoading(false) })
    }, 180)
    return () => { active = false; window.clearTimeout(timer) }
  }, [kind, query, sort, badge, skill, media])
  const tabs: { id: Kind; label: string; icon: typeof Users }[] = [{ id: 'people', label: 'People', icon: Users }, { id: 'posts', label: 'Posts', icon: MessageSquare }, { id: 'projects', label: 'Projects', icon: FolderKanban }]
  return <div className="flex min-h-svh flex-col"><SiteHeader/><main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
    <p className="font-mono text-[10px] uppercase tracking-[.2em] text-text-3">ETH directory</p><h1 className="mt-2 text-2xl font-semibold tracking-tight">Search</h1><p className="mt-1 text-sm text-text-3">Find members, posts, and projects across ETH.</p>
    <label className="relative mt-7 block"><SearchIcon className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-3"/><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search ETH…" className="h-12 w-full rounded-xl border border-border bg-white/[.025] pl-10 pr-4 text-sm outline-none focus:border-white/30"/></label>
    <div className="mt-5 flex flex-wrap gap-2 border-b border-border pb-3">{tabs.map(tab=>{const Icon=tab.icon;return <button key={tab.id} onClick={()=>setKind(tab.id)} className={'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs '+(kind===tab.id?'bg-foreground text-background':'text-text-2 hover:bg-white/[.05]')}><Icon className="size-3.5"/>{tab.label}</button>})}</div>
    <div className="mt-4 flex flex-wrap gap-2">
      <select value={sort} onChange={event=>setSort(event.target.value)} className="h-9 rounded-lg border border-border bg-background px-3 text-xs"><option value="relevance">Relevance</option><option value="newest">Newest</option>{kind==='people'&&<><option value="likes">Most liked</option><option value="views">Most viewed</option><option value="username">Username</option></>}{kind==='posts'&&<option value="oldest">Oldest</option>}{kind==='projects'&&<option value="title">Title</option>}</select>
      {kind==='people'&&<><input value={badge} onChange={event=>setBadge(event.target.value)} placeholder="Badge filter" className="h-9 w-36 rounded-lg border border-border bg-background px-3 text-xs"/><input value={skill} onChange={event=>setSkill(event.target.value)} placeholder="Skill filter" className="h-9 w-36 rounded-lg border border-border bg-background px-3 text-xs"/></>}
      {kind==='posts'&&<select value={media} onChange={event=>setMedia(event.target.value)} className="h-9 rounded-lg border border-border bg-background px-3 text-xs"><option value="all">All media</option><option value="images">Images</option><option value="videos">Videos</option><option value="text">Text only</option></select>}
    </div>
    <div className="mt-5 flex items-center justify-between text-xs text-text-3"><span>{loading?'Searching…':results.length+' results shown'}</span><span>Filters update automatically</span></div>
    {error&&<p role="alert" className="mt-4 rounded-lg border border-rose-400/20 p-3 text-sm text-rose-200">{error}</p>}
    <div className="mt-3 divide-y divide-white/[.06]">{results.map((item,index)=><article key={String(item.id??index)} className="py-4">
      {kind==='people'&&<div className="flex items-center gap-3">{item.avatarUrl?<img src={String(item.avatarUrl)} alt="" className="size-10 rounded-full object-cover"/>:<span className="grid size-10 place-items-center rounded-full bg-white/5 text-sm">{String(item.displayName??'?').slice(0,1)}</span>}<div className="min-w-0 flex-1"><Link to="/$username" params={{username:String(item.username)}} className="text-sm font-medium hover:underline">{String(item.displayName)} <span className="text-text-3">@{String(item.username)}</span></Link><p className="mt-1 line-clamp-2 text-xs text-text-3">{String(item.bio??'')}</p></div></div>}
      {kind==='projects'&&<div><p className="text-sm font-medium">{String(item.title)}</p><p className="mt-1 text-xs text-text-3">{String(item.summary??'')}</p><p className="mt-2 text-[11px] text-text-3">by @{String(item.username)} · {String(item.category)}</p></div>}
      {kind==='posts'&&<div><p className="text-sm leading-relaxed">{String(item.body??'')}</p><p className="mt-2 text-[11px] text-text-3">by @{String(item.username)} · {new Date(Number(item.createdAt)).toLocaleString()}</p></div>}
    </article>)}</div>
    {!loading&&!error&&!results.length&&<div className="rounded-xl border border-dashed border-border px-5 py-12 text-center text-sm text-text-3">No results. Try another query or remove a filter.</div>}
  </main><SiteFooter/></div>
}
