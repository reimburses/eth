import { createFileRoute } from '@tanstack/react-router'
import { listPublicMembers } from '@/lib/server/member-data'
import { json } from '@/lib/server/discord-admin'

export const Route = createFileRoute('/api/search/people')({
  server: { handlers: { GET: async ({ request }) => {
    try {
      const url = new URL(request.url)
      const q = (url.searchParams.get('q') ?? '').trim().toLowerCase().slice(0, 100)
      const badge = (url.searchParams.get('badge') ?? '').trim().toLowerCase().slice(0, 60)
      const skill = (url.searchParams.get('skill') ?? '').trim().toLowerCase().slice(0, 60)
      const location = (url.searchParams.get('location') ?? '').trim().toLowerCase().slice(0, 80)
      const sort = url.searchParams.get('sort') ?? 'relevance'
      const page = Math.max(1, Math.min(1000, Number(url.searchParams.get('page')) || 1))
      const limit = Math.max(1, Math.min(50, Number(url.searchParams.get('limit')) || 20))
      const members = await listPublicMembers()
      const filtered = members.filter(member => {
        const searchable = [member.username, member.displayName, member.title ?? '', member.bio, member.status ?? '', ...member.badges, ...member.skills, ...member.projects.map(project => project.title)].join(' ').toLowerCase()
        return (!q || searchable.includes(q))
          && (!badge || member.badges.some(value => value.toLowerCase() === badge) || member.badgeDetails.some(value => value.name.toLowerCase() === badge))
          && (!skill || member.skills.some(value => value.toLowerCase().includes(skill)))
          && (!location || (member.location ?? '').toLowerCase().includes(location))
      })
      filtered.sort((a, b) => sort === 'newest' ? b.joined.localeCompare(a.joined)
        : sort === 'likes' ? b.stats.likes - a.stats.likes
        : sort === 'views' ? b.stats.views - a.stats.views
        : sort === 'username' ? a.username.localeCompare(b.username)
        : Number(b.featured) - Number(a.featured) || b.stats.views + b.stats.likes * 4 - (a.stats.views + a.stats.likes * 4))
      const total = filtered.length
      return json({ results: filtered.slice((page - 1) * limit, page * limit).map(member => { const safe = { ...member }; delete (safe as typeof safe & { email?: unknown }).email; delete (safe as typeof safe & { invitedBy?: unknown }).invitedBy; return safe }), pagination: { page, limit, total, pages: Math.ceil(total / limit) }, filters: { q, badge, skill, location, sort } })
    } catch (error) {
      console.error('People search failed:', error)
      return json({ error: 'Could not search members.' }, 500)
    }
  } } },
})
