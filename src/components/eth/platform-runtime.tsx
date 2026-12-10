import { useEffect } from 'react'

type RuntimeSettings = {
  appearance?: { accent?: string; surface?: string; density?: string; grain?: boolean; vignette?: boolean; siteBackgroundMode?: string; siteBackgroundImage?: string; siteBackgroundBlur?: number; siteBackgroundOpacity?: number; siteBackgroundShade?: number; footerNodeLabel?: string; footerMusicTitle?: string; footerMusicArtist?: string }
  effects?: { defaultEffect?: string; allowProfileEffects?: boolean; transitions?: boolean }
  cursor?: { defaultCursor?: string; allowCustomCursor?: boolean; allowTrails?: boolean }
  sounds?: { enabled?: boolean; defaultVolume?: number; allowClickSounds?: boolean; allowHoverSounds?: boolean; cooldownMs?: number }
  integrations?: { discordEnabled?: boolean; presenceEnabled?: boolean; musicEnabled?: boolean; mediaEnabled?: boolean }
  site?: { name?: string; supportContact?: string }
  experience?: {
    enabled?: boolean; backgroundImage?: string; montageUrl?: string; backgroundPosition?: string
    backgroundOpacity?: number; backgroundScale?: number; backgroundColor?: string; portalColor?: string
    fog?: boolean; ambient?: boolean; vignette?: boolean; grain?: boolean; glitch?: boolean
    scanlines?: boolean; chromatic?: boolean; portalEnabled?: boolean; portalShape?: string
    portalDuration?: number; parallax?: number; scrollZoom?: number; respectReducedMotion?: boolean
  }
}

export function PlatformRuntime() {
  useEffect(() => {
    let active = true
    const refreshExperience = () => window.location.reload()
    window.addEventListener('eth:experience-settings', refreshExperience)
    fetch('/api/members?settings=1', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Platform settings unavailable')
        return await response.json() as { settings?: RuntimeSettings }
      })
      .then(({ settings }) => {
        if (!active || !settings) return
        const root = document.documentElement
        const appearance = settings.appearance ?? {}
        if (typeof appearance.accent === 'string' && /^#[0-9a-f]{6}$/i.test(appearance.accent)) {
          root.style.setProperty('--eth-accent', appearance.accent)
          root.style.setProperty('--primary', appearance.accent)
          root.style.setProperty('--ring', appearance.accent)
        }
        const surfaces: Record<string, [string, string, string]> = {
          'near-black': ['#000000', '#030303', '#070707'],
          'soft-black': ['#080809', '#0b0b0d', '#111114'],
          midnight: ['#070b14', '#0b1020', '#111a2d'],
        }
        const surface = surfaces[String(appearance.surface ?? 'near-black')]
        if (surface) {
          root.style.setProperty('--background', surface[0])
          root.style.setProperty('--eth-bg-2', surface[1])
          root.style.setProperty('--eth-raised', surface[2])
        }
        root.dataset.ethDensity = appearance.density === 'compact' ? 'compact' : 'comfortable'
        root.classList.toggle('eth-no-grain', appearance.grain === false)
        root.classList.toggle('eth-no-vignette', appearance.vignette === false)

        const siteBackgroundMode = appearance.siteBackgroundMode === 'image' ? 'image' : 'black'
        const rawSiteBackground = typeof appearance.siteBackgroundImage === 'string' ? appearance.siteBackgroundImage.trim() : ''
        const siteBackgroundImage = /^(https:\/\/|\/)/i.test(rawSiteBackground) ? rawSiteBackground : ''
        const siteAtmosphere = document.getElementById('eth-site-atmosphere') ?? document.createElement('div')
        siteAtmosphere.id = 'eth-site-atmosphere'
        siteAtmosphere.setAttribute('aria-hidden', 'true')
        if (!siteAtmosphere.isConnected) document.body.prepend(siteAtmosphere)
        siteAtmosphere.dataset.mode = siteBackgroundMode
        siteAtmosphere.style.backgroundImage = siteBackgroundMode === 'image' && siteBackgroundImage
          ? 'linear-gradient(rgba(0,0,0,' + (Math.max(0, Math.min(100, Number(appearance.siteBackgroundShade ?? 58))) / 100) + '), rgba(0,0,0,' + (Math.max(0, Math.min(100, Number(appearance.siteBackgroundShade ?? 72))) / 100) + ')), url("' + siteBackgroundImage.replace(/["\\\\]/g, '') + '")'
          : 'none'
        siteAtmosphere.style.opacity = String(Math.max(0, Math.min(100, Number(appearance.siteBackgroundOpacity ?? 78))) / 100)
        siteAtmosphere.style.setProperty('--eth-site-background-blur', Math.max(0, Math.min(48, Number(appearance.siteBackgroundBlur ?? 32))) + 'px')
        root.dataset.ethFooterNode = typeof appearance.footerNodeLabel === 'string' ? appearance.footerNodeLabel.slice(0, 48) : 'ch-zrh-eth-038'
        root.dataset.ethFooterMusicTitle = typeof appearance.footerMusicTitle === 'string' ? appearance.footerMusicTitle.slice(0, 100) : ''
        root.dataset.ethFooterMusicArtist = typeof appearance.footerMusicArtist === 'string' ? appearance.footerMusicArtist.slice(0, 100) : ''

        const effects = settings.effects ?? {}
        root.dataset.ethDefaultEffect = ['none', 'glow', 'scanlines', 'grain'].includes(String(effects.defaultEffect)) ? String(effects.defaultEffect) : 'none'
        root.dataset.ethTransitions = effects.transitions === false ? 'false' : 'true'
        root.dataset.ethProfileEffects = effects.allowProfileEffects === false ? 'false' : 'true'

        const cursor = settings.cursor ?? {}
        root.dataset.ethDefaultCursor = ['default', 'crosshair', 'glow'].includes(String(cursor.defaultCursor)) ? String(cursor.defaultCursor) : 'default'
        root.dataset.ethCustomCursor = cursor.allowCustomCursor === false ? 'false' : 'true'
        root.dataset.ethCursorTrails = cursor.allowTrails === false ? 'false' : 'true'

        const site = settings.site ?? {}
        root.dataset.ethSiteName = typeof site.name === 'string' ? site.name : 'ETH'
        root.dataset.ethSupportContact = typeof site.supportContact === 'string' ? site.supportContact : ''
        const applySiteName = () => {
          const title = document.title
          if (title === 'ETH') document.title = root.dataset.ethSiteName || 'ETH'
          else if (title.endsWith(' · ETH')) document.title = `${title.slice(0, -6)} · ${root.dataset.ethSiteName || 'ETH'}`
          const socialTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]')
          if (socialTitle?.content === 'ETH') socialTitle.content = root.dataset.ethSiteName || 'ETH'
        }
        applySiteName()
        const titleElement = document.querySelector('title')
        if (titleElement && typeof MutationObserver !== 'undefined') {
          const observer = new MutationObserver(applySiteName)
          observer.observe(titleElement, { childList: true, characterData: true, subtree: true })
          window.addEventListener('pagehide', () => observer.disconnect(), { once: true })
        }

        const integrations = settings.integrations ?? {}
        root.dataset.ethDiscord = integrations.discordEnabled === false ? 'false' : 'true'
        root.dataset.ethPresence = integrations.presenceEnabled === false ? 'false' : 'true'
        root.dataset.ethMusic = integrations.musicEnabled === false ? 'false' : 'true'
        root.dataset.ethMedia = integrations.mediaEnabled === false ? 'false' : 'true'

        const sounds = settings.sounds ?? {}
        const experience = settings.experience ?? {}
        const backgroundImage = typeof experience.backgroundImage === 'string' ? experience.backgroundImage : ''
        const montageUrl = typeof experience.montageUrl === 'string' ? experience.montageUrl : ''
        root.dataset.ethSounds = sounds.enabled === false ? 'false' : 'true'
        root.dataset.ethSoundVolume = String(Math.max(0, Math.min(100, Number(sounds.defaultVolume ?? 35))) / 100)
        root.dataset.ethClickSounds = sounds.allowClickSounds === false ? 'false' : 'true'
        root.dataset.ethHoverSounds = sounds.allowHoverSounds === false ? 'false' : 'true'
        root.dataset.ethSoundCooldown = String(Math.max(0, Math.min(5000, Number(sounds.cooldownMs ?? 180))))
        if (experience.enabled === true) {
          let atmosphere = document.getElementById('eth-experience-atmosphere')
          if (!atmosphere) {
            atmosphere = document.createElement('div')
            atmosphere.id = 'eth-experience-atmosphere'
            atmosphere.setAttribute('aria-hidden', 'true')
            atmosphere.dataset.layer = 'experience'
            document.body.prepend(atmosphere)
          }
          atmosphere.style.setProperty('--eth-exp-background', backgroundImage ? 'url("' + backgroundImage.replace(/["\\\\]/g, '') + '")' : 'none')
          atmosphere.style.setProperty('--eth-exp-montage', montageUrl ? 'url("' + montageUrl.replace(/["\\\\]/g, '') + '")' : 'none')
          atmosphere.style.setProperty('--eth-exp-position', typeof experience.backgroundPosition === 'string' ? experience.backgroundPosition.slice(0, 80) : 'center center')
          atmosphere.style.setProperty('--eth-exp-opacity', String(Math.max(0, Math.min(100, Number(experience.backgroundOpacity ?? 42))) / 100))
          atmosphere.style.setProperty('--eth-exp-scale', String(Math.max(100, Math.min(160, Number(experience.backgroundScale ?? 110))) / 100))
          const parallaxStrength = Math.max(0, Math.min(100, Number(experience.parallax ?? 34))) / 100
          atmosphere.style.setProperty('--eth-exp-parallax', String(parallaxStrength))
          atmosphere.style.setProperty('--eth-exp-zoom', String(Math.max(0, Math.min(100, Number(experience.scrollZoom ?? 18))) / 100))
          atmosphere.style.setProperty('--eth-exp-bg-color', /^#[0-9a-f]{6}$/i.test(String(experience.backgroundColor)) ? String(experience.backgroundColor) : '#050505')
          atmosphere.style.setProperty('--eth-exp-portal-color', /^#[0-9a-f]{6}$/i.test(String(experience.portalColor)) ? String(experience.portalColor) : '#111318')
          atmosphere.dataset.fog = experience.fog === false ? 'false' : 'true'
          atmosphere.dataset.ambient = experience.ambient === false ? 'false' : 'true'
          atmosphere.dataset.vignette = experience.vignette === false ? 'false' : 'true'
          atmosphere.dataset.grain = experience.grain === false ? 'false' : 'true'
          atmosphere.dataset.glitch = experience.glitch === true ? 'true' : 'false'
          atmosphere.dataset.scanlines = experience.scanlines === true ? 'true' : 'false'
          atmosphere.dataset.chromatic = experience.chromatic === true ? 'true' : 'false'
          atmosphere.dataset.portal = experience.portalEnabled === false ? 'false' : 'true'
          atmosphere.dataset.portalShape = ['organic', 'diamond', 'circle'].includes(String(experience.portalShape)) ? String(experience.portalShape) : 'organic'
          const portalDuration = Math.max(300, Math.min(3000, Number(experience.portalDuration ?? 1150)))
          atmosphere.style.setProperty('--eth-exp-portal-duration', portalDuration + 'ms')
          const forceMotion = experience.respectReducedMotion === false
          atmosphere.dataset.forceMotion = forceMotion ? 'true' : 'false'
          let frame = 0
          const updateScroll = () => {
            if (frame) return
            frame = window.requestAnimationFrame(() => {
              frame = 0
              const progress = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight))
              atmosphere?.style.setProperty('--eth-exp-scroll', String(progress))
              atmosphere?.style.setProperty('--eth-exp-parallax-y', `${-window.scrollY * parallaxStrength * 0.08}px`)
            })
          }
          window.addEventListener('scroll', updateScroll, { passive: true })
          updateScroll()
          window.addEventListener('pagehide', () => { window.removeEventListener('scroll', updateScroll); if (frame) cancelAnimationFrame(frame) }, { once: true })
        } else {
          document.getElementById('eth-experience-atmosphere')?.remove()
          document.querySelectorAll('.eth-experience-reveal').forEach((node) => node.remove())
        }
        window.dispatchEvent(new CustomEvent('eth:platform-settings'))
      })
      .catch(() => undefined)
    return () => {
      active = false
      window.removeEventListener('eth:experience-settings', refreshExperience)
    }
  }, [])
  return null
}
