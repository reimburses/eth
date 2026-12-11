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
  showHeroEyebrow: boolean
  showHeroHeadline: boolean
  showHeroDescription: boolean
  showPrimaryAction: boolean
  showMemberCount: boolean
  membersCountLabel: string
  membersLoadingText: string
  introBrandLabel: string
  introInviteLabel: string
  introFooterLabel: string
  navMembersLabel: string
  navDiscordLabel: string
  navSignInLabel: string
  footerTermsLabel: string
  footerPrivacyLabel: string
  membersTitle: string
  membersSearchPlaceholder: string
  membersBadgeLabel: string
  membersAllBadgesLabel: string
  membersSortRecentLabel: string
  membersSortViewsLabel: string
  membersSortLikesLabel: string
  membersSortAlphaLabel: string
  membersResultsLabel: string
  membersNoMatchLabel: string
  membersEmptyLabel: string
  membersEmptyHint: string
  membersClearFiltersLabel: string
  membersEyebrow: string
  membersDescription: string
  membersViewAllLabel: string
  showMembersSection: boolean
  showMemberSearch: boolean
  siteBrandLabel: string
}

const defaults: HomepageSettings = {
  eyebrow: 'ETH',
  headline: 'private group on Discord',
  description: '',
  primaryLabel: 'discord.gg/eths',
  primaryUrl: 'https://discord.gg/eths',
  showCommunityStats: false,
  showFeaturedMembers: false,
  showHeroEyebrow: true,
  showHeroHeadline: true,
  showHeroDescription: true,
  showPrimaryAction: true,
  showMemberCount: true,
  membersCountLabel: 'MEMBERS',
  membersLoadingText: 'Members appear as you enter the directory.',
  introBrandLabel: 'ETH',
  introInviteLabel: 'discord.gg/eths',
  introFooterLabel: 'PRIVATE NETWORK / BY INVITATION',
  navMembersLabel: 'Members',
  navDiscordLabel: 'Discord',
  navSignInLabel: 'Sign in',
  footerTermsLabel: 'Terms',
  footerPrivacyLabel: 'Privacy',
  membersTitle: 'Members',
  membersSearchPlaceholder: 'Search members',
  membersBadgeLabel: 'Badge',
  membersAllBadgesLabel: 'All badges',
  membersSortRecentLabel: 'Recently joined',
  membersSortViewsLabel: 'Most viewed',
  membersSortLikesLabel: 'Most liked',
  membersSortAlphaLabel: 'A to Z',
  membersResultsLabel: 'listed',
  membersNoMatchLabel: 'No members match those filters.',
  membersEmptyLabel: 'No members yet.',
  membersEmptyHint: 'Try another search or clear the selected filters.',
  membersClearFiltersLabel: 'Clear filters',
  membersEyebrow: 'THE NETWORK / PEOPLE',
  membersDescription: 'The people behind ETH.',
  membersViewAllLabel: 'VIEW ALL MEMBERS',
  showMembersSection: true,
  showMemberSearch: true,
  siteBrandLabel: 'ethereums.me',
}

export const getHomepageSettings = createServerFn({ method: 'GET' }).handler(async (): Promise<HomepageSettings> => {
  try {
    const [row] = await db.select({ value: platformSettings.value })
      .from(platformSettings)
      .where(eq(platformSettings.key, 'homepage'))
      .limit(1)
    const value = row?.value ?? {}
    const savedHeadline = typeof value.headline === 'string' ? value.headline : defaults.headline
    const savedDescription = typeof value.description === 'string' ? value.description : defaults.description
    const savedPrimaryLabel = typeof value.primaryLabel === 'string' ? value.primaryLabel : defaults.primaryLabel
    const useMinimalDefaults = savedHeadline === 'A private network.' || savedHeadline === 'A private corner of the internet'
    return {
      eyebrow: typeof value.eyebrow === 'string' ? value.eyebrow.slice(0, 40) : defaults.eyebrow,
      headline: (useMinimalDefaults ? defaults.headline : savedHeadline).slice(0, 100),
      description: (useMinimalDefaults || savedDescription === 'Invite-only profiles and projects.' ? defaults.description : savedDescription).slice(0, 240),
      primaryLabel: (useMinimalDefaults || savedPrimaryLabel === 'Discover' ? defaults.primaryLabel : savedPrimaryLabel).slice(0, 32),
      primaryUrl: useMinimalDefaults || savedPrimaryLabel === 'Discover' ? defaults.primaryUrl : typeof value.primaryUrl === 'string' && (/^\/(?!\/)/.test(value.primaryUrl) || /^https:\/\/(?:discord\.gg|discord\.com\/invite)\//i.test(value.primaryUrl)) ? value.primaryUrl.slice(0, 200) : defaults.primaryUrl,
      showCommunityStats: value.showCommunityStats === true,
      showFeaturedMembers: value.showFeaturedMembers === true,
      showHeroEyebrow: value.showHeroEyebrow !== false,
      showHeroHeadline: value.showHeroHeadline !== false,
      showHeroDescription: value.showHeroDescription !== false,
      showPrimaryAction: value.showPrimaryAction !== false,
      showMemberCount: value.showMemberCount !== false,
      membersCountLabel: typeof value.membersCountLabel === 'string' ? value.membersCountLabel.slice(0, 24) : defaults.membersCountLabel,
      membersLoadingText: typeof value.membersLoadingText === 'string' ? value.membersLoadingText.slice(0, 120) : defaults.membersLoadingText,
      introBrandLabel: typeof value.introBrandLabel === 'string' ? value.introBrandLabel.slice(0, 32) : defaults.introBrandLabel,
      introInviteLabel: typeof value.introInviteLabel === 'string' ? value.introInviteLabel.slice(0, 80) : defaults.introInviteLabel,
      introFooterLabel: typeof value.introFooterLabel === 'string' ? value.introFooterLabel.slice(0, 80) : defaults.introFooterLabel,
      navMembersLabel: typeof value.navMembersLabel === 'string' ? value.navMembersLabel.slice(0, 32) : defaults.navMembersLabel,
      navDiscordLabel: typeof value.navDiscordLabel === 'string' ? value.navDiscordLabel.slice(0, 32) : defaults.navDiscordLabel,
      navSignInLabel: typeof value.navSignInLabel === 'string' ? value.navSignInLabel.slice(0, 32) : defaults.navSignInLabel,
      footerTermsLabel: typeof value.footerTermsLabel === 'string' ? value.footerTermsLabel.slice(0, 32) : defaults.footerTermsLabel,
      footerPrivacyLabel: typeof value.footerPrivacyLabel === 'string' ? value.footerPrivacyLabel.slice(0, 32) : defaults.footerPrivacyLabel,
      membersTitle: typeof value.membersTitle === 'string' ? value.membersTitle.slice(0, 40) : defaults.membersTitle,
      membersSearchPlaceholder: typeof value.membersSearchPlaceholder === 'string' ? value.membersSearchPlaceholder.slice(0, 80) : defaults.membersSearchPlaceholder,
      membersBadgeLabel: typeof value.membersBadgeLabel === 'string' ? value.membersBadgeLabel.slice(0, 32) : defaults.membersBadgeLabel,
      membersAllBadgesLabel: typeof value.membersAllBadgesLabel === 'string' ? value.membersAllBadgesLabel.slice(0, 32) : defaults.membersAllBadgesLabel,
      membersSortRecentLabel: typeof value.membersSortRecentLabel === 'string' ? value.membersSortRecentLabel.slice(0, 32) : defaults.membersSortRecentLabel,
      membersSortViewsLabel: typeof value.membersSortViewsLabel === 'string' ? value.membersSortViewsLabel.slice(0, 32) : defaults.membersSortViewsLabel,
      membersSortLikesLabel: typeof value.membersSortLikesLabel === 'string' ? value.membersSortLikesLabel.slice(0, 32) : defaults.membersSortLikesLabel,
      membersSortAlphaLabel: typeof value.membersSortAlphaLabel === 'string' ? value.membersSortAlphaLabel.slice(0, 32) : defaults.membersSortAlphaLabel,
      membersResultsLabel: typeof value.membersResultsLabel === 'string' ? value.membersResultsLabel.slice(0, 32) : defaults.membersResultsLabel,
      membersNoMatchLabel: typeof value.membersNoMatchLabel === 'string' ? value.membersNoMatchLabel.slice(0, 100) : defaults.membersNoMatchLabel,
      membersEmptyLabel: typeof value.membersEmptyLabel === 'string' ? value.membersEmptyLabel.slice(0, 100) : defaults.membersEmptyLabel,
      membersEmptyHint: typeof value.membersEmptyHint === 'string' ? value.membersEmptyHint.slice(0, 120) : defaults.membersEmptyHint,
      membersClearFiltersLabel: typeof value.membersClearFiltersLabel === 'string' ? value.membersClearFiltersLabel.slice(0, 32) : defaults.membersClearFiltersLabel,
      membersEyebrow: typeof value.membersEyebrow === 'string' ? value.membersEyebrow.slice(0, 48) : defaults.membersEyebrow,
      membersDescription: typeof value.membersDescription === 'string' ? value.membersDescription.slice(0, 140) : defaults.membersDescription,
      membersViewAllLabel: typeof value.membersViewAllLabel === 'string' ? value.membersViewAllLabel.slice(0, 40) : defaults.membersViewAllLabel,
      showMembersSection: value.showMembersSection !== false,
      showMemberSearch: value.showMemberSearch !== false,
      siteBrandLabel: typeof value.siteBrandLabel === 'string' ? value.siteBrandLabel.slice(0, 40) : defaults.siteBrandLabel,

    }
  } catch {
    return defaults
  }
})


export type ExperienceSettings = {
  serverPfpUrl: string
  discordInviteUrl: string
  enabled: boolean
  firstVisitImpact: boolean
  paparazziEnabled: boolean
  paparazziAudioUrl: string
  paparazziAudioName: string
  paparazziVolume: number
  paparazziRepeats: number
  paparazziGlobalRepeats: number
  paparazziShake: number
  paparazziShakeCount: number
  paparazziBass: number
  paparazziShutter: number
  paparazziFlashDuration: number
  paparazziFlashSpacing: number
  paparazziSyncOffset: number
  paparazziSyncPoints: number[]
  paparazziFlashCount: number
  paparazziFlashIntensity: number
  paparazziFlashColor: string
  paparazziBlackness: number
  paparazziPunch: number
  mode: string
  letterZoom: number
  letterDepth: number
  letterFocusX: number
  letterFocusY: number
  portalEnabled: boolean
  portalShape: string
  montageUrl: string
  scanlines: boolean
  chromatic: boolean
  glitch: boolean
  portalColor: string
  backgroundColor: string
  backgroundImage: string
  backgroundPosition: string
  backgroundScale: number
  backgroundOpacity: number
  backgroundBrightness: number
  backgroundPattern: string
  patternOpacity: number
  patternScale: number
  patternMotion: boolean
  fog: boolean
  ambient: boolean
  vignette: boolean
  grain: boolean
  scrollLength: number
  parallax: number
  scrollZoom: number
  showProgress: boolean
  showTopLabels: boolean
  showBottomLabels: boolean
  respectReducedMotion: boolean
  previewTopLeft: string
  previewTopRight: string
  previewEyebrow: string
  previewHeadline: string
  previewDescription: string
  previewAction: string
  previewFooterLeft: string
  previewFooterRight: string
  scrollHint: string
  progressLabel: string
}

const experienceDefaults: ExperienceSettings = {
  serverPfpUrl: '', discordInviteUrl: 'https://discord.gg/eths',
  enabled: false, firstVisitImpact: true, paparazziEnabled: true, paparazziAudioUrl: '', paparazziAudioName: '', paparazziVolume: 75, paparazziRepeats: 1, paparazziGlobalRepeats: 1, paparazziShake: 82, paparazziShakeCount: 3, paparazziBass: 110, paparazziShutter: 72, paparazziFlashDuration: 280, paparazziFlashSpacing: 220, paparazziSyncOffset: -25, paparazziSyncPoints: [], paparazziFlashCount: 5, paparazziFlashIntensity: 92, paparazziFlashColor: '#F4F7FF', paparazziBlackness: 48, paparazziPunch: 82, mode: 'classic', letterZoom: 18, letterDepth: 96, letterFocusX: 50, letterFocusY: 48, portalEnabled: true, portalShape: 'organic', montageUrl: '', scanlines: false, chromatic: false, glitch: false, portalColor: '#111318',
  backgroundColor: '#050505', backgroundImage: '', backgroundPosition: 'center center',
  backgroundScale: 110, backgroundOpacity: 42, backgroundBrightness: 38,
  backgroundPattern: 'clouds', patternOpacity: 32, patternScale: 100, patternMotion: true,
  fog: true, ambient: true, vignette: true, grain: true, scrollLength: 240,
  parallax: 34, scrollZoom: 18, showProgress: true, showTopLabels: true,
  showBottomLabels: true, respectReducedMotion: true, previewTopLeft: 'ETH / PRIVATE NETWORK',
  previewTopRight: 'ETH NETWORK', previewEyebrow: 'A PRIVATE NETWORK',
  previewHeadline: 'Beyond the surface.', previewDescription: 'A cinematic space for identity, people, and the things they build.',
  previewAction: 'A PLACE TO BE YOURSELF', previewFooterLeft: 'SCROLL TO ENTER',
  previewFooterRight: '01 / 04', scrollHint: 'SCROLL TO ENTER', progressLabel: 'KEEP SCROLLING',
}

export const getExperienceSettings = createServerFn({ method: 'GET' }).handler(async (): Promise<ExperienceSettings> => {
  try {
    const [row] = await db.select({ value: platformSettings.value })
      .from(platformSettings)
      .where(eq(platformSettings.key, 'experience'))
      .limit(1)
    const value = row?.value ?? {}
    const string = (key: keyof ExperienceSettings, max: number) =>
      typeof value[key] === 'string' ? String(value[key]).slice(0, max) : experienceDefaults[key] as string
    const number = (key: keyof ExperienceSettings, min: number, max: number) =>
      typeof value[key] === 'number' ? Math.max(min, Math.min(max, Number(value[key]))) : experienceDefaults[key] as number
    return {
      ...experienceDefaults,
      enabled: value.enabled === true,
      firstVisitImpact: value.firstVisitImpact !== false,
      paparazziEnabled: value.paparazziEnabled !== false,
      paparazziAudioUrl: string('paparazziAudioUrl', 1000),
      paparazziAudioName: string('paparazziAudioName', 160),
      paparazziVolume: number('paparazziVolume', 0, 100),
      paparazziRepeats: number('paparazziRepeats', 1, 12),
      paparazziGlobalRepeats: number('paparazziGlobalRepeats', 1, 8),
      paparazziShake: number('paparazziShake', 0, 100),
      paparazziShakeCount: number('paparazziShakeCount', 1, 12),
      paparazziBass: number('paparazziBass', 0, 150),
      paparazziShutter: number('paparazziShutter', 0, 100),
      paparazziFlashDuration: number('paparazziFlashDuration', 100, 700),
      paparazziFlashSpacing: number('paparazziFlashSpacing', 80, 1000),
      paparazziSyncOffset: number('paparazziSyncOffset', -250, 250),
      paparazziSyncPoints: Array.isArray(value.paparazziSyncPoints) ? value.paparazziSyncPoints.filter((point: unknown) => typeof point === 'number' && Number.isFinite(point) && point >= 0 && point <= 1).slice(0, 24) : [],
      paparazziFlashCount: number('paparazziFlashCount', 1, 12),
      paparazziFlashIntensity: number('paparazziFlashIntensity', 0, 100),
      paparazziFlashColor: /^#[0-9a-f]{6}$/i.test(String(value.paparazziFlashColor)) ? String(value.paparazziFlashColor) : experienceDefaults.paparazziFlashColor,
      paparazziBlackness: number('paparazziBlackness', 0, 100),
      paparazziPunch: number('paparazziPunch', 0, 100),
      mode: value.mode === 'letter' ? 'letter' : 'classic',
      letterZoom: number('letterZoom', 12, 32),
      letterDepth: number('letterDepth', 24, 180),
      letterFocusX: number('letterFocusX', 35, 80),
      letterFocusY: number('letterFocusY', 30, 70),
      portalEnabled: value.portalEnabled !== false,
      portalShape: ['organic', 'diamond', 'circle'].includes(String(value.portalShape)) ? String(value.portalShape) : experienceDefaults.portalShape,
      serverPfpUrl: string('serverPfpUrl', 1000),
      discordInviteUrl: string('discordInviteUrl', 200),
      montageUrl: string('montageUrl', 1000),
      scanlines: value.scanlines === true, chromatic: value.chromatic === true, glitch: value.glitch === true,
      portalColor: /^#[0-9a-f]{6}$/i.test(String(value.portalColor)) ? String(value.portalColor) : experienceDefaults.portalColor,
      backgroundColor: /^#[0-9a-f]{6}$/i.test(String(value.backgroundColor)) ? String(value.backgroundColor) : experienceDefaults.backgroundColor,
      backgroundImage: string('backgroundImage', 1000),
      backgroundPosition: string('backgroundPosition', 80),
      backgroundScale: number('backgroundScale', 100, 180),
      backgroundOpacity: number('backgroundOpacity', 0, 100),
      backgroundBrightness: number('backgroundBrightness', 10, 100),
      backgroundPattern: ['none', 'clouds', 'aurora', 'stars', 'topographic', 'grid'].includes(String(value.backgroundPattern)) ? String(value.backgroundPattern) : experienceDefaults.backgroundPattern,
      patternOpacity: number('patternOpacity', 0, 100),
      patternScale: number('patternScale', 50, 200),
      patternMotion: value.patternMotion !== false,
      fog: value.fog !== false, ambient: value.ambient !== false, vignette: value.vignette !== false,
      grain: value.grain !== false, scrollLength: number('scrollLength', 160, 480),
      parallax: number('parallax', 0, 100), scrollZoom: number('scrollZoom', 0, 100),
      showProgress: value.showProgress !== false, showTopLabels: value.showTopLabels !== false,
      showBottomLabels: value.showBottomLabels !== false, respectReducedMotion: value.respectReducedMotion !== false,
      previewTopLeft: string('previewTopLeft', 40), previewTopRight: string('previewTopRight', 40),
      previewEyebrow: string('previewEyebrow', 60), previewHeadline: string('previewHeadline', 100),
      previewDescription: string('previewDescription', 240), previewAction: string('previewAction', 60),
      previewFooterLeft: string('previewFooterLeft', 40), previewFooterRight: string('previewFooterRight', 24),
      scrollHint: string('scrollHint', 48), progressLabel: string('progressLabel', 48),
    }
  } catch {
    return experienceDefaults
  }
})
