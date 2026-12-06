import { useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { ShieldCheck, UserPlus, UserRoundX } from 'lucide-react'

export const Route = createFileRoute('/owner/admins')({ component: AdminAccess })

type Admin = { email: string; role: string; grantedBy: string; createdAt: string; permissions: string[] }
const permissionGroups = [
  { title: 'Overview & people', items: [['dashboard','Dashboard'],['members','Members'],['profiles','Profiles'],['discord','Discord identities'],['invitations','Invitations'],['badges','Badges']] },
  { title: 'Design studio', items: [['experience','Experience Studio'],['homepage','Homepage'],['entrance','Entrance'],['appearance','Appearance'],['templates','Templates'],['effects','Effects'],['cursor','Cursor'],['sounds','Sounds']] },
  { title: 'Community', items: [['discovery','Discovery'],['comments','Comments'],['reactions','Reactions'],['arcade','Arcade'],['moderation','Reports & moderation'],['appeals','Member appeals'],['announcements','Announcements']] },
  { title: 'System', items: [['music','Global music'],['media','Media library'],['analytics','Analytics'],['integrations','Integrations'],['audit','Audit log'],['seo','Link preview'],['settings','Platform settings']] },
] as const
function AdminAccess() {
  const [admins, setAdmins] = useState<Admin[]>([])
  const [permissionDrafts, setPermissionDrafts] = useState<Record<string, string[]>>({})
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function load() {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/admins', { cache: 'no-store' })
      const body = await response.json() as { admins?: Admin[]; error?: string }
      if (!response.ok) throw new Error(body.error ?? 'Could not load delegated admins.')
      setAdmins(body.admins ?? [])
      setPermissionDrafts((body.admins ?? []).reduce<Record<string, string[]>>((draft, admin) => { draft[admin.email] = admin.permissions ?? []; return draft }, {}))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load delegated admins.')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    let active = true
    fetch('/api/admins', { cache: 'no-store' })
      .then(async (response) => {
        const body = await response.json() as { admins?: Admin[]; error?: string }
        if (!response.ok) throw new Error(body.error ?? 'Could not load delegated admins.')
        return body.admins ?? []
      })
      .then((rows) => { if (active) { setAdmins(rows); setPermissionDrafts(rows.reduce<Record<string, string[]>>((draft, admin) => { draft[admin.email] = admin.permissions ?? []; return draft }, {})) } })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : 'Could not load delegated admins.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  async function changeAccess(action: 'grant' | 'revoke', target: string) {
    setBusy(true); setError(''); setNotice('')
    try {
      const response = await fetch('/api/admins', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action, email: target }),
      })
      const body = await response.json() as { error?: string }
      if (!response.ok) throw new Error(body.error ?? 'Could not update admin access.')
      setEmail('')
      setNotice(action === 'grant' ? `Owner panel access granted to ${target}.` : `Owner panel access revoked for ${target}.`)
      await load()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not update admin access.')
    } finally { setBusy(false) }
  }

  async function savePermissions(target: string) {
    setBusy(true); setError(''); setNotice('')
    try {
      const response = await fetch('/api/admins', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'permissions', email: target, permissions: permissionDrafts[target] ?? [] }) })
      const body = await response.json() as { error?: string }
      if (!response.ok) throw new Error(body.error ?? 'Could not save permissions.')
      setNotice(`Permissions updated for ${target}.`)
      await load()
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save permissions.') }
    finally { setBusy(false) }
  }

  return <div className="mx-auto max-w-3xl space-y-7">
    <header><p className="font-mono text-[10px] uppercase tracking-[.2em] text-text-3">System / Permissions</p><h1 className="mt-2 flex items-center gap-2 text-xl font-semibold"><ShieldCheck className="size-5" /> Admin access</h1><p className="mt-2 max-w-xl text-sm text-text-2">Give trusted people access to the ETH owner panel. Only a primary owner can grant or revoke access.</p></header>
    <section className="glass space-y-4 rounded-2xl p-5">
      <div><h2 className="text-sm font-medium">Grant admin access</h2><p className="mt-1 text-xs text-text-3">Use the email address they will sign in with through Cloudflare Access.</p></div>
      <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(event) => { event.preventDefault(); if (email.trim()) void changeAccess('grant', email.trim()) }}>
        <input type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.currentTarget.value)} placeholder="person@example.com" className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-background/60 px-3 text-sm outline-none focus:border-white/20" />
        <button type="submit" disabled={busy || !email.trim()} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-foreground px-4 text-xs font-medium text-background disabled:opacity-50"><UserPlus className="size-3.5" /> Grant access</button>
      </form>
    </section>
    {error && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/5 px-3 py-2 text-sm text-rose-200">{error}</p>}
    {notice && <p role="status" className="rounded-lg border border-emerald-400/20 bg-emerald-400/5 px-3 py-2 text-sm text-emerald-200">{notice}</p>}
    <section className="glass overflow-hidden rounded-2xl">
      <div className="border-b border-border px-4 py-3"><h2 className="text-sm font-medium">Delegated admins</h2><p className="mt-1 text-xs text-text-3">Choose exactly which owner-panel sections each delegated admin can view and change. Every API action is checked against the saved permission list.</p></div>
      {loading ? <p className="p-5 text-sm text-text-3">Loading access list…</p> : admins.length ? <ul className="divide-y divide-white/[.06]">{admins.map((admin) => <li key={admin.email} className="space-y-4 p-4"><div className="flex flex-wrap items-center gap-3"><div className="grid size-9 place-items-center rounded-full bg-white/[.05]"><ShieldCheck className="size-4 text-text-2" /></div><div className="min-w-0 flex-1"><p className="truncate text-sm">{admin.email}</p><p className="text-[11px] text-text-3">Admin · granted by {admin.grantedBy}</p></div><button type="button" disabled={busy} onClick={() => void changeAccess('revoke', admin.email)} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-rose-400/20 px-2.5 text-xs text-rose-200 disabled:opacity-50"><UserRoundX className="size-3.5" /> Revoke</button></div><div className="grid gap-4 rounded-xl border border-border bg-background/40 p-3 sm:grid-cols-2">{permissionGroups.map((group) => <fieldset key={group.title} className="space-y-2"><legend className="mb-1 text-[10px] font-semibold uppercase tracking-[.14em] text-text-3">{group.title}</legend>{group.items.map(([key,label]) => <label key={key} className="flex items-center gap-2 text-xs text-text-2"><input type="checkbox" checked={(permissionDrafts[admin.email] ?? []).includes(key)} onChange={(event) => { const checked = event.currentTarget.checked; setPermissionDrafts((current) => ({ ...current, [admin.email]: checked ? [...(current[admin.email] ?? []), key] : (current[admin.email] ?? []).filter((item) => item !== key) })) }} />{label}</label>)}</fieldset>)}</div><div className="flex justify-end"><button type="button" disabled={busy} onClick={() => void savePermissions(admin.email)} className="h-8 rounded-md bg-foreground px-3 text-xs font-medium text-background disabled:opacity-50">Save permissions</button></div></li>)}</ul> : <p className="p-5 text-sm text-text-3">No delegated admins yet.</p>}
    </section>
    <p className="text-xs leading-relaxed text-text-3">Important: Cloudflare Access must also permit the invited email to reach the site. The ETH server checks this database allowlist independently, so access is denied until both layers permit the account. Delegated admins cannot grant access to anyone else or revoke primary owners.</p>
  </div>
}
