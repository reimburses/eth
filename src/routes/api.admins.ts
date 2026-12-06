import { createFileRoute } from '@tanstack/react-router'
import { asc, eq } from 'drizzle-orm'
import { db } from '../../db'
import { delegatedAdmins, ownerAuditLog } from '../../db/schema'
import { isPrimaryOwnerEmail, json, originAllowed, verifyOwner } from '@/lib/server/discord-admin'

export const Route = createFileRoute('/api/admins')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const actor = await verifyOwner(request)
        if (!actor || !isPrimaryOwnerEmail(actor)) return json({ error: 'Only a primary owner can manage delegated admins.' }, 403)
        const admins = await db.select().from(delegatedAdmins).orderBy(asc(delegatedAdmins.createdAt))
        return json({ admins })
      },
      POST: async ({ request }) => {
        if (!originAllowed(request)) return json({ error: 'Origin rejected' }, 403)
        const actor = await verifyOwner(request)
        if (!actor || !isPrimaryOwnerEmail(actor)) return json({ error: 'Only a primary owner can manage delegated admins.' }, 403)
        try {
          const body = await request.json() as { action?: string; email?: string; permissions?: string[] }
          const email = String(body.email ?? '').trim().toLowerCase()
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json({ error: 'Enter a valid email address.' }, 400)
          if (isPrimaryOwnerEmail(email)) return json({ error: 'Primary owners are managed through the deployment owner allowlist.' }, 400)
          if (body.action === 'grant') {
            await db.insert(delegatedAdmins).values({ email, role: 'admin', permissions: ['dashboard'], grantedBy: actor })
              .onConflictDoUpdate({ target: delegatedAdmins.email, set: { role: 'admin', permissions: ['dashboard'], grantedBy: actor } })
            await db.insert(ownerAuditLog).values({ actor, action: 'admin.grant', details: { email, role: 'admin' } })
            return json({ ok: true, email })
          }
          if (body.action === 'permissions') {
            const allowed = new Set(['dashboard','members','profiles','discord','invitations','badges','homepage','entrance','appearance','templates','effects','cursor','sounds','music','discovery','comments','reactions','arcade','moderation','appeals','announcements','media','analytics','integrations','audit','seo','settings'])
            const permissions = [...new Set((Array.isArray(body.permissions) ? body.permissions : []).filter((item): item is string => typeof item === 'string' && allowed.has(item)))]
            if (permissions.length > 27) return json({ error: 'Too many permissions.' }, 400)
            const [existing] = await db.select({ email: delegatedAdmins.email }).from(delegatedAdmins).where(eq(delegatedAdmins.email, email)).limit(1)
            if (!existing) return json({ error: 'That delegated admin was not found.' }, 404)
            await db.update(delegatedAdmins).set({ permissions, grantedBy: actor }).where(eq(delegatedAdmins.email, email))
            await db.insert(ownerAuditLog).values({ actor, action: 'admin.permissions.update', details: { email, permissions } })
            return json({ ok: true, email, permissions })
          }
          if (body.action === 'revoke') {
            const deleted = await db.delete(delegatedAdmins).where(eq(delegatedAdmins.email, email)).returning({ email: delegatedAdmins.email })
            if (!deleted.length) return json({ error: 'That delegated admin was not found.' }, 404)
            await db.insert(ownerAuditLog).values({ actor, action: 'admin.revoke', details: { email } })
            return json({ ok: true, email })
          }
          return json({ error: 'Unknown action.' }, 400)
        } catch (error) {
          return json({ error: error instanceof Error ? error.message : 'Admin access update failed.' }, 400)
        }
      },
    },
  },
})
