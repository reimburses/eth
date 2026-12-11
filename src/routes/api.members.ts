import { createFileRoute } from '@tanstack/react-router'
import { asc, eq, inArray } from 'drizzle-orm'
import { db } from '../../db'
import { badges, platformSettings } from '../../db/schema'
import { json } from '@/lib/server/discord-admin'
import { listPublicMembers } from '@/lib/server/member-data'
export const Route = createFileRoute('/api/members')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        const members = url.searchParams.get('settings') === '1' ? [] : await listPublicMembers()
        let rows: { key: string; value: Record<string, unknown> }[] = []
        let badgeDefinitions: { id: string; name: string; description: string; color: string; variant: string }[] = []
        try {
          rows = await db.select({ key: platformSettings.key, value: platformSettings.value })
            .from(platformSettings)
            .where(inArray(platformSettings.key, ['homepage', 'discovery', 'appearance', 'globalBackground', 'templates', 'effects', 'cursor', 'sounds', 'integrations', 'settings', 'arcade', 'experience']))
          badgeDefinitions = await db.select({ id: badges.id, name: badges.name, description: badges.description, color: badges.color, variant: badges.variant }).from(badges).where(eq(badges.visible, true)).orderBy(asc(badges.name))
        } catch {
          // Keep the public directory available while a deployment is awaiting its settings migration.
        }
        const saved = Object.fromEntries(rows.map((row) => [row.key, row.value])) as Record<string, Record<string, unknown>>
        const safeHex = (value: unknown, fallback: string) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback
        const safeString = (value: unknown, fallback: string, max: number) => typeof value === 'string' ? value.slice(0, max) : fallback
        const safeAssetUrl = (value: unknown) => {
          const candidate = safeString(value, '', 1000).trim()
          return /^https:\/\//i.test(candidate) || /^\/(?!\/)/.test(candidate) ? candidate : ''
        }
        const boundedNumber = (value: unknown, fallback: number, min: number, max: number) =>
          typeof value === 'number' && Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback
        const homepage = saved.homepage ?? {}
        const useMinimalHomepageDefaults = homepage.headline === 'A private network.' || homepage.headline === 'A private corner of the internet'
        const homepageHeadline = useMinimalHomepageDefaults ? 'private group on Discord' : safeString(homepage.headline, 'private group on Discord', 100)
        const homepageDescription = useMinimalHomepageDefaults || homepage.description === 'Invite-only profiles and projects.' ? '' : safeString(homepage.description, '', 240)
        const homepagePrimaryLabel = useMinimalHomepageDefaults || homepage.primaryLabel === 'Discover' ? 'discord.gg/eths' : safeString(homepage.primaryLabel, 'discord.gg/eths', 32)
        const rawHomepageUrl = typeof homepage.primaryUrl === 'string' ? homepage.primaryUrl : 'https://discord.gg/eths'
        const homepagePrimaryUrl = useMinimalHomepageDefaults || homepage.primaryLabel === 'Discover'
          ? 'https://discord.gg/eths'
          : /^\/(?!\/)/.test(rawHomepageUrl) || /^https:\/\/(?:discord\.gg|discord\.com\/invite)\//i.test(rawHomepageUrl)
            ? rawHomepageUrl.slice(0, 200)
            : 'https://discord.gg/eths'
        const discovery = saved.discovery ?? {}
        const appearance = saved.appearance ?? {}
        const globalBackground = saved.globalBackground ?? {}
        const templates = saved.templates ?? {}
        const effects = saved.effects ?? {}
        const cursor = saved.cursor ?? {}
        const sounds = saved.sounds ?? {}
        const integrations = saved.integrations ?? {}
        const siteSettings = saved.settings ?? {}
        const arcade = saved.arcade ?? {}
        const supportCandidate = typeof siteSettings.supportContact === 'string' ? siteSettings.supportContact.trim().slice(0, 254) : ''
        let supportContact = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportCandidate) ? supportCandidate : ''
        if (!supportContact) {
          try { const url = new URL(supportCandidate); if (url.protocol === 'https:' && !url.username && !url.password) supportContact = url.toString() } catch { /* invalid support URL */ }
        }
        return json({
          members,
          badgeDefinitions,
          settings: {
            globalBackground: {
              mode: ['black', 'image', 'video'].includes(String(globalBackground.mode)) ? globalBackground.mode : 'black',
              imageUrl: safeAssetUrl(globalBackground.imageUrl),
              mobileImageUrl: safeAssetUrl(globalBackground.mobileImageUrl),
              videoUrl: safeAssetUrl(globalBackground.videoUrl),
              position: ['center center', 'center top', 'center bottom', 'left center', 'right center'].includes(String(globalBackground.position)) ? globalBackground.position : 'center center',
              size: ['cover', 'contain', '100% 100%'].includes(String(globalBackground.size)) ? globalBackground.size : 'cover',
              blur: boundedNumber(globalBackground.blur, 32, 0, 64),
              visibility: boundedNumber(globalBackground.visibility, 78, 0, 100),
              darkness: boundedNumber(globalBackground.darkness, 58, 0, 100),
              brightness: boundedNumber(globalBackground.brightness, 100, 0, 200),
              saturation: boundedNumber(globalBackground.saturation, 90, 0, 200),
              scale: boundedNumber(globalBackground.scale, 110, 100, 160),
              tint: safeHex(globalBackground.tint, '#000000'),
              tintStrength: boundedNumber(globalBackground.tintStrength, 0, 0, 100),
              vignette: globalBackground.vignette !== false,
              grain: globalBackground.grain === true,
              fixed: globalBackground.fixed !== false,
              parallax: boundedNumber(globalBackground.parallax, 0, 0, 100),
              scrollZoom: boundedNumber(globalBackground.scrollZoom, 0, 0, 100),
              showOnIntro: globalBackground.showOnIntro === true,
              showOnOwner: globalBackground.showOnOwner !== false,
              footerNodeLabel: safeString(globalBackground.footerNodeLabel, '', 48),
              footerMusicTitle: safeString(globalBackground.footerMusicTitle, '', 100),
              footerMusicArtist: safeString(globalBackground.footerMusicArtist, '', 100),
            },
            experience: {
              enabled: saved.experience?.enabled === true,
              backgroundColor: safeHex(saved.experience?.backgroundColor, '#050505'),
              backgroundImage: safeString(saved.experience?.backgroundImage, '', 1000),
              backgroundPosition: safeString(saved.experience?.backgroundPosition, 'center center', 80),
              backgroundScale: typeof saved.experience?.backgroundScale === 'number' ? Math.max(100, Math.min(160, saved.experience.backgroundScale)) : 110,
              backgroundOpacity: typeof saved.experience?.backgroundOpacity === 'number' ? Math.max(0, Math.min(100, saved.experience.backgroundOpacity)) : 42,
              ambient: saved.experience?.ambient !== false, fog: saved.experience?.fog !== false,
              vignette: saved.experience?.vignette !== false, grain: saved.experience?.grain !== false,
              portalEnabled: saved.experience?.portalEnabled !== false,
              portalShape: ['organic', 'diamond', 'circle'].includes(String(saved.experience?.portalShape)) ? saved.experience?.portalShape : 'organic',
              portalColor: safeHex(saved.experience?.portalColor, '#111318'),
              portalDuration: typeof saved.experience?.portalDuration === 'number' ? Math.max(300, Math.min(3000, saved.experience.portalDuration)) : 1150,
              parallax: typeof saved.experience?.parallax === 'number' ? Math.max(0, Math.min(100, saved.experience.parallax)) : 34,
              scrollZoom: typeof saved.experience?.scrollZoom === 'number' ? Math.max(0, Math.min(100, saved.experience.scrollZoom)) : 18,
              montageUrl: safeString(saved.experience?.montageUrl, '', 1000),
              glitch: saved.experience?.glitch === true, scanlines: saved.experience?.scanlines === true,
              chromatic: saved.experience?.chromatic === true, respectReducedMotion: saved.experience?.respectReducedMotion !== false,
              studioHeading: safeString(saved.experience?.studioHeading, 'Experience Studio', 60),
              studioIntroText: safeString(saved.experience?.studioIntroText, "Shape ETH's cinematic atmosphere, portal reveal, and scroll behavior.", 180),
              previewEyebrow: safeString(saved.experience?.previewEyebrow, 'A PRIVATE NETWORK', 60),
              previewHeadline: safeString(saved.experience?.previewHeadline, 'Beyond the surface.', 100),
              previewDescription: safeString(saved.experience?.previewDescription, 'A cinematic space for identity, people, and the things they build.', 240),
              previewAction: safeString(saved.experience?.previewAction, 'ENTER THE NETWORK', 48),
              previewTopLeft: safeString(saved.experience?.previewTopLeft, 'ETH / NETWORK', 40),
              previewTopRight: safeString(saved.experience?.previewTopRight, 'EXPERIENCE PREVIEW', 40),
              previewFooterLeft: safeString(saved.experience?.previewFooterLeft, 'SCROLL TO EXPLORE', 40),
              previewFooterRight: safeString(saved.experience?.previewFooterRight, '01 / 04', 24),
            },
            homepage: {
              eyebrow: safeString(homepage.eyebrow, 'ETH', 40),
              headline: homepageHeadline,
              description: homepageDescription,
              primaryLabel: homepagePrimaryLabel,
              primaryUrl: homepagePrimaryUrl,
              showCommunityStats: homepage.showCommunityStats === true,
              showFeaturedMembers: homepage.showFeaturedMembers === true,
              showHeroEyebrow: homepage.showHeroEyebrow !== false,
              showHeroHeadline: homepage.showHeroHeadline !== false,
              showHeroDescription: homepage.showHeroDescription !== false,
              showPrimaryAction: homepage.showPrimaryAction !== false,
              showMemberCount: homepage.showMemberCount !== false,
              membersCountLabel: safeString(homepage.membersCountLabel, 'MEMBERS', 24),
              membersLoadingText: safeString(homepage.membersLoadingText, 'Members appear as you enter the directory.', 120),
              introBrandLabel: safeString(homepage.introBrandLabel, 'ETH', 32),
              introInviteLabel: safeString(homepage.introInviteLabel, 'discord.gg/eths', 80),
              introFooterLabel: safeString(homepage.introFooterLabel, 'PRIVATE NETWORK / BY INVITATION', 80),
              navMembersLabel: safeString(homepage.navMembersLabel, 'Members', 32),
              navDiscordLabel: safeString(homepage.navDiscordLabel, 'Discord', 32),
              navSignInLabel: safeString(homepage.navSignInLabel, 'Sign in', 32),
              footerTermsLabel: safeString(homepage.footerTermsLabel, 'Terms', 32),
              footerPrivacyLabel: safeString(homepage.footerPrivacyLabel, 'Privacy', 32),
              membersTitle: safeString(homepage.membersTitle, 'Members', 40),
              membersSearchPlaceholder: safeString(homepage.membersSearchPlaceholder, 'Search members', 80),
              membersBadgeLabel: safeString(homepage.membersBadgeLabel, 'Badge', 32),
              membersAllBadgesLabel: safeString(homepage.membersAllBadgesLabel, 'All badges', 32),
              membersSortRecentLabel: safeString(homepage.membersSortRecentLabel, 'Recently joined', 32),
              membersSortViewsLabel: safeString(homepage.membersSortViewsLabel, 'Most viewed', 32),
              membersSortLikesLabel: safeString(homepage.membersSortLikesLabel, 'Most liked', 32),
              membersSortAlphaLabel: safeString(homepage.membersSortAlphaLabel, 'A to Z', 32),
              membersResultsLabel: safeString(homepage.membersResultsLabel, 'listed', 32),
              membersNoMatchLabel: safeString(homepage.membersNoMatchLabel, 'No members match those filters.', 100),
              membersEmptyLabel: safeString(homepage.membersEmptyLabel, 'No members yet.', 100),
              membersEmptyHint: safeString(homepage.membersEmptyHint, 'Try another search or clear the selected filters.', 120),
              membersClearFiltersLabel: safeString(homepage.membersClearFiltersLabel, 'Clear filters', 32),
              membersEyebrow: safeString(homepage.membersEyebrow, 'THE NETWORK / PEOPLE', 48),
              membersDescription: safeString(homepage.membersDescription, 'The people behind ETH.', 140),
              membersViewAllLabel: safeString(homepage.membersViewAllLabel, 'VIEW ALL MEMBERS', 40),
              showMembersSection: homepage.showMembersSection !== false,
              showMemberSearch: homepage.showMemberSearch !== false,
              siteBrandLabel: safeString(homepage.siteBrandLabel, 'ethereums.me', 40),
            },
            discovery: {
              enabled: discovery.enabled !== false,
              showNewMembers: discovery.showNewMembers !== false,
              showFeatured: discovery.showFeatured !== false,
              showProjects: discovery.showProjects !== false,
              maxFeatured: typeof discovery.maxFeatured === 'number' ? Math.max(1, Math.min(24, Math.floor(discovery.maxFeatured))) : 6,
            },
            appearance: {
              accent: safeHex(appearance.accent, '#758DEB'),
              surface: ['near-black', 'soft-black', 'midnight'].includes(String(appearance.surface)) ? appearance.surface : 'near-black',
              density: appearance.density === 'compact' ? 'compact' : 'comfortable',
              grain: appearance.grain !== false,
              vignette: appearance.vignette !== false,
            },
            templates: {
              defaultLayout: ['default', 'portfolio', 'minimal'].includes(String(templates.defaultLayout)) ? templates.defaultLayout : 'default',
              enabledLayouts: safeString(templates.enabledLayouts, 'default, portfolio, minimal', 100),
              allowCustomAccent: templates.allowCustomAccent !== false,
              allowCustomBackground: templates.allowCustomBackground !== false,
            },
            effects: {
              defaultEffect: ['none', 'glow', 'scanlines', 'grain'].includes(String(effects.defaultEffect)) ? effects.defaultEffect : 'none',
              allowProfileEffects: effects.allowProfileEffects !== false,
              transitions: effects.transitions !== false,
            },
            cursor: {
              enabled: cursor.enabled === true,
              imageUrl: safeAssetUrl(cursor.imageUrl),
              size: boundedNumber(cursor.size, 40, 16, 128),
              hotspotX: boundedNumber(cursor.hotspotX, 4, 0, 127),
              hotspotY: boundedNumber(cursor.hotspotY, 4, 0, 127),
              fallback: ['auto', 'pointer', 'crosshair'].includes(String(cursor.fallback)) ? cursor.fallback : 'auto',
              defaultCursor: ['default', 'crosshair', 'glow'].includes(String(cursor.defaultCursor)) ? cursor.defaultCursor : 'default',
              allowCustomCursor: cursor.allowCustomCursor !== false,
              allowTrails: cursor.allowTrails !== false,
            },
            sounds: {
              enabled: sounds.enabled !== false,
              defaultVolume: boundedNumber(sounds.defaultVolume, 35, 0, 100),
              clickEnabled: sounds.clickEnabled !== false,
              clickUrl: safeAssetUrl(sounds.clickUrl),
              clickVolume: boundedNumber(sounds.clickVolume, 100, 0, 100),
              hoverEnabled: sounds.hoverEnabled !== false,
              hoverUrl: safeAssetUrl(sounds.hoverUrl),
              hoverVolume: boundedNumber(sounds.hoverVolume, 65, 0, 100),
              allowClickSounds: sounds.allowClickSounds !== false,
              allowHoverSounds: sounds.allowHoverSounds !== false,
              cooldownMs: boundedNumber(sounds.cooldownMs, 180, 0, 5000),
            },
            site: {
              name: safeString(siteSettings.siteName, 'ETH', 40),
              description: safeString(siteSettings.siteDescription, 'A place for your identity. An invite-only home for people, projects and the things they build.', 240),
              supportContact,
              defaultProfileVisibility: ['draft', 'public', 'unlisted'].includes(String(siteSettings.defaultProfileVisibility)) ? siteSettings.defaultProfileVisibility : 'draft',
            },
            integrations: {
              discordEnabled: integrations.discordEnabled !== false,
              presenceEnabled: integrations.presenceEnabled !== false,
              musicEnabled: integrations.musicEnabled !== false,
              mediaEnabled: integrations.mediaEnabled !== false,
            },
            arcade: {
              enabled: arcade.enabled !== false,
              tabLabel: safeString(arcade.tabLabel, 'Arcade', 24),
              pageTitle: safeString(arcade.pageTitle, 'ETH Arcade', 48),
              subtitle: safeString(arcade.subtitle, 'A little risk. Absolutely nothing at stake.', 120),
              games: Object.fromEntries(['mines', 'coinflip', 'dice', 'slots', 'crash', 'market'].map((key) => [key, (arcade.games as Record<string, unknown> | undefined)?.[key] !== false])),
              gameTitles: Object.fromEntries(['mines', 'coinflip', 'dice', 'slots', 'crash', 'market'].map((key) => [key, safeString((arcade.gameTitles as Record<string, unknown> | undefined)?.[key], '', 32)])),
              badges: Array.isArray(arcade.badges) ? arcade.badges.slice(0, 3).map((badge, index) => {
                const item = badge && typeof badge === 'object' ? badge as Record<string, unknown> : {};
                return { id: ['arcade-member', 'high-roller', 'market-maker'][index], name: safeString(item.name, ['Arcade Member', 'High Roller', 'Market Maker'][index], 32), icon: safeString(item.icon, ['🎮', '💎', '📈'][index], 160) };
              }) : [{ id: 'arcade-member', name: 'Arcade Member', icon: '🎮' }, { id: 'high-roller', name: 'High Roller', icon: '💎' }, { id: 'market-maker', name: 'Market Maker', icon: '📈' }],
            },
          },
        })
      },
    },
  },
})