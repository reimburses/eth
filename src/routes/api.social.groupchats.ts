import { env } from 'cloudflare:workers'
import { createFileRoute } from '@tanstack/react-router'
import { currentAccount } from '@/lib/server/auth'
import { json } from '@/lib/server/discord-admin'
type Statement = { bind(...values: (string | number)[]): Statement; all<T>(): Promise<{ results?: T[] }> }
type Database = { prepare(query: string): Statement }
function database() { const db = (env as unknown as { DB?: Database }).DB; if (!db) throw new Error('Database is not configured.'); return db }
export const Route = createFileRoute('/api/social/groupchats')({
  server: { handlers: { GET: async ({ request }) => {
    try {
      const account = await currentAccount(request)
      if (!account) return json({ error: 'Sign in to view your group chats.' }, 401)
      const rows = await database().prepare(`
        SELECT c.id, c.title, c.description, c.avatar_asset_id AS avatarAssetId, c.created_at AS createdAt, c.updated_at AS updatedAt,
          mine.role, mine.pinned_at AS pinnedAt, mine.muted_until AS mutedUntil,
          (SELECT COUNT(*) FROM eth_social_participants p WHERE p.conversation_id = c.id) AS memberCount,
          (SELECT m.body FROM eth_social_messages m WHERE m.conversation_id = c.id AND m.deleted_at IS NULL ORDER BY m.created_at DESC LIMIT 1) AS lastMessage,
          (SELECT m.created_at FROM eth_social_messages m WHERE m.conversation_id = c.id AND m.deleted_at IS NULL ORDER BY m.created_at DESC LIMIT 1) AS lastMessageAt,
          (SELECT COUNT(*) FROM eth_social_messages m WHERE m.conversation_id = c.id AND m.sender_id <> ? AND m.deleted_at IS NULL AND m.created_at > COALESCE(mine.last_read_at, 0)) AS unread
        FROM eth_social_participants mine JOIN eth_social_conversations c ON c.id = mine.conversation_id
        WHERE mine.account_id = ? AND mine.archived_at IS NULL AND c.title IS NOT NULL
        ORDER BY COALESCE(mine.pinned_at, 0) DESC, c.updated_at DESC LIMIT 100
      `).bind(account.id, account.id).all<Record<string, unknown>>()
      return json({ groupchats: rows.results ?? [] })
    } catch (error) { console.error('Group chat directory failed:', error); return json({ error: 'Could not load group chats.' }, 500) }
  } } },
})
