import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { platformSettings } from '../../db/schema'

export type HomepageSettings = {
  eyebrow: string
  headline: string
  description: string
  primaryLabel: string
  primaryUrl: string
  showCommunityStats: boolean
  showFeaturedMembers: boolean
}

const defaults: HomepageSettings = {
  eyebrow: 'ETH',
  headline: 'A private network.',
  description: 'Invite-only profiles and projects.',
  primaryLabel: 'Discover',
  primaryUrl: '/discover',
  showCommunityStats: true,
  showFeaturedMembers: true,
}

export const getHomepageSettings = createServerFn({ method: 'GET' }).handler(async (): Promise<HomepageSettings> => {
  try {
    const [row] = await db.select({ value: platformSettings.value })
      .from(platformSettings)
      .where(eq(platformSettings.key, 'homepage'))
      .limit(1)
    const value = row?.value ?? {}
    return {
      eyebrow: typeof value.eyebrow === 'string' ? value.eyebrow.slice(0, 40) : defaults.eyebrow,
      headline: typeof value.headline === 'string' ? value.headline.slice(0, 100) : defaults.headline,
      description: typeof value.description === 'string' ? value.description.slice(0, 240) : defaults.description,
      primaryLabel: typeof value.primaryLabel === 'string' ? value.primaryLabel.slice(0, 32) : defaults.primaryLabel,
      primaryUrl: typeof value.primaryUrl === 'string' && /^\\/(?!\\/)/.test(value.primaryUrl) ? value.primaryUrl.slice(0, 120) : defaults.primaryUrl,
      showCommunityStats: value.showCommunityStats !== false,
      showFeaturedMembers: value.showFeaturedMembers !== false,
    }
  } catch {
    return defaults
  }
})
