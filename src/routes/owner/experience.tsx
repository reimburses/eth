import { useEffect, useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Aperture, Eye, RotateCcw, Save, Sparkles } from 'lucide-react'

export const Route = createFileRoute('/owner/experience')({ component: ExperienceStudio })

type Config = {
  enabled: boolean; backgroundColor: string; backgroundImage: string; backgroundPosition: string; backgroundScale: number; backgroundOpacity: number;
  ambient: boolean; fog: boolean; vignette: boolean; grain: boolean; portalEnabled: boolean; portalShape: string; portalColor: string; portalDuration: number;
  parallax: number; scrollZoom: number; montageUrl: string; glitch: boolean; scanlines: boolean; chromatic: boolean; respectReducedMotion: boolean;
  studioHeading: string; studioIntroText: string; previewEyebrow: string; previewHeadline: string; previewDescription: string; previewAction: string; previewTopLeft: string; previewTopRight: string; previewFooterLeft: string; previewFooterRight: string
}
const defaults: Config = { enabled: false, backgroundColor: '#050505', backgroundImage: '', backgroundPosition: 'center center', backgroundScale: 110, backgroundOpacity: 42, ambient: true, fog: true, vignette: true, grain: true, portalEnabled: true, portalShape: 'organic', portalColor: '#111318', portalDuration: 1150, parallax: 34, scrollZoom: 18, montageUrl: '', glitch: false, scanlines: false, chromatic: false, respectReducedMotion: true, studioHeading: 'Experience Studio', studioIntroText: "Shape ETH's cinematic atmosphere, portal reveal, and scroll behavior. Changes preview here before you publish them.", previewEyebrow: 'A PRIVATE NETWORK', previewHeadline: 'Beyond the surface.', previewDescription: 'A cinematic space for identity, people, and the things they build.', previewAction: 'ENTER THE NETWORK', previewTopLeft: 'ETH / NETWORK', previewTopRight: 'EXPERIENCE PREVIEW', previewFooterLeft: 'SCROLL TO EXPLORE', previewFooterRight: '01 / 04' }
type Tab = 'atmosphere' | 'portal' | 'motion' | 'finish' | 'type'
function ExperienceStudio() {
  const [config, setConfig] = useState<Config>(defaults)
  const [tab, setTab] = useState<Tab>('atmosphere')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    fetch('/api/owner-settings?section=experience', { cache: 'no-store' }).then(async r => {
      const data = await r.json() as { settings?: { experience?: Partial<Config> }; error?: string }
      if (!r.ok) throw new Error(data.error ?? 'Could not load Experience Studio.')
      setConfig({ ...defaults, ...(data.settings?.experience ?? {}) })
    }).catch(e => setError(e instanceof Error ? e.message : 'Could not load settings.')).finally(() => setLoading(false))
  }, [])
  const update = <K extends keyof Config>(key: K, value: Config[K]) => { setConfig(current => ({ ...current, [key]: value })); setDirty(true); setNotice('') }
  async function save() {
    setSaving(true); setError(''); setNotice('')
    try {
      const response = await fetch('/api/owner-settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key: 'experience', value: config }) })
      const data = await response.json() as { error?: string }
      if (!response.ok) throw new Error(data.error ?? 'Could not save experience settings.')
      setDirty(false); setNotice('Experience settings saved and published.')
      window.dispatchEvent(new CustomEvent('eth:experience-settings'))
    } catch (e) { setError(e instanceof Error ? e.message : 'Save failed.') } finally { setSaving(false) }
  }
  const previewStyle = useMemo(() => ({ backgroundColor: config.backgroundColor, backgroundImage: config.backgroundImage ? 'linear-gradient(#0006,#0006),url("' + config.backgroundImage.replace(/["\\\\]/g, '') + '")' : 'radial-gradient(ellipse at 50% 15%, #242833 0%, #08090c 45%, #000 100%)', backgroundPosition: config.backgroundPosition, backgroundSize: 'cover' as const }), [config.backgroundColor, config.backgroundImage, config.backgroundPosition])
  const tabs: { id: Tab; label: string }[] = [{ id: 'atmosphere', label: 'Atmosphere' }, { id: 'portal', label: 'Portal & layers' }, { id: 'motion', label: 'Motion' }, { id: 'finish', label: 'Finishing' }, { id: 'type', label: 'Typography & text' }]
  const toggle = (key: keyof Config, label: string, help: string) => <label className="flex items-start justify-between gap-4 border-b border-white/[.06] py-3"><span><span className="block text-sm">{label}</span><span className="mt-1 block text-xs text-white/40">{help}</span></span><input type="checkbox" checked={Boolean(config[key])} onChange={e => update(key, e.currentTarget.checked as never)} className="mt-1 size-4 accent-white" /></label>
  const range = (key: keyof Config, label: string, min: number, max: number, unit = '') => <label className="block border-b border-white/[.06] py-3"><span className="flex items-center justify-between gap-3 text-sm"><span>{label}</span><span className="font-mono text-xs text-white/50">{String(config[key])}{unit}</span></span><input className="mt-3 w-full accent-white" type="range" min={min} max={max} value={Number(config[key])} onChange={e => update(key, Number(e.currentTarget.value) as never)} /></label>
  const text = (key: keyof Config, label: string, placeholder = '') => <label className="block border-b border-white/[.06] py-3"><span className="mb-2 block text-sm">{label}</span><input value={String(config[key])} onChange={e => update(key, e.currentTarget.value as never)} placeholder={placeholder} className="h-10 w-full rounded-lg border border-white/10 bg-black/50 px-3 text-sm outline-none focus:border-white/30" /></label>
  const color = (key: keyof Config, label: string) => <label className="flex items-center justify-between gap-3 border-b border-white/[.06] py-3 text-sm">{label}<input type="color" value={String(config[key])} onChange={e => update(key, e.currentTarget.value as never)} className="h-9 w-14 cursor-pointer rounded border-0 bg-transparent" /></label>
  return <div className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs uppercase tracking-[.18em] text-white/40">Design studio / global experience</p><h1 className="mt-2 flex items-center gap-2 text-2xl font-semibold"><Aperture className="size-5 text-white/60" /> {config.studioHeading || 'Experience Studio'}</h1><p className="mt-2 max-w-2xl text-sm text-white/50">Shape ETH's cinematic atmosphere, portal reveal, and scroll behavior. Changes preview here before you publish them.</p></div><div className="flex items-center gap-2"><span className="text-xs text-white/45">{dirty ? 'Unsaved changes' : notice || 'All changes saved'}</span><button onClick={() => { setConfig(defaults); setDirty(true); setNotice('') }} className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 px-3 text-xs hover:bg-white/5"><RotateCcw className="size-3.5" /> Reset</button><button onClick={() => void save()} disabled={saving || loading || !dirty} className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-xs font-semibold text-black disabled:opacity-40"><Save className="size-3.5" /> {saving ? 'Publishing…' : 'Publish'}</button></div></header>
    {error && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/5 p-3 text-sm text-rose-200">{error}</p>}
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,.85fr)]">
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#080808]">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3"><span className="flex items-center gap-2 text-xs font-medium"><Eye className="size-3.5 text-white/50" /> Live preview</span><span className="text-[10px] uppercase tracking-widest text-white/35">ETH / experience</span></div>
        <div className="relative isolate min-h-[440px] overflow-hidden p-5 sm:p-8" style={previewStyle}>
          <div className="pointer-events-none absolute inset-0" style={{ opacity: config.backgroundOpacity / 100, background: 'radial-gradient(ellipse at 50% 10%, #a6b2ce55, transparent 60%),linear-gradient(120deg,#08090d,#11131a,#020203)', transform: 'scale(' + config.backgroundScale / 100 + ')' }} />
          {config.fog && <div className="pointer-events-none absolute -inset-20 opacity-30 blur-3xl" style={{ background: 'radial-gradient(ellipse at 25% 55%,#aab4c522,transparent 45%),radial-gradient(ellipse at 70% 35%,#7e899f22,transparent 40%)' }} />}
          {config.portalEnabled && <div className="pointer-events-none absolute left-1/2 top-1/2 size-[270px] -translate-x-1/2 -translate-y-1/2 border border-white/20 shadow-[inset_0_0_55px_#fff2,0_0_70px_#000] sm:size-[340px]" style={{ background: 'radial-gradient(ellipse at 50% 45%,#222630,#08090b 68%)', clipPath: config.portalShape === 'circle' ? 'circle(48%)' : config.portalShape === 'diamond' ? 'polygon(50% 0,100% 50%,50% 100%,0 50%)' : 'polygon(18% 0,78% 3%,100% 35%,88% 76%,63% 100%,17% 89%,0 52%,7% 18%)' }}><div className="absolute inset-5 border border-white/10" /></div>}
          <div className="relative z-10 flex min-h-[390px] flex-col justify-between"><div className="flex items-center justify-between text-[10px] tracking-[.2em] text-white/40"><span>{config.previewTopLeft}</span><span>{config.previewTopRight}</span></div><div className="mx-auto max-w-sm text-center"><p className="text-[10px] tracking-[.3em] text-white/40">{config.previewEyebrow}</p><h2 className="mt-3 text-4xl font-semibold tracking-[-.06em] sm:text-5xl">{config.previewHeadline}</h2><p className="mt-3 text-xs leading-relaxed text-white/50">{config.previewDescription}</p><div className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-full border border-white/15 bg-black/30 px-4 py-2 text-[10px] tracking-widest text-white/70"><Sparkles className="size-3" /> {config.previewAction}</div></div><div className="flex justify-between text-[9px] tracking-widest text-white/35"><span>{config.previewFooterLeft}</span><span>{config.previewFooterRight}</span></div></div>
        </div>
        <div className="flex items-center justify-between border-t border-white/10 px-4 py-2 text-[10px] text-white/35"><span>Preview updates as you edit</span><span>Reduced-motion aware</span></div>
      </section>
      <section className="rounded-2xl border border-white/10 bg-[#080808] p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-sm font-semibold">Experience controls</h2><label className="flex items-center gap-2 text-xs text-white/60"><input type="checkbox" checked={config.enabled} onChange={e => update('enabled', e.currentTarget.checked)} className="accent-white" /> {config.enabled ? 'Live experience on' : 'Live experience off'}</label></div>
        <div className="mb-4 flex flex-wrap gap-1 rounded-lg bg-black/50 p-1">{tabs.map(item => <button key={item.id} onClick={() => setTab(item.id)} className={`rounded-md px-3 py-2 text-xs transition ${tab === item.id ? 'bg-white text-black' : 'text-white/50 hover:text-white'}`}>{item.label}</button>)}</div>
        {loading ? <p className="py-12 text-center text-sm text-white/40">Loading saved experience…</p> : <div>
          {tab === 'atmosphere' && <div>{color('backgroundColor','Base atmosphere color')}{text('backgroundImage','Background image / texture URL','https://… or /api/music/asset-id')}{text('backgroundPosition','Image position','center center')}{range('backgroundScale','Background scale',100,160,'%')}{range('backgroundOpacity','Image / atmosphere intensity',0,100,'%')}{toggle('ambient','Ambient light','Layered light bloom behind page content.')}{toggle('fog','Fog and cloud atmosphere','Soft, slow-moving haze layers.')}{toggle('vignette','Cinematic vignette','Darkens the outer edges.')}{toggle('grain','Film grain','Subtle animated texture.')}</div>}
          {tab === 'portal' && <div>{toggle('portalEnabled','Organic portal reveal','Use a custom ETH silhouette reveal, not the reference site’s exact shape.')}{<label className="block border-b border-white/[.06] py-3 text-sm">Portal silhouette<select value={config.portalShape} onChange={e => update('portalShape',e.currentTarget.value)} className="mt-2 h-10 w-full rounded-lg border border-white/10 bg-black px-3 text-sm"><option value="organic">ETH organic silhouette</option><option value="diamond">Angular diamond</option><option value="circle">Soft circular aperture</option></select></label>}{color('portalColor','Portal depth color')}{range('portalDuration','Reveal duration',300,3000,' ms')}{text('montageUrl','Secondary atmosphere image URL','Optional second background image URL')}</div>}
          {tab === 'motion' && <div>{range('parallax','Atmospheric parallax strength',0,100,'%')}{range('scrollZoom','Scroll zoom response',0,100,'%')}{toggle('respectReducedMotion','Respect reduced-motion preference','Disable non-essential motion when requested.')}</div>}
          {tab === 'finish' && <div>{toggle('glitch','Micro glitch transitions','Short, restrained displacement between visual states.')}{toggle('scanlines','Scanline texture','Fine horizontal analog display lines.')}{toggle('chromatic','Chromatic edge shift','Very subtle RGB separation around the portal.')}</div>}{tab === 'type' && <div>{text('studioHeading','Studio page heading','Experience Studio')}{text('studioIntroText','Studio page description','Describe what this experience controls')}{text('previewTopLeft','Preview top-left label')}{text('previewTopRight','Preview top-right label')}{text('previewEyebrow','Hero eyebrow')}{text('previewHeadline','Main headline')}{text('previewDescription','Supporting description')}{text('previewAction','Action label')}{text('previewFooterLeft','Bottom-left label')}{text('previewFooterRight','Bottom-right label')}</div>}
        </div>}
      </section>
    </div>
    <p className="text-xs leading-relaxed text-white/35">The experience is layered behind ETH's existing content and never replaces navigation. Use the Media library to upload assets and paste their public asset URLs here. The original Enter / globe intro is not part of this system.</p>
  </div>
}
