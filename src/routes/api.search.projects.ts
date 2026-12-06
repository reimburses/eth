import { createFileRoute } from '@tanstack/react-router'
import { listPublicMembers } from '@/lib/server/member-data'
import { json } from '@/lib/server/discord-admin'

export const Route = createFileRoute('/api/search/projects')({
  server: { handlers: { GET: async ({ request }) => {
    try {
      const url = new URL(request.url)
      const q = (url.searchParams.get('q') ?? '').trim().toLowerCase().slice(0, 100)
      const category = (url.searchParams.get('category') ?? '').trim().toLowerCase().slice(0, 60)
      const status = (url.searchParams.get('status') ?? '').trim().toLowerCase().slice(0, 40)
      const technology = (url.searchParams.get('technology') ?? '').trim().toLowerCase().slice(0, 60)
      const sort = url.searchParams.get('sort') ?? 'relevance'
      const page = Math.max(1, Math.min(1000, Number(url.searchParams.get('page')) || 1))
      const limit = Math.max(1, Math.min(50, Number(url.searchParams.get('limit')) || 20))
      const members = await listPublicMembers()
      const projects = members.flatMap(member => member.projects.map(project => ({ ...project, username: member.username, displayName: member.displayName, avatarUrl: member.avatarUrl, accent: member.accent })))
        .filter(project => {
          const searchable = [project.title, project.summary, project.category, ...project.technologies, project.username].join(' ').toLowerCase()
          return (!q || searchable.includes(q))
            && (!category || project.category.toLowerCase() === category)
            && (!status || project.status.toLowerCase() === status)
            && (!technology || project.technologies.some(value => value.toLowerCase().includes(technology)))
        })
      projects.sort((a, b) => sort === 'newest' ? b.id.localeCompare(a.id)
        : sort === 'title' ? a.title.localeCompare(b.title)
        : Number(b.featured) - Number(a.featured) || a.title.localeCompare(b.title))
      const total = projects.length
      return json({ results: projects.slice((page - 1) * limit, page * limit), pagination: { page, limit, total, pages: Math.ceil(total / limit) }, filters: { q, category, status, technology, sort } })
    } catch (error) {
      console.error('Project search failed:', error)
      return json({ error: 'Could not search projects.' }, 500)
    }
  } } },
})
