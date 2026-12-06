import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'
import { getSiteMetadata } from '@/lib/site-metadata.functions'

import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { NotFoundPage } from '@/components/error-pages'
import { SiteAudio } from '@/components/eth/site-audio'
import { ChristmasSnow } from '@/components/eth/christmas-snow'
import { PlatformRuntime } from '@/components/eth/platform-runtime'
import { AnnouncementBanner } from '@/components/eth/announcement-banner'

import '../styles.css'

const siteName = 'ETH'
const siteDescription = 'A place for your identity. An invite-only home for people, projects and the things they build.'

export const Route = createRootRoute({
  loader: () => getSiteMetadata(),
  head: ({ loaderData }) => {
    const title = loaderData?.title || siteName
    const description = loaderData?.description || siteDescription
    const image = loaderData?.image || ''
    return {
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      ...(image ? [{ property: 'og:image', content: image }, { name: 'twitter:image', content: image }] : []),
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: image ? 'summary_large_image' : 'summary' },
      { name: 'theme-color', content: '#08090B' },
      { property: 'og:url', content: 'https://ethereums.me' },
    ],
    links: [
      { rel: 'canonical', href: 'https://ethereums.me' },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
      { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400;500&display=swap' },
    ],
    }
  },
  shellComponent: RootDocument,
  notFoundComponent: NotFoundPage,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head><HeadContent /></head>
      <body>
        <AnnouncementBanner />
        <TooltipProvider>{children}</TooltipProvider>
        <PlatformRuntime />
        <ChristmasSnow />
        <SiteAudio />
        <Toaster position="bottom-center" />
        <Scripts />
      </body>
    </html>
  )
}
