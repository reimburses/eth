import { env } from 'cloudflare:workers'
import { createFileRoute } from '@tanstack/react-router'
import { allowRateLimitedAction, currentAccount } from '@/lib/server/auth'
import { json, originAllowed } from '@/lib/server/discord-admin'
type Statement = { bind(...values: (string | number)[]): Statement; first<T>(): Promise<T | null>; all<T>(): Promise<{ results?: T[] }>; run(): Promise<unknown> }
type Database = { prepare(query: string): Statement }
function database() { const db = (env as unknown as { DB?: Database }).DB; if (!db) throw new Error('Database is not configured.'); return db }
export const Route = createFileRoute('/api/social/groupchats/$chatId/messages')({
  server: { handlers: {
    GET: async ({ request, params }) => {
      try {
        const account = await currentAccount(request)
        if (!account) return json({ error: 'Sign in to view messages.' }, 401)
        const db = database()
        const membership = await db.prepare('SELECT role FROM eth_social_participants WHERE conversation_id = ? AND account_id = ?').bind(params.chatId, account.id).first<{ role: string }>()
        if (!membership) return json({ error: 'Group chat not found.' }, 404)
        const url = new URL(request.url)
        const before = Math.max(0, Number(url.searchParams.get('before')) || Date.now() + 1)
        const limit = Math.max(1, Math.min(100, Number(url.searchParams.get('limit')) || 50))
        const rows = await db.prepare(`
          SELECT m.id, m.body, m.media_asset_id AS mediaAssetId, m.created_at AS createdAt, m.edited_at AS editedAt,
            m.sender_id AS senderId, ep.username AS senderUsername, ep.display_name AS senderDisplayName,
            ep.avatar_url AS senderAvatarUrl, (m.sender_id = ?) AS mine
          FROM eth_social_messages m JOIN accounts a ON a.id = m.sender_id
          JOIN profiles p ON p.account_id = a.id JOIN eth_profiles ep ON ep.id = p.id
          WHERE m.conversation_id = ? AND m.deleted_at IS NULL AND m.created_at < ?
          ORDER BY m.created_at DESC LIMIT ?
        `).bind(account.id, params.chatId, before, limit).all<Record<string, unknown>>()
        return json({ messages: (rows.results ?? []).reverse(), role: membership.role })
      } catch (error) { console.error('Group chat messages failed:', error); return json({ error: 'Could not load messages.' }, 500) }
    },
    POST: async ({ request, params }) => {
      try {
        if (!originAllowed(request)) return json({ error: 'Invalid request origin.' }, 403)
        const account = await currentAccount(request)
        if (!account) return json({ error: 'Sign in to send messages.' }, 401)
        if (!(await allowRateLimitedAction('groupchat-message', account.id, 40, 60_000))) return json({ error: 'You are sending messages too quickly.' }, 429)
        let body: { body?: unknown }
        try { body = await request.json() as typeof body } catch { return json({ error: 'Invalid request body.' }, 400) }
        const message = typeof body.body === 'string' ? body.body.trim() : ''
        if (!message || message.length > 2000) return json({ error: 'Messages must contain 1–2,000 characters.' }, 400)
        const db = database()
        const member = await db.prepare('SELECT 1 AS found FROM eth_social_participants WHERE conversation_id = ? AND account_id = ?').bind(params.chatId, account.id).first<{ found: number }>()
        if (!member) return json({ error: 'Group chat not found.' }, 404)
        const id = crypto.randomUUID(), now = Date.now()
        await db.prepare('INSERT INTO eth_social_messages (id, conversation_id, sender_id, body, created_at) VALUES (?, ?, ?, ?, ?)').bind(id, params.chatId, account.id, message, now).run()
        await db.prepare('UPDATE eth_social_conversations SET updated_at = ? WHERE id = ?').bind(now, params.chatId).run()
        return json({ ok: true, message: { id, body: message, createdAt: now, senderId: account.id } }, 201)
      } catch (error) { console.error('Group chat message send failed:', error); return json({ error: 'Could not send message.' }, 500) }
    },
  } },
})
