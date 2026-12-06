import { env } from 'cloudflare:workers'
import { createFileRoute } from '@tanstack/react-router'
import { currentAccount } from '@/lib/server/auth'
import { json } from '@/lib/server/discord-admin'
type Statement = { bind(...values: (string | number)[]): Statement; all<T>(): Promise<{ results?: T[] }> }
type Database = { prepare(query: string): Statement }
function database() { const db = (env as unknown as { DB?: Database }).DB; if (!db) throw new Error('Database is not configured.'); return db }
export const Route = createFileRoute('/api/social/stories')({
  server: { handlers: { GET: async ({ request }) => {
    try {
      const account = await currentAccount(request), now = Date.now()
      const rows = await database().prepare(`
        SELECT s.id,s.caption,s.media_asset_id AS mediaAssetId,s.created_at AS createdAt,s.expires_at AS expiresAt,
          ep.username,ep.display_name AS displayName,ep.avatar_url AS avatarUrl,ep.accent,
          EXISTS(SELECT 1 FROM eth_social_story_views v WHERE v.story_id=s.id AND v.viewer_id=?) AS viewed
        FROM eth_social_stories s JOIN accounts a ON a.id=s.account_id JOIN profiles p ON p.account_id=a.id
        JOIN eth_profiles ep ON ep.id=p.id
        WHERE s.expires_at>? AND a.account_status='active' AND ep.account_state='active'
          AND ep.visibility IN ('public','unlisted')
          AND (s.audience='public' OR s.account_id=? OR EXISTS(SELECT 1 FROM eth_social_close_friends cf WHERE cf.account_id=s.account_id AND cf.friend_id=?))
        ORDER BY s.created_at DESC LIMIT 100
      `).bind(account?.id ?? '',now,account?.id ?? '',account?.id ?? '').all<Record<string, unknown>>()
      return json({ stories: rows.results ?? [] })
    } catch (error) { console.error('Social stories load failed:',error); return json({ error:'Could not load stories.' },500) }
  } } },
})
