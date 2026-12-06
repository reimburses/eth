import { env } from 'cloudflare:workers'
import { createFileRoute } from '@tanstack/react-router'
import { allowRateLimitedAction, currentAccount } from '@/lib/server/auth'
import { json, originAllowed } from '@/lib/server/discord-admin'
type Statement = { bind(...values: (string | number)[]): Statement; first<T>(): Promise<T | null>; all<T>(): Promise<{ results?: T[] }>; run(): Promise<unknown> }
type Database = { prepare(query: string): Statement }
function database() { const db = (env as unknown as { DB?: Database }).DB; if (!db) throw new Error('Database is not configured.'); return db }
export const Route = createFileRoute('/api/social/posts/$postId/comments')({
  server: { handlers: {
    GET: async ({ request, params }) => {
      try {
        const post = await database().prepare("SELECT p.id FROM eth_social_posts p JOIN accounts a ON a.id=p.account_id JOIN profiles pr ON pr.account_id=a.id JOIN eth_profiles ep ON ep.id=pr.id WHERE p.id=? AND a.account_status='active' AND ep.account_state='active' AND ep.visibility IN ('public','unlisted')").bind(params.postId).first<{ id: string }>()
        if (!post) return json({ error: 'Post not found.' }, 404)
        const rows = await database().prepare("SELECT c.id,c.body,c.created_at AS createdAt,ep.username,ep.display_name AS displayName,ep.avatar_url AS avatarUrl FROM eth_social_comments c JOIN accounts a ON a.id=c.account_id JOIN profiles p ON p.account_id=a.id JOIN eth_profiles ep ON ep.id=p.id WHERE c.post_id=? AND a.account_status='active' ORDER BY c.created_at ASC LIMIT 100").bind(params.postId).all<Record<string, unknown>>()
        return json({ comments: rows.results ?? [] })
      } catch (error) { console.error('Social comments load failed:', error); return json({ error: 'Could not load comments.' }, 500) }
    },
    POST: async ({ request, params }) => {
      try {
        if (!originAllowed(request)) return json({ error: 'Invalid request origin.' }, 403)
        const account = await currentAccount(request)
        if (!account) return json({ error: 'Sign in to comment.' }, 401)
        if (!(await allowRateLimitedAction('social-comment', account.id, 30, 60 * 60 * 1000))) return json({ error: 'You are commenting too quickly.' }, 429)
        let body: { body?: unknown }
        try { body = await request.json() as typeof body } catch { return json({ error: 'Invalid request body.' }, 400) }
        const text = typeof body.body === 'string' ? body.body.trim() : ''
        if (!text || text.length > 1000) return json({ error: 'Comments must contain 1–1,000 characters.' }, 400)
        const db = database()
        const post = await db.prepare("SELECT p.account_id FROM eth_social_posts p JOIN accounts a ON a.id=p.account_id JOIN profiles pr ON pr.account_id=a.id JOIN eth_profiles ep ON ep.id=pr.id WHERE p.id=? AND a.account_status='active' AND ep.account_state='active' AND ep.visibility IN ('public','unlisted')").bind(params.postId).first<{ account_id: string }>()
        if (!post) return json({ error: 'Post not found.' }, 404)
        const id = crypto.randomUUID(), now = Date.now()
        await db.prepare('INSERT INTO eth_social_comments (id,post_id,account_id,body,created_at) VALUES (?,?,?,?,?)').bind(id,params.postId,account.id,text,now).run()
        return json({ ok: true, comment: { id, body: text, createdAt: now } }, 201)
      } catch (error) { console.error('Social comment create failed:', error); return json({ error: 'Could not add your comment.' }, 500) }
    },
  } },
})
