import { createServerFn } from '@tanstack/react-start'
import { eq } from 'drizzle-orm'
import { db } from '../../db'
import { platformSettings } from '../../db/schema'

const defaultTitle = 'ETH'
const defaultDescription = 'private group on Discord'

export const getSiteMetadata = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const [seoRow, settingsRow] = await Promise.all([
      db.select({ value: platformSettings.value }).from(platformSettings).where(eq(platformSettings.key, 'seo')).limit(1),
      db.select({ value: platformSettings.value }).from(platformSettings).where(eq(platformSettings.key, 'settings')).limit(1),
    ])
    const value = seoRow[0]?.value ?? {}
    const siteSettings = settingsRow[0]?.value ?? {}
    const title = typeof value.title === 'string' && value.title.trim() ? value.title.trim().slice(0, 100) : typeof siteSettings.siteName === 'string' ? siteSettings.siteName.trim().slice(0, 100) : ''
    const legacyDescription = 'A place for your identity. An invite-only home for people, projects and the things they build.'
    const savedDescription = typeof siteSettings.siteDescription === 'string' ? siteSettings.siteDescription.trim() : ''
    const description = typeof value.description === 'string' && value.description.trim() ? value.description.trim().slice(0, 300) : savedDescription && savedDescription !== legacyDescription ? savedDescription.slice(0, 300) : ''
    const rawImage = typeof value.image === 'string' ? value.image.trim() : ''
    let image = ''
    if (rawImage) {
      try {
        const parsed = new URL(rawImage, 'https://ethereums.me')
        if (parsed.protocol === 'https:') image = parsed.toString()
      } catch {
        image = ''
      }
    }
    return { title: title || defaultTitle, description: description || defaultDescription, image }
  } catch {
    return { title: defaultTitle, description: defaultDescription, image: '' }
  }
})
