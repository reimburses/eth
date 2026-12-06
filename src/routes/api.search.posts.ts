import { env } from 'cloudflare:workers'
import { createFileRoute } from '@tanstack/react-router'
import { json } from '@/lib/server/discord-admin'

type Statement = { bind(...values: (string | number)[]): Statement; all<T>(): Promise<{ results?: T[] }>; first<T>(): Promise<T | null> }
type Database = { prepare(query: string): Statement }
function database() {
  const db = (env as unknown as { DB?: Database }).DB
  if (!db) throw new Error('Database is not configured.')
  return db
}

export const Route = createFileRoute('/api/search/posts')({
  server: { handlers: { GET: async ({ request }) => {
    try {
      const url = new URL(request.url)
      const q = (url.searchParams.get('q') ?? '').trim().slice(0, 100)
      const media = url.searchParams.get('media') ?? 'all'
      const sort = url.searchParams.get('sort') ?? 'newest'
      const page = Math.max(1, Math.min(1000, Number(url.searchParams.get('page')) || 1))
      const limit = Math.max(1, Math.min(50, Number(url.searchParams.get('limit')) || 20))
      if (!['all', 'images', 'videos', 'text'].includes(media) || !['newest', 'oldest', 'popular'].includes(sort)) return json({ error: 'Unsupported search filter.' }, 400)
      const conditions = ["a.account_status = 'active'", "ep.account_state = 'active'", "ep.visibility IN ('public','unlisted')", "p.deleted_at IS NULL"]
      const values: (string | number)[] = []
      if (q) { conditions.push('p.body LIKE ?'); values.push('%' + q.replace(/[\\%_]/g, '\\$&') + '%') }
      if (media === 'images') conditions.push("ma.content_type LIKE 'image/%'")
      if (media === 'videos') conditions.push("ma.content_type LIKE 'video/%'")
      if (media === 'text') conditions.push('p.media_asset_id IS NULL')
      const where = conditions.join(' AND ')
      const order = sort === 'oldest' ? 'p.created_at ASC' : sort === 'popular' ? '(SELECT COUNT(*) FROM eth_social_post_reactions r WHERE r.post_id = p.id) DESC, p.created_at DESC' : 'p.created_at DESC'
      const db = database()
      const count = await db.prepare(`SELECT COUNT(*) AS total FROM eth_social_posts p LEFT JOIN media_assets ma ON ma.id = p.media_asset_id JOIN accounts a ON a.id = p.account_id JOIN profiles pr ON pr.account_id = a.id JOIN eth_profiles ep ON ep.id = pr.id WHERE ${where}`).bind(...values).first<{ total: number }>()
      const rows = await db.prepare(`SELECT p.id, p.body, p.media_asset_id AS mediaAssetId, ma.content_type AS mediaContentType, p.created_at AS createdAt, ep.username, ep.display_name AS displayName, ep.avatar_url AS avatarUrl, ep.accent, (SELECT COUNT(*) FROM eth_social_post_reactions r WHERE r.post_id = p.id) AS reactions, (SELECT COUNT(*) FROM eth_social_comments c WHERE c.post_id = p.id) AS comments FROM eth_social_posts p LEFT JOIN media_assets ma ON ma.id = p.media_asset_id JOIN accounts a ON a.id = p.account_id JOIN profiles pr ON pr.account_id = a.id JOIN eth_profiles ep ON ep.id = pr.id WHERE ${where} ORDER BY ${order} LIMIT ? OFFSET ?`).bind(...values, limit, (page - 1) * limit).all<Record<string, unknown>>()
      const total = Number(count?.total ?? 0)
      return json({ results: rows.results ?? [], pagination: { page, limit, total, pages: Math.ceil(total / limit) }, filters: { q, media, sort } })
    } catch (error) {
      console.error('Post search failed:', error)
      return json({ error: 'Could not search posts.' }, 500)
    }
  } } },
})
