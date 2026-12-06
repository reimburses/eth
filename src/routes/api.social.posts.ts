import { env } from 'cloudflare:workers'
import { createFileRoute } from '@tanstack/react-router'
import { allowRateLimitedAction, currentAccount } from '@/lib/server/auth'
import { json, originAllowed } from '@/lib/server/discord-admin'
type Statement = { bind(...values: (string | number | null)[]): Statement; first<T>(): Promise<T | null>; all<T>(): Promise<{ results?: T[] }>; run(): Promise<unknown> }
type Database = { prepare(query: string): Statement }
function database() { const db = (env as unknown as { DB?: Database }).DB; if (!db) throw new Error('Database is not configured.'); return db }
export const Route = createFileRoute('/api/social/posts')({
  server: { handlers: {
    GET: async ({ request }) => {
      try {
        const url = new URL(request.url), account = await currentAccount(request)
        const page = Math.max(1, Number(url.searchParams.get('page')) || 1), limit = Math.max(1, Math.min(50, Number(url.searchParams.get('limit')) || 20))
        const sort = url.searchParams.get('sort') === 'popular' ? '(SELECT COUNT(*) FROM eth_social_post_reactions r WHERE r.post_id = p.id) DESC, p.created_at DESC' : 'p.created_at DESC'
        const q = (url.searchParams.get('q') ?? '').trim().slice(0, 100)
        const conditions = ["a.account_status = 'active'", "ep.account_state = 'active'", "ep.visibility IN ('public','unlisted')"]
        const values: (string | number | null)[] = [account?.id ?? '']
        if (q) { conditions.push('p.body LIKE ?'); values.push('%' + q + '%') }
        const where = conditions.join(' AND '), db = database()
        const rows = await db.prepare(`SELECT p.id,p.body,p.media_asset_id AS mediaAssetId,ma.content_type AS mediaContentType,p.created_at AS createdAt,ep.username,ep.display_name AS displayName,ep.avatar_url AS avatarUrl,ep.accent,(SELECT COUNT(*) FROM eth_social_post_reactions r WHERE r.post_id=p.id) AS reactions,(SELECT COUNT(*) FROM eth_social_comments c WHERE c.post_id=p.id) AS comments,EXISTS(SELECT 1 FROM eth_social_post_reactions r WHERE r.post_id=p.id AND r.account_id=?) AS liked,EXISTS(SELECT 1 FROM eth_social_bookmarks b WHERE b.post_id=p.id AND b.account_id=?) AS bookmarked FROM eth_social_posts p LEFT JOIN media_assets ma ON ma.id=p.media_asset_id JOIN accounts a ON a.id=p.account_id JOIN profiles pr ON pr.account_id=a.id JOIN eth_profiles ep ON ep.id=pr.id WHERE ${where} ORDER BY ${sort} LIMIT ? OFFSET ?`).bind(account?.id ?? '', account?.id ?? '', ...values, limit, (page-1)*limit).all<Record<string, unknown>>()
        return json({ posts: rows.results ?? [], page, limit })
      } catch (error) { console.error('Social posts listing failed:', error); return json({ error: 'Could not load posts.' }, 500) }
    },
    POST: async ({ request }) => {
      try {
        if (!originAllowed(request)) return json({ error: 'Invalid request origin.' }, 403)
        const account = await currentAccount(request)
        if (!account) return json({ error: 'Sign in to publish a post.' }, 401)
        if (!(await allowRateLimitedAction('social-post-create', account.id, 10, 60 * 60 * 1000))) return json({ error: 'You are posting too quickly.' }, 429)
        let body: { body?: unknown; mediaAssetId?: unknown }
        try { body = await request.json() as typeof body } catch { return json({ error: 'Invalid request body.' }, 400) }
        const text = typeof body.body === 'string' ? body.body.trim() : ''
        const mediaId = typeof body.mediaAssetId === 'string' ? body.mediaAssetId : null
        if (text.length > 2000 || (!text && !mediaId)) return json({ error: 'Posts need text or an attachment, with text under 2,000 characters.' }, 400)
        const db = database()
        if (mediaId) {
          const media = await db.prepare("SELECT id FROM media_assets WHERE id = ? AND owner_account_id = ? AND category = 'social_post' AND (content_type LIKE 'image/%' OR content_type LIKE 'video/%') LIMIT 1").bind(mediaId, account.id).first<{ id: string }>()
          if (!media) return json({ error: 'That attachment is not available.' }, 400)
        }
        const id = crypto.randomUUID(), now = Date.now()
        await db.prepare('INSERT INTO eth_social_posts (id, account_id, body, media_asset_id, created_at) VALUES (?, ?, ?, ?, ?)').bind(id, account.id, text, mediaId, now).run()
        return json({ ok: true, post: { id, body: text, mediaAssetId: mediaId, createdAt: now } }, 201)
      } catch (error) { console.error('Social post create failed:', error); return json({ error: 'Could not publish your post.' }, 500) }
    },
  } },
})
