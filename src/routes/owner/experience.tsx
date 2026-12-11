import { useEffect, useMemo, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Aperture, Eye, RotateCcw, Save, Sparkles } from 'lucide-react'
import { LetterDive } from '@/components/eth/letter-dive'
import { LetterDiveChrome } from '@/components/eth/letter-dive-chrome'

export const Route = createFileRoute('/owner/experience')({ component: ExperienceStudio })

type Config = {
  serverPfpUrl: string; discordInviteUrl: string;
  enabled: boolean; firstVisitImpact: boolean; paparazziEnabled: boolean; paparazziAudioUrl: string; paparazziAudioName: string; paparazziVolume: number; paparazziRepeats: number; paparazziGlobalRepeats: number; paparazziSyncPoints: number[]; paparazziShake: number; paparazziShakeCount: number; paparazziBass: number; paparazziShutter: number; paparazziFlashDuration: number; paparazziFlashSpacing: number; paparazziSyncOffset: number; paparazziFlashCount: number; paparazziFlashIntensity: number; paparazziFlashColor: string; paparazziBlackness: number; paparazziPunch: number; mode: string; letterZoom: number; letterDepth: number; letterFocusX: number; letterFocusY: number; backgroundColor: string; backgroundImage: string; backgroundPosition: string; backgroundScale: number; backgroundOpacity: number; backgroundBrightness: number; backgroundPattern: string; patternOpacity: number; patternScale: number; patternMotion: boolean; scrollLength: number; showProgress: boolean; showTopLabels: boolean; showBottomLabels: boolean; scrollHint: string; progressLabel: string;
  ambient: boolean; fog: boolean; vignette: boolean; grain: boolean; portalEnabled: boolean; portalShape: string; portalColor: string;
  parallax: number; scrollZoom: number; montageUrl: string; glitch: boolean; scanlines: boolean; chromatic: boolean; respectReducedMotion: boolean;
  studioHeading: string; studioIntroText: string; previewEyebrow: string; previewHeadline: string; previewDescription: string; previewAction: string; previewTopLeft: string; previewTopRight: string; previewFooterLeft: string; previewFooterRight: string
}
const defaults: Config = { serverPfpUrl: '', discordInviteUrl: 'https://discord.gg/eths', enabled: false, firstVisitImpact: true, paparazziEnabled: true, paparazziAudioUrl: '', paparazziAudioName: '', paparazziVolume: 75, paparazziRepeats: 1, paparazziGlobalRepeats: 1, paparazziSyncPoints: [], paparazziShake: 82, paparazziShakeCount: 3, paparazziBass: 110, paparazziShutter: 72, paparazziFlashDuration: 280, paparazziFlashSpacing: 220, paparazziSyncOffset: -25, paparazziFlashCount: 5, paparazziFlashIntensity: 92, paparazziFlashColor: '#F4F7FF', paparazziBlackness: 48, paparazziPunch: 82, mode: 'classic', letterZoom: 18, letterDepth: 48, letterFocusX: 50, letterFocusY: 48, backgroundColor: '#050505', backgroundImage: '', backgroundPosition: 'center center', backgroundScale: 110, backgroundOpacity: 42, backgroundBrightness: 38, backgroundPattern: 'clouds', patternOpacity: 32, patternScale: 100, patternMotion: true, scrollLength: 240, showProgress: true, showTopLabels: true, showBottomLabels: true, scrollHint: 'SCROLL TO ENTER', progressLabel: 'KEEP SCROLLING', ambient: true, fog: true, vignette: true, grain: true, portalEnabled: true, portalShape: 'organic', portalColor: '#111318', parallax: 34, scrollZoom: 18, montageUrl: '', glitch: false, scanlines: false, chromatic: false, respectReducedMotion: true, studioHeading: 'Experience Studio', studioIntroText: "Shape ETH's cinematic atmosphere, portal reveal, and scroll behavior. Changes preview here before you publish them.", previewEyebrow: 'A PRIVATE NETWORK', previewHeadline: 'Beyond the surface.', previewDescription: 'A cinematic space for identity, people, and the things they build.', previewAction: 'ENTER THE NETWORK', previewTopLeft: 'ETH / NETWORK', previewTopRight: 'ETH NETWORK', previewFooterLeft: 'SCROLL TO EXPLORE', previewFooterRight: '01 / 04' }
type Tab = 'atmosphere' | 'portal' | 'motion' | 'paparazzi' | 'finish' | 'type' | 'branding'
function ExperienceStudio() {
  const [config, setConfig] = useState<Config>(defaults)
  const [tab, setTab] = useState<Tab>('atmosphere')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [uploadingAudio, setUploadingAudio] = useState(false)
  const [syncingAudio, setSyncingAudio] = useState(false)
  const previewFlashRef = useRef<HTMLDivElement>(null)
  const previewStageRef = useRef<HTMLDivElement>(null)
  const previewLettersRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    fetch('/api/owner-settings?section=experience', { cache: 'no-store' }).then(async r => {
      const data = await r.json() as { settings?: { experience?: Partial<Config> }; error?: string }
      if (!r.ok) throw new Error(data.error ?? 'Could not load Experience Studio.')
      const saved = data.settings?.experience ?? {}
      const merged = { ...defaults, ...saved }
      if (!merged.discordInviteUrl.trim() || /^https:\/\/discord\.gg\/Zgfnu3j4h\/?$/i.test(merged.discordInviteUrl.trim())) {
        merged.discordInviteUrl = defaults.discordInviteUrl
      }
      setConfig({ ...merged, letterZoom: Math.max(12, Math.min(32, Number(saved.letterZoom ?? defaults.letterZoom))), letterDepth: Math.max(24, Math.min(180, Number(saved.letterDepth ?? defaults.letterDepth))) })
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
  async function uploadPaparazziAudio(file?: File) {
    if (!file) return
    if (!file.type.startsWith('audio/')) { setError('Choose an audio file.'); return }
    setUploadingAudio(true); setError('')
    try {
      const form = new FormData()
      form.append('file', file)
      const response = await fetch('/api/owner-settings', { method: 'POST', body: form })
      const data = await response.json() as { asset?: { url?: string; fileName?: string }; error?: string }
      if (!response.ok || !data.asset?.url) throw new Error(data.error ?? 'Audio upload failed.')
      update('paparazziAudioUrl', data.asset.url)
      update('paparazziAudioName', data.asset.fileName ?? file.name)
      setNotice('Paparazzi audio uploaded. Publish to make it live.')
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Audio upload failed.') }
    finally { setUploadingAudio(false) }
  }
  async function syncPaparazziAudio() {
    if (!config.paparazziAudioUrl) { setError('Upload your MP3 first.'); return }
    setSyncingAudio(true); setError(''); setNotice('')
    try {
      const response = await fetch(config.paparazziAudioUrl)
      if (!response.ok) throw new Error('Could not read the uploaded audio.')
      const context = new AudioContext()
      try {
        const decoded = await context.decodeAudioData(await response.arrayBuffer())
        const channel = decoded.getChannelData(0)
        const hop = Math.max(128, Math.floor(decoded.sampleRate * 0.008))
        const size = Math.max(256, Math.floor(decoded.sampleRate * 0.016))
        const energy: number[] = []
        for (let start = 0; start + size < channel.length; start += hop) {
          let sum = 0
          for (let j = start; j < start + size; j += 4) sum += channel[j] * channel[j]
          energy.push(Math.sqrt(sum / (size / 4)))
        }
        const peaks: { at: number; strength: number }[] = []
        for (let i = 3; i < energy.length - 2; i++) {
          const rise = energy[i] - energy[i - 3]
          if (rise > 0.012 && rise >= energy[i + 1] - energy[i - 2] && (!peaks.length || i * hop / decoded.sampleRate - peaks[peaks.length - 1].at > 0.14)) peaks.push({ at: i * hop / decoded.sampleRate, strength: rise })
        }
        if (!peaks.length) throw new Error('No clear sound hits detected. Try a sharper shutter or percussion recording.')
        const selected = peaks.sort((x, y) => y.strength - x.strength).slice(0, Math.max(1, Math.min(24, Math.max(config.paparazziFlashCount, config.paparazziShakeCount)))).sort((x, y) => x.at - y.at)
        update('paparazziSyncPoints', selected.map(hit => hit.at / decoded.duration))
        setNotice('Audio analyzed. Sound-hit sync map created for flashes and letter shakes. Publish to apply it.')
      } finally { await context.close() }
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Audio analysis failed.') }
    finally { setSyncingAudio(false) }
  }
  function previewPaparazzi() {
    const flashCount = Math.max(1, Math.min(12, config.paparazziFlashCount))
    const shakeCount = Math.max(1, Math.min(12, config.paparazziShakeCount))
    const intensity = Math.max(0, Math.min(1, config.paparazziFlashIntensity / 100))
    const strength = Math.max(0, Math.min(1, config.paparazziShake / 100))
    const totalPlays = Math.max(1, config.paparazziRepeats) * Math.max(1, config.paparazziGlobalRepeats)
    const pulseDuration = Math.max(100, config.paparazziFlashDuration)
    const gap = Math.max(80, config.paparazziFlashSpacing) / 1000
    const offset = config.paparazziSyncOffset / 1000
    const mapped = config.paparazziSyncPoints
    const rawPoints = (mapped.length ? mapped : Array.from({ length: flashCount }, (_, n) => (n + 1) / (flashCount + 1))).slice(0, 24)
    const flashPoints = rawPoints
    const shakePoints = Array.from({ length: shakeCount }, (_, n) => mapped[n] ?? (n + 1) / (shakeCount + 1))
    let audio: HTMLAudioElement | null = null, context: AudioContext | null = null, raf = 0, played = 0, fi = 0, si = 0, lastFlashAt = -Infinity
    const click = () => {
      if (!context || context.state !== 'running' || config.paparazziShutter <= 0) return
      const now = context.currentTime, osc = context.createOscillator(), gain = context.createGain()
      osc.type = 'triangle'; osc.frequency.setValueAtTime(1900, now); osc.frequency.exponentialRampToValueAtTime(720, now + .035)
      gain.gain.setValueAtTime(.0001, now); gain.gain.exponentialRampToValueAtTime(.055 * config.paparazziShutter / 100, now + .002); gain.gain.exponentialRampToValueAtTime(.0001, now + .045)
      osc.connect(gain); gain.connect(context.destination); osc.start(now); osc.stop(now + .05)
    }
    const flash = () => previewFlashRef.current?.animate([{ opacity: 0 }, { opacity: intensity, offset: .16 }, { opacity: intensity * .4, offset: .42 }, { opacity: 0 }], { duration: pulseDuration, easing: 'cubic-bezier(.16,.78,.22,1)', fill: 'none' })
    const shake = () => {
      if (config.mode !== 'letter' || strength <= 0) return
      previewLettersRef.current?.animate([
        { transform: 'translate3d(0,0,0) rotate(0deg) scale(1)' },
        { transform: `translate3d(0,${-Math.round(8 + strength * 28)}px,0) rotate(-.7deg) scale(${1 + strength * .06})`, offset: .2 },
        { transform: `translate3d(${Math.round(8 + strength * 24)}px,${Math.round(3 + strength * 9)}px,0) rotate(.85deg) scale(${1 + strength * .08})`, offset: .42 },
        { transform: `translate3d(-${Math.round(7 + strength * 22)}px,-${Math.round(3 + strength * 8)}px,0) rotate(-.65deg) scale(${1 + strength * .04})`, offset: .68 },
        { transform: 'translate3d(0,0,0) rotate(0deg) scale(1)' },
      ], { duration: Math.max(220, pulseDuration), easing: 'cubic-bezier(.16,.78,.22,1)', fill: 'none' })
    }
    const tick = () => {
      if (!audio || audio.paused || !Number.isFinite(audio.duration) || audio.duration <= 0) return
      const time = audio.currentTime
      while (fi < flashPoints.length && time >= flashPoints[fi] * audio.duration + offset) {
        const point = flashPoints[fi++], targetAt = point * audio.duration + offset; if (targetAt - lastFlashAt >= gap) { flash(); if (shakePoints.some(p => Math.abs(p - point) < .012)) shake(); click(); lastFlashAt = targetAt }
      }
      while (si < shakePoints.length && time >= shakePoints[si] * audio.duration + offset) {
        const point = shakePoints[si++]; if (!flashPoints.some(p => Math.abs(p - point) < .012)) shake()
      }
      raf = requestAnimationFrame(tick)
    }
    const start = async () => {
      if (!config.paparazziAudioUrl) { setError('Upload a soundtrack to preview synced impacts. Existing saved audio is unchanged.'); return }
      audio = new Audio(config.paparazziAudioUrl); audio.preload = 'auto'; audio.volume = Math.max(0, Math.min(1, config.paparazziVolume / 100))
      try {
        context = new AudioContext()
        const source = context.createMediaElementSource(audio)
        const filter = context.createBiquadFilter()
        const sub = context.createBiquadFilter()
        const compressor = context.createDynamicsCompressor()
        filter.type = 'lowshelf'
        filter.frequency.value = 90
        filter.gain.value = Math.max(0, Math.min(14, (config.paparazziBass / 200) * 14))
        sub.type = 'peaking'
        sub.frequency.value = 34
        sub.Q.value = 0.9
        sub.gain.value = Math.max(0, Math.min(7, (config.paparazziBass / 200) * 7))
        compressor.threshold.value = -8
        compressor.knee.value = 12
        compressor.ratio.value = 4
        compressor.attack.value = 0.003
        compressor.release.value = 0.18
        source.connect(filter); filter.connect(sub); sub.connect(compressor); compressor.connect(context.destination)
        await context.resume()
      } catch { context = null }
      audio.addEventListener('ended', () => {
        played++; if (played >= totalPlays || !audio) return
        fi = 0; si = 0; lastFlashAt = -Infinity; audio.currentTime = 0
        void audio.play().then(() => { raf = requestAnimationFrame(tick) }).catch(() => setError('Browser blocked the audio preview.'))
      })
      try { await audio.play(); raf = requestAnimationFrame(tick) } catch { setError('Your browser blocked preview audio. Interact with the page and try again.') }
    }
    void start()
    return () => { cancelAnimationFrame(raf); if (audio) { audio.pause(); audio.src = '' }; if (context) void context.close() }
  }
  const previewStyle = useMemo(() => ({ backgroundColor: config.mode === 'letter' ? '#000000' : config.backgroundColor, backgroundImage: config.mode !== 'letter' && config.backgroundImage ? 'linear-gradient(#0006,#0006),url("' + config.backgroundImage.replace(/["\\\\]/g, '') + '")' : 'radial-gradient(ellipse at 50% 15%, #242833 0%, #08090c 45%, #000 100%)', backgroundPosition: config.backgroundPosition, backgroundSize: 'cover' as const }), [config.backgroundColor, config.backgroundImage, config.backgroundPosition, config.mode])
  const patternPreview = config.backgroundPattern === 'clouds'
    ? 'radial-gradient(ellipse at 18% 28%,rgba(225,235,255,.44),transparent 24%),radial-gradient(ellipse at 76% 36%,rgba(170,194,220,.36),transparent 30%),radial-gradient(ellipse at 55% 78%,rgba(210,222,245,.24),transparent 28%)'
    : config.backgroundPattern === 'aurora'
      ? 'conic-gradient(from 210deg at 22% 35%,transparent 0deg,rgba(90,150,130,.32) 45deg,rgba(95,125,180,.28) 85deg,transparent 135deg)'
      : config.backgroundPattern === 'stars'
        ? 'radial-gradient(1px 1px at 12% 20%,#fff 99%,transparent),radial-gradient(1px 1px at 72% 16%,#fff 99%,transparent),radial-gradient(2px 2px at 42% 62%,#fff 99%,transparent),radial-gradient(1px 1px at 86% 76%,#fff 99%,transparent)'
        : config.backgroundPattern === 'topographic'
          ? 'repeating-radial-gradient(ellipse at 30% 45%,transparent 0 18px,rgba(255,255,255,.18) 19px,transparent 20px 34px)'
          : config.backgroundPattern === 'grid'
            ? 'linear-gradient(rgba(255,255,255,.14) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.14) 1px,transparent 1px)'
            : 'none'
  const tabs: { id: Tab; label: string }[] = [{ id: 'atmosphere', label: 'Atmosphere' }, { id: 'portal', label: 'Portal & layers' }, { id: 'motion', label: 'Motion' }, { id: 'paparazzi', label: 'Paparazzi' }, { id: 'finish', label: 'Finishing' }, { id: 'type', label: 'Typography & text' }, { id: 'branding', label: 'Branding' }]
  const choice = (key: keyof Config, label: string, options: { value: string; label: string }[]) => <label className="block border-b border-white/[.06] py-3 text-sm">{label}<select value={String(config[key])} onChange={e => update(key, e.currentTarget.value as never)} className="mt-2 h-10 w-full rounded-lg border border-white/10 bg-black px-3 text-sm">{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>
  const toggle = (key: keyof Config, label: string, help: string) => <label className="flex items-start justify-between gap-4 border-b border-white/[.06] py-3"><span><span className="block text-sm">{label}</span><span className="mt-1 block text-xs text-white/40">{help}</span></span><input type="checkbox" checked={Boolean(config[key])} onChange={e => update(key, e.currentTarget.checked as never)} className="mt-1 size-4 accent-white" /></label>
  const range = (key: keyof Config, label: string, min: number, max: number, unit = '') => <label className="block border-b border-white/[.06] py-3"><span className="flex items-center justify-between gap-3 text-sm"><span>{label}</span><span className="font-mono text-xs text-white/50">{String(config[key])}{unit}</span></span><input className="mt-3 w-full accent-white" type="range" min={min} max={max} value={Number(config[key])} onChange={e => update(key, Number(e.currentTarget.value) as never)} /></label>
  const text = (key: keyof Config, label: string, placeholder = '') => <label className="block border-b border-white/[.06] py-3"><span className="mb-2 block text-sm">{label}</span><input value={String(config[key])} onChange={e => update(key, e.currentTarget.value as never)} placeholder={placeholder} className="h-10 w-full rounded-lg border border-white/10 bg-black/50 px-3 text-sm outline-none focus:border-white/30" /></label>
  const color = (key: keyof Config, label: string) => <label className="flex items-center justify-between gap-3 border-b border-white/[.06] py-3 text-sm">{label}<input type="color" value={String(config[key])} onChange={e => update(key, e.currentTarget.value as never)} className="h-9 w-14 cursor-pointer rounded border-0 bg-transparent" /></label>
  return <div className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs uppercase tracking-[.18em] text-white/40">Design studio / global experience</p><h1 className="mt-2 flex items-center gap-2 text-2xl font-semibold"><Aperture className="size-5 text-white/60" /> {config.studioHeading || 'Experience Studio'}</h1><p className="mt-2 max-w-2xl text-sm text-white/50">{config.studioIntroText}</p></div><div className="flex items-center gap-2"><span className="text-xs text-white/45">{dirty ? 'Unsaved changes' : notice || 'All changes saved'}</span><button onClick={() => { setConfig(defaults); setDirty(true); setNotice('') }} className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 px-3 text-xs hover:bg-white/5"><RotateCcw className="size-3.5" /> Reset</button><button onClick={() => void save()} disabled={saving || loading || !dirty} className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-xs font-semibold text-black disabled:opacity-40"><Save className="size-3.5" /> {saving ? 'Publishing…' : 'Publish'}</button></div></header>
    {error && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/5 p-3 text-sm text-rose-200">{error}</p>}
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(360px,.85fr)]">
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#080808]">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3"><span className="flex items-center gap-2 text-xs font-medium"><Eye className="size-3.5 text-white/50" /> Live preview</span><span className="text-[10px] uppercase tracking-widest text-white/35">ETH / experience</span></div>
        <div ref={previewStageRef} className={`relative isolate ${config.mode === "letter" ? "aspect-square min-h-[520px] p-0" : "aspect-video min-h-[390px] p-5 sm:p-8"} overflow-hidden`} style={previewStyle}>
          <div className="pointer-events-none absolute inset-0 z-20 bg-black" style={{ opacity: config.paparazziBlackness / 100 }} aria-hidden="true" />
          <div ref={previewFlashRef} className="pointer-events-none absolute inset-0 z-30 opacity-0 mix-blend-screen" style={{ background: config.paparazziFlashColor }} aria-hidden="true" />
          <div className="pointer-events-none absolute inset-0" style={{ opacity: config.backgroundOpacity / 100, filter: 'brightness(' + config.backgroundBrightness / 100 + ')', background: 'radial-gradient(ellipse at 50% 10%, #a6b2ce55, transparent 60%),linear-gradient(120deg,#08090d,#11131a,#020203)', transform: 'scale(' + config.backgroundScale / 100 + ')' }} />
          {config.mode !== 'letter' && config.fog && <div className="pointer-events-none absolute -inset-20 opacity-30 blur-3xl" style={{ background: 'radial-gradient(ellipse at 25% 55%,#aab4c522,transparent 45%),radial-gradient(ellipse at 70% 35%,#7e899f22,transparent 40%)' }} />}
          {config.mode !== 'letter' && config.ambient && <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 22%,rgba(180,205,230,.18),transparent 58%)' }} />}
          {config.mode !== 'letter' && config.montageUrl && <img src={config.montageUrl} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 mix-blend-screen" />}
          {config.mode !== 'letter' && config.grain && <div className="grain pointer-events-none absolute inset-0 opacity-30" />}
          {config.mode !== 'letter' && config.scanlines && <div className="pointer-events-none absolute inset-0" style={{ background: 'repeating-linear-gradient(to bottom,transparent 0,transparent 3px,rgba(255,255,255,.08) 4px)' }} />}
          {config.mode !== 'letter' && config.vignette && <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at center,transparent 34%,rgba(0,0,0,.72) 100%)' }} />}
          {config.mode !== 'letter' && config.chromatic && <div className="pointer-events-none absolute inset-0 shadow-[inset_8px_0_24px_rgba(80,120,255,.08),inset_-8px_0_24px_rgba(255,80,120,.07)]" />}
          {config.mode === 'letter' ? <div ref={previewLettersRef} className="pointer-events-none absolute inset-0 z-10" style={{ transformOrigin: '50% 50%' }}><LetterDive background={config.backgroundImage} brightness={config.backgroundBrightness} zoom={config.letterZoom} focusX={config.letterFocusX} focusY={config.letterFocusY} depth={config.letterDepth} preview /></div> : config.portalEnabled && <div className={`pointer-events-none absolute left-1/2 top-1/2 size-[270px] -translate-x-1/2 -translate-y-1/2 border border-white/20 shadow-[inset_0_0_55px_#fff2,0_0_70px_#000] sm:size-[340px] ${config.glitch ? 'eth-experience-glitch' : ''}`} style={{ background: `radial-gradient(ellipse at 50% 45%,${config.portalColor},#08090b 78%)`, clipPath: config.portalShape === 'circle' ? 'circle(48%)' : config.portalShape === 'diamond' ? 'polygon(50% 0,100% 50%,50% 100%,0 50%)' : 'polygon(18% 0,78% 3%,100% 35%,88% 76%,63% 100%,17% 89%,0 52%,7% 18%)' }}><div className="absolute inset-5 border border-white/10" /></div>}
          {config.mode !== 'letter' && config.backgroundPattern !== 'none' && <div className="eth-experience-pattern pointer-events-none absolute inset-0" style={{ backgroundImage: patternPreview, backgroundSize: config.backgroundPattern === 'grid' ? `${config.patternScale}px ${config.patternScale}px` : `${config.patternScale}% ${config.patternScale}%`, opacity: config.patternOpacity / 100, animation: config.patternMotion ? 'eth-experience-drift 38s ease-in-out infinite alternate' : 'none' }} />}
          {config.mode === 'letter' ? (
            <LetterDiveChrome serverPfpUrl={config.serverPfpUrl} discordInviteUrl={config.discordInviteUrl} />
          ) : (
            <div className="relative z-10 flex min-h-[390px] flex-col justify-between px-[2.5%] pt-1 pb-2">
              {config.showTopLabels ? <div className="flex items-center justify-between text-[10px] tracking-[.2em] text-white/40"><span className="flex items-center gap-2">{config.serverPfpUrl ? <img src={config.serverPfpUrl} alt="" className="size-7 rounded-lg object-cover" /> : <Aperture className="size-5" />}{config.previewTopLeft.trim().toUpperCase() === 'EXPERIENCE PREVIEW' ? 'ETH / PRIVATE NETWORK' : config.previewTopLeft}</span><span>{config.discordInviteUrl.replace(/^https?:\/\//, '')}</span></div> : <span />}
              <div className="mx-auto max-w-sm text-center"><p className="text-[10px] tracking-[.3em] text-white/40">{config.previewEyebrow}</p><h2 className="mt-3 text-4xl font-semibold tracking-[-.06em] sm:text-5xl">{config.previewHeadline}</h2><p className="mt-3 text-xs leading-relaxed text-white/50">{config.previewDescription}</p><div className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-full border border-white/15 bg-black/30 px-4 py-2 text-[10px] tracking-widest text-white/70"><Sparkles className="size-3" /> {config.previewAction}</div></div>
              {config.showBottomLabels && <div className="flex justify-between text-[9px] tracking-widest text-white/40"><span>{config.scrollHint || config.previewFooterLeft}</span><span>{config.previewFooterRight}</span></div>}
            </div>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-white/10 px-4 py-2 text-[10px] text-white/35"><span>Preview updates as you edit</span><span>Reduced-motion aware</span></div>
      </section>
      <section className="rounded-2xl border border-white/10 bg-[#080808] p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-sm font-semibold">Experience controls</h2><label className="flex items-center gap-2 text-xs text-white/60"><input type="checkbox" checked={config.enabled} onChange={e => update('enabled', e.currentTarget.checked)} className="accent-white" /> {config.enabled ? 'Live experience on' : 'Live experience off'}</label></div>
        <div className="mb-4 flex flex-wrap gap-1 rounded-lg bg-black/50 p-1">{tabs.map(item => <button key={item.id} onClick={() => setTab(item.id)} className={`rounded-md px-3 py-2 text-xs transition ${tab === item.id ? 'bg-white text-black' : 'text-white/50 hover:text-white'}`}>{item.label}</button>)}</div>
        {loading ? <p className="py-12 text-center text-sm text-white/40">Loading saved experience…</p> : <div>
          {tab === 'atmosphere' && <div>{color('backgroundColor','Base atmosphere color')}{text('backgroundImage','Background image / texture URL','https://… or /api/music/asset-id')}{text('backgroundPosition','Image position','center center')}{range('backgroundScale','Background scale',100,160,'%')}{range('backgroundOpacity','Image / atmosphere intensity',0,100,'%')}{range('backgroundBrightness','Image brightness',10,100,'%')}{choice('backgroundPattern','Atmosphere pattern',[{value:'none',label:'None'},{value:'clouds',label:'Cloud formations'},{value:'aurora',label:'Aurora ribbons'},{value:'stars',label:'Star field'},{value:'topographic',label:'Topographic contours'},{value:'grid',label:'Fine grid'}])}{range('patternOpacity','Pattern visibility',0,100,'%')}{range('patternScale','Pattern scale',50,200,'%')}{toggle('patternMotion','Animate atmosphere pattern','Slow ambient movement. Automatically disabled for reduced motion.')}{toggle('ambient','Ambient light','Layered light bloom behind page content.')}{toggle('fog','Fog and cloud atmosphere','Soft, slow-moving haze layers.')}{toggle('vignette','Cinematic vignette','Darkens the outer edges.')}{toggle('grain','Film grain','Subtle animated texture.')}</div>}
          {tab === 'portal' && <div>{choice('mode','Intro experience',[{value:'classic',label:'Classic portal reveal'},{value:'letter',label:'3D ETH letter dive'}])}{config.mode === 'letter' && <div className="mb-4 rounded-xl border border-white/10 bg-black/40 p-3"><p className="text-xs font-medium">ETH letter reveal</p><p className="mt-1 text-xs leading-relaxed text-white/45">Your selected background appears inside the letters. The camera travels through the T. Its machined sidewalls stay visible as you approach, then clear out of frame as you pass through into the full background.</p>{range('letterZoom','Camera travel depth',12,32,'×')}{range('letterDepth','3D wall depth',24,180,' px')}{range('letterFocusX','Zoom target · horizontal',35,80,'%')}{range('letterFocusY','Zoom target · vertical',30,70,'%')}</div>}{config.mode !== 'letter' && toggle('portalEnabled','Organic portal reveal','Use a custom ETH silhouette reveal, not the reference site’s exact shape.')}{<label className="block border-b border-white/[.06] py-3 text-sm">Portal silhouette<select value={config.portalShape} onChange={e => update('portalShape',e.currentTarget.value)} className="mt-2 h-10 w-full rounded-lg border border-white/10 bg-black px-3 text-sm"><option value="organic">ETH organic silhouette</option><option value="diamond">Angular diamond</option><option value="circle">Soft circular aperture</option></select></label>}{color('portalColor','Portal depth color')}{text('montageUrl','Secondary atmosphere image URL','Optional second background image URL')}</div>}
          {tab === 'motion' && <div>{toggle('firstVisitImpact','First-visit impact','Give the intro a faster, beat-like slam and a short bass hit on a visitor’s first visit only.')}{range('parallax','Atmospheric parallax strength',0,100,'%')}{range('scrollZoom','Scroll zoom response',0,100,'%')}{range('scrollLength','Scroll journey length',160,480,'svh')}{toggle('showProgress','Show scroll percentage','Display the live progress counter.')}{toggle('respectReducedMotion','Respect reduced-motion preferences','Disable animated atmosphere and reveal transitions for visitors who request less motion.')}</div>}
          {tab === 'paparazzi' && <div>
            <div className="mb-4 rounded-xl border border-white/10 bg-black/40 p-3">
              <div className="flex items-center justify-between gap-3"><div><p className="text-sm font-medium">Paparazzi arrival</p><p className="mt-1 text-xs text-white/40">A camera slam, rapid flash pops and your own shutter sound on the homepage intro.</p></div><input type="checkbox" checked={config.paparazziEnabled} onChange={e => update('paparazziEnabled', e.currentTarget.checked)} className="size-4 accent-white" /></div>
            </div>
            <p className="mb-2 text-[10px] uppercase tracking-[.16em] text-white/35">Camera & flash</p>
            {range('paparazziFlashCount','Number of flashes',1,12)}
            {range('paparazziFlashIntensity','Flash intensity',0,100,'%')}
            {range('paparazziFlashDuration','Flash pulse duration',100,700,'ms')}
            {range('paparazziFlashSpacing','Minimum flash spacing',80,1000,'ms')}
            {range('paparazziSyncOffset','Audio sync offset',-250,250,'ms')}
            {range('paparazziBass','Deep bass + sub-bass',0,200,'%')}
            <p className="-mt-1 mb-3 text-[11px] leading-relaxed text-white/40">Adds weight to the actual song, including a dedicated deep-sub-bass band. 100% is strong; 200% is maximum impact. Use a lower setting if the mix starts sounding distorted.</p>
            {range('paparazziShutter','Shutter click layer',0,100,'%')}
            {color('paparazziFlashColor','Flash color')}
            {range('paparazziBlackness','Black overlay / darkness',0,100,'%')}
            {range('paparazziPunch','Camera slam strength',0,100,'%')}
            <p className="mb-2 mt-5 text-[10px] uppercase tracking-[.16em] text-white/35">Shutter sound</p>
            <div className="rounded-lg border border-white/10 bg-black/40 p-3">
              <p className="truncate text-xs text-white/65">{config.paparazziAudioName || 'No custom audio uploaded'}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <label className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-white/10 px-3 text-xs hover:bg-white/5">{uploadingAudio ? 'Uploading…' : 'Upload MP3 / audio'}<input type="file" accept="audio/mpeg,audio/ogg,audio/wav,audio/mp4" disabled={uploadingAudio} onChange={e => { void uploadPaparazziAudio(e.currentTarget.files?.[0]); e.currentTarget.value = '' }} className="sr-only" /></label>
                {config.paparazziAudioUrl && <button type="button" onClick={() => { update('paparazziAudioUrl',''); update('paparazziAudioName','') }} className="h-9 rounded-lg border border-white/10 px-3 text-xs text-white/55 hover:text-white">Remove audio</button>}
              </div>
            </div>
            {range('paparazziVolume','Audio volume',0,100,'%')}
            {range('paparazziRepeats','Audio repeats',1,12,'×')}
            {range('paparazziGlobalRepeats','Repeat the entire camera sequence',1,8,'×')}
            {range('paparazziShake','ETH letter shake strength',0,100,'%')}
            {range('paparazziShakeCount','Number of synced ETH letter shakes',1,12)}
            <button type="button" onClick={() => void syncPaparazziAudio()} disabled={syncingAudio || !config.paparazziAudioUrl} className="mt-3 h-9 rounded-lg border border-white/15 px-3 text-xs disabled:opacity-40">{syncingAudio ? 'Analyzing audio…' : '✦ AI Sync audio, flashes & shakes'}</button>
            <p className="mt-2 text-[11px] text-white/40">{config.paparazziSyncPoints.length ? config.paparazziSyncPoints.length + ' sound hits mapped for flashes and shakes' : 'No sync map yet'}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={previewPaparazzi} className="h-9 rounded-lg bg-white px-3 text-xs font-semibold text-black">▶ Preview paparazzi burst</button>
              <button type="button" onClick={() => { update('paparazziFlashCount',5); update('paparazziFlashIntensity',92); update('paparazziFlashColor','#F4F7FF'); update('paparazziBlackness',48); update('paparazziPunch',82); update('paparazziVolume',75); update('paparazziRepeats',1); update('paparazziShakeCount',3) }} className="h-9 rounded-lg border border-white/10 px-3 text-xs hover:bg-white/5">Reset camera settings</button>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-white/35">MP3 and common audio formats up to 25 MB. Audio may wait for the visitor's first interaction if their browser blocks autoplay.</p>
          </div>}
          {tab === 'finish' && <div>{toggle('glitch','Micro glitch transitions','Short, restrained displacement between visual states.')}{toggle('scanlines','Scanline texture','Fine horizontal analog display lines.')}{toggle('chromatic','Chromatic edge shift','Very subtle RGB separation around the portal.')}</div>}{tab === 'branding' && <div>{text('serverPfpUrl','Server icon / profile picture URL','https://… or /api/media/…')}<p className="py-2 text-xs text-white/40">This image replaces the ETH mark in the upper-left corner of the intro. Use a square image for the cleanest crop.</p>{text('discordInviteUrl','Discord invite URL','https://discord.gg/…')}<p className="py-2 text-xs text-white/40">The upper-right link opens this invite. It updates in the live intro and the homepage Discord button.</p><div className="mt-4 flex items-center gap-3 rounded-xl border border-white/10 bg-black/40 p-3">{config.serverPfpUrl ? <img src={config.serverPfpUrl} alt="Server icon preview" className="size-11 rounded-xl object-cover" /> : <div className="flex size-11 items-center justify-center rounded-xl bg-white/5"><Aperture className="size-5 text-white/50" /></div>}<div className="min-w-0"><p className="text-xs font-medium">Server icon preview</p><p className="truncate text-xs text-white/40">{config.serverPfpUrl || 'ETH default mark'}</p></div></div></div>}{tab === 'type' && <div>{text('studioHeading','Studio page heading','Experience Studio')}{text('studioIntroText','Studio page description','Describe what this experience controls')}{text('previewTopLeft','Preview top-left label')}{text('previewTopRight','Preview top-right label')}{text('previewEyebrow','Hero eyebrow')}{text('previewHeadline','Main headline')}{text('previewDescription','Supporting description')}{text('previewAction','Action label')}{text('previewFooterLeft','Bottom-left label')}{text('previewFooterRight','Bottom-right label')}{text('scrollHint','Scroll instruction','SCROLL TO ENTER')}{text('progressLabel','Progress helper text','KEEP SCROLLING')}{toggle('showTopLabels','Show top labels','Show the small top-left and top-right labels.')}{toggle('showBottomLabels','Show bottom labels','Show the footer instruction and counter.')}</div>}
        </div>}
      </section>
    </div>
    <p className="text-xs leading-relaxed text-white/35">Changes publish directly to the homepage scroll experience. The intro settings load with the homepage itself, so visitors see the correct first frame without a flash while settings hydrate.</p>
  </div>
}
