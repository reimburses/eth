import { useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Check, LoaderCircle, Save } from 'lucide-react'

export const Route = createFileRoute('/owner/tools/$section')({ component: OwnerTool })

type Field = { key: string; label: string; type: 'text' | 'url' | 'textarea' | 'number' | 'toggle' | 'select' | 'uploadImage' | 'uploadAudio'; help?: string; options?: string[]; min?: number; max?: number }
type SettingSection = { title: string; description: string; fields: Field[]; defaults: Record<string, unknown> }

const sections: Record<string, SettingSection> = {
  homepage: { title: 'Homepage', description: 'Control the public homepage and member directory.', fields: [
    { key: 'eyebrow', label: 'Eyebrow', type: 'text' }, { key: 'headline', label: 'Headline', type: 'text' },
    { key: 'description', label: 'Description', type: 'textarea' }, { key: 'primaryLabel', label: 'Primary action label', type: 'text' },
    { key: 'primaryUrl', label: 'Primary action URL', type: 'url', help: 'Use a site path or Discord invite URL.' }, { key: 'showHeroEyebrow', label: 'Show hero eyebrow', type: 'toggle' }, { key: 'showHeroHeadline', label: 'Show hero headline', type: 'toggle' },
    { key: 'showHeroDescription', label: 'Show hero description', type: 'toggle' }, { key: 'showPrimaryAction', label: 'Show primary action', type: 'toggle' },
    { key: 'introBrandLabel', label: 'Intro brand text', type: 'text' }, { key: 'introInviteLabel', label: 'Intro invite text', type: 'text' },
    { key: 'introFooterLabel', label: 'Intro bottom text', type: 'text' },
    { key: 'navMembersLabel', label: 'Navigation: Members', type: 'text' }, { key: 'navDiscordLabel', label: 'Navigation: Discord', type: 'text' },
    { key: 'navSignInLabel', label: 'Navigation: Sign in', type: 'text' },
    { key: 'membersTitle', label: 'Members page title', type: 'text' }, { key: 'membersSearchPlaceholder', label: 'Members search placeholder', type: 'text' },
    { key: 'membersBadgeLabel', label: 'Members badge filter label', type: 'text' }, { key: 'membersAllBadgesLabel', label: 'All badges option', type: 'text' },
    { key: 'membersSortRecentLabel', label: 'Sort: recently joined', type: 'text' }, { key: 'membersSortViewsLabel', label: 'Sort: most viewed', type: 'text' },
    { key: 'membersSortLikesLabel', label: 'Sort: most liked', type: 'text' }, { key: 'membersSortAlphaLabel', label: 'Sort: A to Z', type: 'text' },
    { key: 'membersResultsLabel', label: 'Results suffix', type: 'text' }, { key: 'membersNoMatchLabel', label: 'No matches message', type: 'text' },
    { key: 'membersEmptyLabel', label: 'Empty directory message', type: 'text' }, { key: 'membersEmptyHint', label: 'Empty directory hint', type: 'text' },
    { key: 'membersClearFiltersLabel', label: 'Clear filters label', type: 'text' },
    { key: 'membersEyebrow', label: 'Directory eyebrow', type: 'text' }, { key: 'membersDescription', label: 'Directory description', type: 'text' },
    { key: 'membersViewAllLabel', label: 'View all members label', type: 'text' },
    { key: 'showMembersSection', label: 'Show homepage member directory', type: 'toggle' }, { key: 'showMemberSearch', label: 'Show homepage member search', type: 'toggle' },
    { key: 'showMemberCount', label: 'Show member count', type: 'toggle' }, { key: 'membersCountLabel', label: 'Member count label', type: 'text' }, { key: 'membersLoadingText', label: 'Directory loading text', type: 'text' },
    { key: 'siteBrandLabel', label: 'Site brand text', type: 'text' },
  ], defaults: { eyebrow: 'ETH', headline: 'private group on Discord', description: '', primaryLabel: 'discord.gg/eths', primaryUrl: 'https://discord.gg/eths', showHeroEyebrow: true, showHeroHeadline: true, showHeroDescription: true, showPrimaryAction: true, showMemberCount: true, membersCountLabel: 'MEMBERS', membersLoadingText: 'Loading members…', introBrandLabel: 'ETH', introInviteLabel: 'discord.gg/eths', introFooterLabel: '', navMembersLabel: 'Members', navDiscordLabel: 'Discord', navSignInLabel: 'Sign in', membersTitle: 'Members', membersSearchPlaceholder: 'Search members', membersBadgeLabel: 'Badge', membersAllBadgesLabel: 'All badges', membersSortRecentLabel: 'Recently joined', membersSortViewsLabel: 'Most viewed', membersSortLikesLabel: 'Most liked', membersSortAlphaLabel: 'A to Z', membersResultsLabel: 'listed', membersNoMatchLabel: 'No members match those filters.', membersEmptyLabel: 'No members yet.', membersEmptyHint: 'Try another search or clear the selected filters.', membersClearFiltersLabel: 'Clear filters', membersEyebrow: '', membersDescription: '', membersViewAllLabel: 'VIEW ALL MEMBERS', showMembersSection: true, showMemberSearch: true, siteBrandLabel: 'ethereums.me' } },
  appearance: { title: 'Appearance', description: 'Set the platform-wide visual defaults. Manage the site-wide background separately in Global Background.', fields: [
    { key: 'accent', label: 'Accent color', type: 'text', help: 'Hex color, for example #758DEB.' }, { key: 'surface', label: 'Surface style', type: 'select', options: ['near-black', 'soft-black', 'midnight'] },
    { key: 'density', label: 'Interface density', type: 'select', options: ['comfortable', 'compact'] }, { key: 'grain', label: 'Show subtle grain texture', type: 'toggle' },
    { key: 'vignette', label: 'Show vignette', type: 'toggle' },
    { key: 'footerNodeLabel', label: 'Footer connection node', type: 'text', help: 'Example: ch-zrh-eth-038' },
    { key: 'footerMusicTitle', label: 'Footer music title', type: 'text', help: 'Optional track title shown in the closing footer.' },
    { key: 'footerMusicArtist', label: 'Footer music artist', type: 'text', help: 'Optional artist credit shown beside the track title.' },
  ], defaults: { accent: '#758DEB', surface: 'near-black', density: 'comfortable', grain: true, vignette: true, siteBackgroundMode: 'black', siteBackgroundImage: '', siteBackgroundBlur: 32, siteBackgroundOpacity: 78, siteBackgroundShade: 58, footerNodeLabel: 'ch-zrh-eth-038', footerMusicTitle: '', footerMusicArtist: '' } },
  globalBackground: { title: 'Global Background', description: 'One background system for the whole site. Set a photo or video, tune the atmosphere, or switch back to pure black.', fields: [
    { key: 'mode', label: 'Background mode', type: 'select', options: ['black', 'image', 'video'] },
    { key: 'imageUrl', label: 'Desktop image URL', type: 'url', help: 'Use a direct HTTPS image URL or an asset URL from the ETH media library.' },
    { key: 'mobileImageUrl', label: 'Mobile image URL', type: 'url', help: 'Optional portrait crop for phones. Leave blank to reuse the desktop image.' },
    { key: 'videoUrl', label: 'Background video URL', type: 'url', help: 'Optional MP4 or WebM URL. Muted, looping, and decorative.' },
    { key: 'position', label: 'Image position', type: 'select', options: ['center center', 'center top', 'center bottom', 'left center', 'right center'] },
    { key: 'size', label: 'Image sizing', type: 'select', options: ['cover', 'contain', '100% 100%'] },
    { key: 'blur', label: 'Blur strength (px)', type: 'number', min: 0, max: 64 },
    { key: 'visibility', label: 'Image visibility (0-100)', type: 'number', min: 0, max: 100 },
    { key: 'darkness', label: 'Dark overlay (0-100)', type: 'number', min: 0, max: 100 },
    { key: 'brightness', label: 'Brightness (0-200)', type: 'number', min: 0, max: 200 },
    { key: 'saturation', label: 'Saturation (0-200)', type: 'number', min: 0, max: 200 },
    { key: 'scale', label: 'Background scale (100-160)', type: 'number', min: 100, max: 160 },
    { key: 'tint', label: 'Tint color', type: 'text', help: 'Optional hex tint, e.g. #101820. Use #000000 for no colored tint.' },
    { key: 'tintStrength', label: 'Tint strength (0-100)', type: 'number', min: 0, max: 100 },
    { key: 'vignette', label: 'Edge vignette', type: 'toggle' },
    { key: 'grain', label: 'Fine film grain', type: 'toggle' },
    { key: 'fixed', label: 'Keep background fixed while scrolling', type: 'toggle' },
    { key: 'parallax', label: 'Scroll parallax (0-100)', type: 'number', min: 0, max: 100 },
    { key: 'scrollZoom', label: 'Scroll zoom (0-100)', type: 'number', min: 0, max: 100 },
    { key: 'showOnOwner', label: 'Show in owner panel', type: 'toggle' },
    { key: 'footerNodeLabel', label: 'Footer connection node', type: 'text' },
    { key: 'footerMusicTitle', label: 'Footer music title', type: 'text' },
    { key: 'footerMusicArtist', label: 'Footer music artist', type: 'text' },
  ], defaults: { mode: 'black', imageUrl: '', mobileImageUrl: '', videoUrl: '', position: 'center center', size: 'cover', blur: 32, visibility: 78, darkness: 58, brightness: 100, saturation: 90, scale: 110, tint: '#000000', tintStrength: 0, vignette: true, grain: false, fixed: true, parallax: 0, scrollZoom: 0, showOnOwner: true, footerNodeLabel: 'ch-zrh-eth-038', footerMusicTitle: '', footerMusicArtist: '' } },
  templates: { title: 'Templates', description: 'Manage which profile layouts are available to members.', fields: [
    { key: 'defaultLayout', label: 'Default layout', type: 'select', options: ['default', 'portfolio', 'minimal'] },
    { key: 'enabledLayouts', label: 'Available layouts (comma-separated)', type: 'text', help: 'Use default, portfolio, minimal.' },
    { key: 'allowCustomAccent', label: 'Allow delegated admins to change accent colors', type: 'toggle' },
    { key: 'allowCustomBackground', label: 'Allow delegated admins to change profile backgrounds', type: 'toggle' },
  ], defaults: { defaultLayout: 'default', enabledLayouts: 'default, portfolio, minimal', allowCustomAccent: true, allowCustomBackground: true } },
  effects: { title: 'Effects', description: 'Set the global motion and visual-effect defaults.', fields: [
    { key: 'defaultEffect', label: 'Default effect', type: 'select', options: ['none', 'glow', 'scanlines', 'grain'] },
    { key: 'allowProfileEffects', label: 'Allow member profile effects', type: 'toggle' },
    { key: 'transitions', label: 'Enable interface transitions', type: 'toggle' },
  ], defaults: { defaultEffect: 'none', allowProfileEffects: true, transitions: true } },
  cursor: { title: 'Global Cursor', description: 'Set the cursor visitors see across the entire ETH website. Upload your own cursor image and tune its size and click point.', fields: [
    { key: 'enabled', label: 'Use custom global cursor', type: 'toggle', help: 'When disabled, visitors keep their normal system cursor.' },
    { key: 'imageUrl', label: 'Cursor image', type: 'uploadImage', help: 'Transparent PNG or WebP works best. Recommended 32–64 px; maximum 128 px.' },
    { key: 'size', label: 'Cursor size (px)', type: 'number', min: 16, max: 128 },
    { key: 'hotspotX', label: 'Click point X (px)', type: 'number', min: 0, max: 127 },
    { key: 'hotspotY', label: 'Click point Y (px)', type: 'number', min: 0, max: 127 },
    { key: 'fallback', label: 'Fallback cursor', type: 'select', options: ['auto', 'pointer', 'crosshair'] },
  ], defaults: { enabled: false, imageUrl: '', size: 40, hotspotX: 4, hotspotY: 4, fallback: 'auto' } },
  sounds: { title: 'Global Sounds', description: 'Upload the click and hover sounds played throughout ETH. These are global site sounds, not profile-specific settings.', fields: [
    { key: 'enabled', label: 'Enable global interface sounds', type: 'toggle' },
    { key: 'clickEnabled', label: 'Enable click sound', type: 'toggle' },
    { key: 'clickUrl', label: 'Click sound MP3', type: 'uploadAudio', help: 'Played when visitors activate links, buttons, and other controls.' },
    { key: 'clickVolume', label: 'Click volume (0–100)', type: 'number', min: 0, max: 100 },
    { key: 'hoverEnabled', label: 'Enable hover sound', type: 'toggle' },
    { key: 'hoverUrl', label: 'Hover sound MP3', type: 'uploadAudio', help: 'Played when visitors move onto links, buttons, and other controls.' },
    { key: 'hoverVolume', label: 'Hover volume (0–100)', type: 'number', min: 0, max: 100 },
    { key: 'defaultVolume', label: 'Master volume (0–100)', type: 'number', min: 0, max: 100 },
    { key: 'cooldownMs', label: 'Minimum time between sounds (ms)', type: 'number', min: 0, max: 5000 },
  ], defaults: { enabled: true, clickEnabled: true, clickUrl: '', clickVolume: 100, hoverEnabled: true, hoverUrl: '', hoverVolume: 65, defaultVolume: 35, cooldownMs: 180 } },
  discovery: { title: 'Discovery', description: 'Configure public discovery visibility and featured content settings.', fields: [
    { key: 'enabled', label: 'Enable discovery page', type: 'toggle' }, { key: 'showNewMembers', label: 'Show recently joined members', type: 'toggle' },
    { key: 'showFeatured', label: 'Show featured profiles', type: 'toggle' }, { key: 'showProjects', label: 'Show project spotlights', type: 'toggle' },
    { key: 'maxFeatured', label: 'Maximum featured profiles', type: 'number', min: 1, max: 24 },
  ], defaults: { enabled: true, showNewMembers: true, showFeatured: true, showProjects: true, maxFeatured: 6 } },
  comments: { title: 'Comments', description: 'Review member comments, approve submissions, hide abuse and resolve reports.', fields: [
    { key: 'enabled', label: 'Allow members to comment on profiles', type: 'toggle' },
    { key: 'requireApproval', label: 'Require owner approval', type: 'toggle' }, { key: 'maxLength', label: 'Maximum comment length', type: 'number', min: 20, max: 2000 },
  ], defaults: { enabled: false, requireApproval: true, maxLength: 500 } },
  reactions: { title: 'Reactions', description: 'Review real reaction totals and configure which reactions members may use.', fields: [
    { key: 'enabled', label: 'Enable profile reactions', type: 'toggle' }, { key: 'allowedKinds', label: 'Allowed reaction kinds (comma-separated)', type: 'text' },
  ], defaults: { enabled: true, allowedKinds: 'like,dislike' } },
  integrations: { title: 'Integrations', description: 'Control platform integration switches, inspect live configuration health, and manage local integration setup. Secret values remain server-side.', fields: [
    { key: 'discordEnabled', label: 'Discord integration enabled', type: 'toggle' }, { key: 'presenceEnabled', label: 'Discord presence display', type: 'toggle' },
    { key: 'musicEnabled', label: 'Global music feature', type: 'toggle' }, { key: 'mediaEnabled', label: 'R2 media storage', type: 'toggle' },
    { key: 'statusNote', label: 'Internal integration note', type: 'textarea' },
  ], defaults: { discordEnabled: true, presenceEnabled: true, musicEnabled: true, mediaEnabled: true, statusNote: 'Credentials are managed in the deployment environment.' } },
  seo: { title: 'Link preview', description: 'Customize the title, description, and preview image Discord displays when someone shares https://ethereums.me. Animated GIF images are supported.', fields: [
    { key: 'title', label: 'Preview title', type: 'text', help: 'Shown as the bold title in Discord embeds. Keep it concise.' },
    { key: 'description', label: 'Preview description', type: 'textarea', help: 'Shown beneath the title. This replaces the current default ETH description.' },
    { key: 'image', label: 'Preview image URL', type: 'url', help: 'Paste a publicly accessible HTTPS image URL ending in .gif, .png, .jpg, .jpeg or .webp. Animated GIFs are supported. Recommended: 1200 × 630 px.' },
  ], defaults: { title: 'ETH', description: 'A place for your identity. An invite-only home for people, projects and the things they build.', image: '' } },
  settings: { title: 'Settings', description: 'Live site identity and metadata used across ETH.', fields: [
    { key: 'siteName', label: 'Site name', type: 'text', help: 'Used in page titles and platform branding.' },
    { key: 'siteDescription', label: 'Site description', type: 'textarea', help: 'Fallback metadata description when Link Preview does not override it.' },
    { key: 'supportContact', label: 'Support contact', type: 'text', help: 'Optional email address or HTTPS support link shown in the site footer.' },
  ], defaults: { siteName: 'ETH', siteDescription: 'private group on Discord', supportContact: '' } },
}

function OwnerTool() {
  const { section } = Route.useParams()
  const config = sections[section]
  const [value, setValue] = useState<Record<string, unknown>>({})
  const [loadedSection, setLoadedSection] = useState<string | null>(null)
  const loading = loadedSection !== section
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [extra, setExtra] = useState<Record<string, unknown> | null>(null)
  const [uploadingField, setUploadingField] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    const action = section === 'audit' || section === 'analytics' || section === 'media' ? section : section === 'comments' ? 'comments' : section === 'reactions' ? 'reactions' : 'settings'
    const load = async () => {
      const response = await fetch(`/api/owner-settings?action=${action}&section=${encodeURIComponent(section)}`, { cache: 'no-store' })
      const data = await response.json() as Record<string, unknown>
      if (!response.ok) throw new Error(String(data.error ?? 'Could not load data.'))
      if (section !== 'integrations') return data
      const statusResponse = await fetch('/api/owner-settings?action=integration-status', { cache: 'no-store' })
      const status = await statusResponse.json() as Record<string, unknown>
      if (!statusResponse.ok) throw new Error(String(status.error ?? 'Could not load integration status.'))
      return { ...data, integrationStatus: status.integrations, integrationCheckedAt: status.checkedAt }
    }
    load()
      .then((data) => { if (!live) return; setError(''); setSaved(false); setExtra(data); if (config) { const all = data.settings as Record<string, Record<string, unknown>> | undefined; const saved = { ...config.defaults, ...(all?.[section] ?? {}) }
          if (section === 'settings' && saved.siteDescription === 'A place for your identity. An invite-only home for people, projects and the things they build.') saved.siteDescription = 'private group on Discord'
          if (section === 'homepage') {
            if (saved.headline === 'A private network.' || saved.headline === 'A private corner of the internet') saved.headline = 'private group on Discord'
            if (saved.description === 'Invite-only profiles and projects.') saved.description = ''
            if (saved.primaryLabel === 'Discover') { saved.primaryLabel = 'discord.gg/eths'; saved.primaryUrl = 'https://discord.gg/eths' }
            if (saved.introFooterLabel === 'PRIVATE NETWORK / BY INVITATION' || saved.introFooterLabel === 'private group.') saved.introFooterLabel = ''
            if (saved.membersEyebrow === 'THE NETWORK / PEOPLE') saved.membersEyebrow = ''
            if (saved.membersDescription === 'The people behind ETH.') saved.membersDescription = ''
            if (saved.membersLoadingText === 'Members appear as you enter the directory.') saved.membersLoadingText = 'Loading members…'
          }
          setValue(saved) } })
      .catch((cause: unknown) => { if (live) setError(cause instanceof Error ? cause.message : 'Could not load data.') })
      .finally(() => { if (live) setLoadedSection(section) })
    return () => { live = false }
  }, [section, config])

  const title = config?.title ?? ({ audit: 'Audit log', analytics: 'Analytics', media: 'Media library' } as Record<string, string>)[section] ?? 'Owner tools'
  const description = config?.description ?? ({ audit: 'A record of owner actions and platform changes.', analytics: 'First-party platform metrics from the ETH database.', media: 'Manage assets stored for ETH profiles and global experiences.' } as Record<string, string>)[section] ?? 'Owner tools and platform controls.'
  const uploadSettingAsset = async (fieldKey: string, file?: File) => {
    if (!file) return
    const isImage = file.type.startsWith('image/')
    const isAudio = file.type.startsWith('audio/')
    if ((fieldKey === 'imageUrl' && !isImage) || (fieldKey !== 'imageUrl' && !isAudio)) {
      setError(fieldKey === 'imageUrl' ? 'Choose an image file.' : 'Choose an audio file.')
      return
    }
    setUploadingField(fieldKey); setError(''); setSaved(false)
    try {
      const form = new FormData()
      form.set('file', file)
      form.set('purpose', section === 'cursor' ? 'cursor' : 'sounds')
      const response = await fetch('/api/owner-settings', { method: 'POST', body: form })
      const data = await response.json() as { asset?: { url?: string }; error?: string }
      if (!response.ok || !data.asset?.url) throw new Error(data.error ?? 'Upload failed.')
      setValue(current => ({ ...current, [fieldKey]: data.asset!.url }))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Upload failed.')
    } finally { setUploadingField(null) }
  }

  const save = async () => {
    setSaving(true); setError(''); setSaved(false)
    try {
      const response = await fetch('/api/owner-settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key: section, value }) })
      const data = await response.json() as { error?: string }
      if (!response.ok) throw new Error(data.error ?? 'Save failed.')
      setSaved(true)
      window.dispatchEvent(new CustomEvent('eth:owner-settings-published'))
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Save failed.') }
    finally { setSaving(false) }
  }

  if (!config && !['audit', 'analytics', 'media'].includes(section)) return <div className="space-y-2"><h1 className="text-lg font-semibold">Tool not found</h1><p className="text-sm text-text-2">This owner tool does not exist.</p></div>

  return <div className="space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] uppercase tracking-[.16em] text-text-3">Control / {section}</p><h1 className="mt-1 text-lg font-semibold tracking-tight">{title}</h1><p className="mt-1 max-w-2xl text-sm text-text-2">{description}</p></div>{config && <button onClick={save} disabled={saving || loading} className="inline-flex h-9 items-center gap-2 rounded-md bg-foreground px-3 text-xs font-medium text-background disabled:opacity-50">{saving ? <LoaderCircle className="size-3.5 animate-spin" /> : saved ? <Check className="size-3.5" /> : <Save className="size-3.5" />}{saving ? 'Saving' : saved ? 'Saved' : 'Save changes'}</button>}</div>
    {error && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/5 px-3 py-2 text-sm text-rose-200">{error}</p>}
    {loading ? <div className="rounded-xl border border-border p-8 text-sm text-text-3">Loading…</div> : config ? <div className="max-w-3xl divide-y divide-border rounded-xl border border-border bg-eth-bg-2">{config.fields.map((field) => <div key={field.key} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0 sm:max-w-[48%]"><label htmlFor={field.key} className="text-sm font-medium">{field.label}</label>{field.help && <p className="mt-1 text-xs text-text-3">{field.help}</p>}</div><div className="w-full sm:max-w-sm">{field.type === 'uploadImage' || field.type === 'uploadAudio' ? <div className="space-y-2"><label className="inline-flex h-9 cursor-pointer items-center rounded-md border border-border px-3 text-xs hover:bg-white/5">{uploadingField === field.key ? 'Uploading…' : field.type === 'uploadImage' ? 'Upload cursor image' : 'Upload MP3'}<input className="sr-only" type="file" accept={field.type === 'uploadImage' ? 'image/png,image/webp' : 'audio/mpeg'} disabled={uploadingField !== null} onChange={event => { void uploadSettingAsset(field.key, event.currentTarget.files?.[0]); event.currentTarget.value = '' }} /></label>{typeof value[field.key] === 'string' && String(value[field.key]).length > 0 && <div className="flex items-center gap-3 rounded-md border border-border bg-background/60 p-2">{field.type === 'uploadImage' ? <img src={String(value[field.key])} alt="Cursor preview" style={{ width: Math.max(16, Math.min(128, Number(value.size ?? 40))), height: Math.max(16, Math.min(128, Number(value.size ?? 40))) }} className="object-contain" /> : <audio controls preload="none" src={String(value[field.key])} className="h-8 min-w-0 max-w-full" />}<button type="button" onClick={() => setValue(current => ({ ...current, [field.key]: '' }))} className="text-xs text-text-3 hover:text-foreground">Remove</button></div>}</div> : field.type === 'toggle' ? <button id={field.key} type="button" role="switch" aria-checked={value[field.key] === true} onClick={() => setValue((current) => ({ ...current, [field.key]: current[field.key] !== true }))} className={`relative h-6 w-11 rounded-full transition-colors ${value[field.key] === true ? 'bg-[#758DEB]' : 'bg-white/15'}`}><span className={`absolute top-1 size-4 rounded-full bg-white transition-transform ${value[field.key] === true ? 'left-6' : 'left-1'}`} /></button> : field.type === 'textarea' ? <textarea id={field.key} value={String(value[field.key] ?? '')} onChange={(event) => setValue((current) => ({ ...current, [field.key]: event.target.value }))} rows={3} className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-[#758DEB]" /> : field.type === 'select' ? <select id={field.key} value={String(value[field.key] ?? '')} onChange={(event) => setValue((current) => ({ ...current, [field.key]: event.target.value }))} className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-[#758DEB]">{field.options?.map((option) => <option key={option} value={option}>{option}</option>)}</select> : <input id={field.key} type={field.type === 'number' ? 'number' : field.type === 'url' ? 'url' : 'text'} min={field.min} max={field.max} value={String(value[field.key] ?? '')} onChange={(event) => setValue((current) => ({ ...current, [field.key]: field.type === 'number' ? Number(event.target.value) : event.target.value }))} className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-none focus:border-[#758DEB]" />}</div></div>)}</div> : <ToolData section={section} data={extra} />}
    {!loading && section === 'appearance' && <a href="/owner/tools/globalBackground" className="block max-w-3xl rounded-xl border border-white/10 bg-white/[.035] p-4 transition hover:border-white/20 hover:bg-white/[.055]"><p className="text-sm font-medium">Global Background <span className="ml-2 text-xs text-text-3">Open controls ↗</span></p><p className="mt-1 text-xs text-text-3">Image and video, blur, darkness, color, motion, mobile crop, and page visibility.</p></a>}
    {!loading && section === 'seo' && typeof value.image === 'string' && value.image.trim() && <section className="max-w-3xl rounded-xl border border-border bg-eth-bg-2 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-sm font-medium">Link preview image</h2><p className="mt-1 text-xs text-text-3">This preview updates as you edit the URL. GIF animation is visible here and may animate in supported Discord embeds.</p></div><span className="rounded-md border border-border px-2 py-1 text-[10px] text-text-3">{value.image.toLowerCase().split('?')[0].endsWith('.gif') ? 'GIF' : 'IMAGE'}</span></div><img src={value.image} alt="Discord link preview" className="mt-3 max-h-64 w-full rounded-lg border border-border bg-background object-contain" onError={(event) => { event.currentTarget.style.display = 'none' }} /></section>}
    {!loading && section === 'reactions' && <section className="max-w-3xl rounded-xl border border-border bg-eth-bg-2 p-4"><h2 className="text-sm font-medium">Recorded reactions</h2>{((extra?.reactions as { kind: string; total: number }[] | undefined) ?? []).length ? <div className="mt-3 flex flex-wrap gap-2">{(extra?.reactions as { kind: string; total: number }[]).map((item) => <span key={item.kind} className="rounded-md border border-border px-3 py-2 text-xs"><span className="capitalize">{item.kind}</span><strong className="ml-3 font-mono">{item.total.toLocaleString('en')}</strong></span>)}</div> : <p className="mt-2 text-sm text-text-3">No reactions have been recorded yet.</p>}</section>}
    {!loading && section === 'integrations' && <IntegrationDiagnostics status={(extra?.integrationStatus as Record<string, boolean> | undefined) ?? {}} checkedAt={String(extra?.integrationCheckedAt ?? '')} />}
    {!loading && section === 'comments' && <CommentsModeration initial={(extra?.comments as ModerationComment[] | undefined) ?? []} />}
  </div>
}



type IntegrationItem = { key: string; label: string; detail: string; required: boolean }

function IntegrationDiagnostics({ status, checkedAt }: { status: Record<string, boolean>; checkedAt: string }) {
  const items: IntegrationItem[] = [
    { key: 'ownerAllowlist', label: 'Primary owner allowlist', detail: 'Confirms the owner email allowlist is available to the Worker.', required: true },
    { key: 'localOwnerSessionAuth', label: 'Local owner session auth', detail: 'Local-development only. It should be disabled or absent in deployed environments.', required: false },
    { key: 'discordBotToken', label: 'Discord bot token', detail: 'Required to resolve Discord user IDs and verify account details.', required: true },
    { key: 'discordGuildId', label: 'Discord server ID', detail: 'Required for guild username lookup and live presence ingestion.', required: true },
    { key: 'gatewayIngestSecret', label: 'Gateway ingest secret', detail: 'Authenticates the separate Discord Gateway presence service.', required: false },
    { key: 'gatewayIngestUrl', label: 'Gateway ingest URL', detail: 'Endpoint used by the persistent Discord Gateway service.', required: false },
    { key: 'r2Bucket', label: 'Cloudflare R2 media bucket', detail: 'Required for media library and global music storage.', required: true },
  ]
  const missingRequired = items.filter((item) => item.required && status[item.key] !== true)
  return <section className="max-w-3xl space-y-4 rounded-xl border border-border bg-eth-bg-2 p-4">
    <div><h2 className="text-sm font-semibold">Live integration diagnostics</h2><p className="mt-1 text-xs text-text-3">Configuration presence only. Secret values are never read back or exposed to the browser.</p></div>
    <div className="space-y-2">{items.map((item) => <div key={item.key} className="flex items-start gap-3 rounded-lg border border-border bg-background/40 p-3">
      <span className={`mt-0.5 size-2 shrink-0 rounded-full ${status[item.key] ? 'bg-emerald-400' : item.required ? 'bg-rose-400' : 'bg-amber-400'}`} />
      <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="text-xs font-medium">{item.label}</p><span className="text-[10px] text-text-3">{status[item.key] ? 'Configured' : item.required ? 'Missing · required' : 'Not configured · optional'}</span></div><p className="mt-1 text-[11px] leading-relaxed text-text-3">{item.detail}</p></div>
    </div>)}</div>
    {missingRequired.length > 0 && <div className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-3"><p className="text-xs font-medium text-amber-200">Action required</p><p className="mt-1 text-xs leading-relaxed text-text-2">Add the missing values to your local <code>.dev.vars</code> file, then restart <code>pnpm dev</code>. Do not paste bot tokens into this editor, browser, or chat.</p><pre className="mt-3 overflow-x-auto rounded-md bg-black/30 p-3 text-[11px] leading-relaxed text-text-2">{['DISCORD_BOT_TOKEN=your_bot_token_here', 'DISCORD_GUILD_ID=your_server_id_here', 'ETH_GATEWAY_INGEST_SECRET=your_random_64_character_secret', 'ETH_GATEWAY_INGEST_URL=http://localhost:3000/api/discord-presence'].join('\n')}</pre><p className="mt-2 text-[11px] text-text-3">Generate one random secret and use the same value for ETH_GATEWAY_INGEST_SECRET in .dev.vars and your Gateway service. For local use, the URL above is correct. Get the bot token from Discord Developer Portal → Your Application → Bot. Keep it private.</p></div>}
    {checkedAt && <p className="text-[10px] text-text-3">Checked {new Date(checkedAt).toLocaleString()}</p>}
  </section>
}

type ModerationComment = { id: string; body: string; status: string; createdAt: string | number | Date; profileUsername: string; authorName: string; authorUsername: string; reports: number }

function CommentsModeration({ initial }: { initial: ModerationComment[] }) {
  const [comments, setComments] = useState(initial)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')
  const moderate = async (id: string, status: 'approved' | 'hidden' | 'removed') => {
    setBusy(id); setError('')
    try {
      const response = await fetch('/api/owner-settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'comment-moderate', id, status }) })
      const data = await response.json() as { error?: string }
      if (!response.ok) throw new Error(data.error ?? 'Moderation action failed.')
      setComments((items) => items.map((item) => item.id === id ? { ...item, status } : item))
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Moderation action failed.') }
    finally { setBusy(null) }
  }
  return <section className="max-w-4xl space-y-3">
    <div className="flex items-center justify-between"><p className="text-xs text-text-3">Latest 200 comments and reports</p><span className="text-xs text-text-3">{comments.filter((item) => item.status === 'pending').length} pending</span></div>
    {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
    {comments.length ? comments.map((comment) => <article key={comment.id} className="rounded-xl border border-border bg-eth-bg-2 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><div className="min-w-0"><p className="text-sm font-medium">{comment.authorName} <span className="font-mono text-xs font-normal text-text-3">@{comment.authorUsername}</span></p><p className="mt-0.5 text-[11px] text-text-3">On @{comment.profileUsername} · {new Date(comment.createdAt).toLocaleString('en', { timeZone: 'UTC' })} UTC</p></div><div className="flex items-center gap-2"><span className="rounded-md border border-border px-2 py-1 text-[10px] capitalize text-text-2">{comment.status}</span><span className={comment.reports ? 'text-[11px] text-rose-300' : 'text-[11px] text-text-3'}>{comment.reports} reports</span></div></div>
      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-text-2">{comment.body}</p>
      <div className="mt-4 flex flex-wrap gap-2"><button type="button" disabled={busy === comment.id || comment.status === 'approved'} onClick={() => void moderate(comment.id, 'approved')} className="h-8 rounded-md border border-emerald-400/20 px-3 text-xs text-emerald-300 disabled:opacity-40">Approve</button><button type="button" disabled={busy === comment.id || comment.status === 'hidden'} onClick={() => void moderate(comment.id, 'hidden')} className="h-8 rounded-md border border-border px-3 text-xs text-text-2 disabled:opacity-40">Hide</button><button type="button" disabled={busy === comment.id || comment.status === 'removed'} onClick={() => void moderate(comment.id, 'removed')} className="h-8 rounded-md border border-rose-400/20 px-3 text-xs text-rose-300 disabled:opacity-40">Remove</button></div>
    </article>) : <div className="rounded-xl border border-border bg-eth-bg-2 px-4 py-12 text-center text-sm text-text-3">No comments have been submitted.</div>}
  </section>
}

function ToolData({ section, data }: { section: string; data: Record<string, unknown> | null }) {
  if (section === 'analytics') {
    const stats = data?.stats as Record<string, number> | undefined
    const daily = (data?.daily as { day: string; value: number }[] | undefined) ?? []
    const max = Math.max(1, ...daily.map((item) => item.value))
    return <div className="space-y-4"><div className="grid grid-cols-2 gap-3 sm:grid-cols-5">{Object.entries(stats ?? {}).map(([key, value]) => <div key={key} className="rounded-xl border border-border bg-eth-bg-2 p-4"><p className="text-xs capitalize text-text-3">{key}</p><p className="mt-1 font-mono text-xl">{Number(value).toLocaleString('en')}</p></div>)}</div><section className="rounded-xl border border-border bg-eth-bg-2 p-4"><h2 className="text-sm font-medium">Daily profile views</h2>{daily.length ? <div className="mt-5 flex h-36 items-end gap-2">{daily.map((item) => <div key={item.day} className="flex h-full min-w-0 flex-1 flex-col justify-end gap-2"><div title={`${item.value} views`} className="w-full rounded-t bg-[#758DEB]/80" style={{ height: `${Math.max(3, item.value / max * 100)}%` }} /><span className="truncate text-center text-[9px] text-text-3">{item.day.slice(5)}</span></div>)}</div> : <p className="py-8 text-sm text-text-3">No recorded profile views yet.</p>}</section></div>
  }
  if (section === 'audit') {
    const entries = (data?.entries as { id: string; actor: string; action: string; details: unknown; createdAt: string | number | Date }[] | undefined) ?? []
    return <section className="overflow-hidden rounded-xl border border-border bg-eth-bg-2"><div className="border-b border-border px-4 py-3 text-xs text-text-2">Latest 100 events</div>{entries.length ? <div className="divide-y divide-border">{entries.map((entry) => <div key={entry.id} className="grid gap-1 px-4 py-3 sm:grid-cols-[1fr_auto]"><div><p className="text-sm">{entry.action}</p><p className="mt-1 text-xs text-text-3">{entry.actor}</p><p className="mt-1 break-all font-mono text-[10px] text-text-3">{JSON.stringify(entry.details)}</p></div><time className="text-[11px] text-text-3">{new Date(entry.createdAt).toLocaleString('en', { timeZone: 'UTC' })} UTC</time></div>)}</div> : <p className="px-4 py-10 text-center text-sm text-text-3">No audit events recorded yet.</p>}</section>
  }
  if (section === 'media') return <MediaLibrary assets={(data?.assets as MediaAsset[] | undefined) ?? []} />
  return <section className="rounded-xl border border-border bg-eth-bg-2 p-5"><p className="text-sm text-text-2">{String(data?.message ?? 'No data available.')}</p></section>
}


type MediaAsset = { id: string; fileName: string; contentType: string; bytes: number; kind: string; createdAt: string | number | Date }

function MediaLibrary({ assets: initialAssets }: { assets: MediaAsset[] }) {
  const [assets, setAssets] = useState(initialAssets)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')


  async function upload(file: File | undefined) {
    if (!file) return
    setUploading(true); setError(''); setNotice('')
    try {
      const form = new FormData()
      form.set('file', file)
      const response = await fetch('/api/owner-settings', { method: 'POST', body: form })
      const data = await response.json() as { error?: string; asset?: MediaAsset }
      if (!response.ok || !data.asset) throw new Error(data.error ?? 'Upload failed.')
      setAssets((current) => [data.asset!, ...current])
      setNotice('Upload complete.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Upload failed.')
    } finally { setUploading(false) }
  }

  async function remove(asset: MediaAsset) {
    if (!window.confirm(`Delete ${asset.fileName}? This cannot be undone.`)) return
    setError(''); setNotice('')
    try {
      const response = await fetch('/api/owner-settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'media-delete', id: asset.id }) })
      const data = await response.json() as { error?: string }
      if (!response.ok) throw new Error(data.error ?? 'Delete failed.')
      setAssets((current) => current.filter((item) => item.id !== asset.id))
      setNotice('Asset deleted.')
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Delete failed.') }
  }

  return <div className="max-w-4xl space-y-4">
    <section className="rounded-xl border border-border bg-eth-bg-2 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-sm font-medium">Upload an asset</h2><p className="mt-1 text-xs text-text-3">PNG, JPEG, WebP, GIF, MP3, OGG, WAV, MP4 or WebM. 25 MB maximum.</p></div>
        <label className={`inline-flex h-9 cursor-pointer items-center rounded-md bg-foreground px-3 text-xs font-medium text-background ${uploading ? 'pointer-events-none opacity-50' : ''}`}>
          {uploading ? 'Uploading…' : 'Choose file'}
          <input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp,image/gif,audio/mpeg,audio/ogg,audio/wav,audio/mp4,video/mp4,video/webm" disabled={uploading} onChange={(event) => { void upload(event.currentTarget.files?.[0]); event.currentTarget.value = '' }} />
        </label>
      </div>
      {error && <p role="alert" className="mt-3 text-xs text-rose-300">{error}</p>}
      {notice && <p role="status" className="mt-3 text-xs text-emerald-300">{notice}</p>}
    </section>
    <section className="overflow-hidden rounded-xl border border-border bg-eth-bg-2">
      <div className="flex items-center justify-between border-b border-border px-4 py-3"><h2 className="text-sm font-medium">Stored assets</h2><span className="text-xs text-text-3">{assets.length} / 200 shown</span></div>
      {assets.length ? <div className="divide-y divide-border">{assets.map((asset) => <div key={asset.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-background text-[10px] uppercase text-text-3">{asset.kind === 'image' ? <img src={`/api/music/${asset.id}`} alt="" className="size-full object-cover" /> : asset.kind}</div>
        <div className="min-w-0 flex-1"><p className="truncate text-sm">{asset.fileName}</p><p className="mt-1 text-[11px] text-text-3">{asset.contentType} · {(asset.bytes / 1024 / 1024).toFixed(2)} MB · {new Date(asset.createdAt).toLocaleDateString('en', { timeZone: 'UTC' })}</p><p className="mt-1 truncate font-mono text-[10px] text-text-3">/api/music/{asset.id}</p></div>
        <button type="button" onClick={() => void navigator.clipboard?.writeText(`${window.location.origin}/api/music/${asset.id}`)} className="h-8 rounded-md border border-border px-2.5 text-xs text-text-2 hover:text-foreground">Copy URL</button>
        <button type="button" onClick={() => void remove(asset)} className="h-8 rounded-md border border-rose-400/20 px-2.5 text-xs text-rose-300 hover:bg-rose-400/10">Delete</button>
      </div>)}</div> : <p className="px-4 py-12 text-center text-sm text-text-3">No media uploaded yet.</p>}
    </section>
  </div>
}
