import { useEffect } from 'react'

type RuntimeSettings = {
  appearance?: { accent?: string; surface?: string; density?: string; grain?: boolean; vignette?: boolean; siteBackgroundMode?: string; siteBackgroundImage?: string; siteBackgroundBlur?: number; siteBackgroundOpacity?: number; siteBackgroundShade?: number; footerNodeLabel?: string; footerMusicTitle?: string; footerMusicArtist?: string }; globalBackground?: { mode?: string; imageUrl?: string; mobileImageUrl?: string; videoUrl?: string; position?: string; size?: string; blur?: number; visibility?: number; darkness?: number; brightness?: number; saturation?: number; scale?: number; tint?: string; tintStrength?: number; vignette?: boolean; grain?: boolean; fixed?: boolean; parallax?: number; scrollZoom?: number; showOnIntro?: boolean; showOnOwner?: boolean; footerNodeLabel?: string; footerMusicTitle?: string; footerMusicArtist?: string }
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
    window.addEventListener('eth:owner-settings-published', refreshExperience)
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

        const background = settings.globalBackground ?? {}
        const legacyMode = appearance.siteBackgroundMode === 'image' ? 'image' : 'black'
        const mode = ['black', 'image', 'video'].includes(String(background.mode)) ? String(background.mode) : legacyMode
        const safeUrl = (value: unknown) => typeof value === 'string' && /^(https:\/\/|\/)/i.test(value.trim()) ? value.trim().replace(/["\\\\]/g, '') : ''
        const imageUrl = safeUrl(background.imageUrl) || safeUrl(appearance.siteBackgroundImage)
        const mobileImageUrl = safeUrl(background.mobileImageUrl) || imageUrl
        const videoUrl = safeUrl(background.videoUrl)
        const atmosphere = document.getElementById('eth-site-atmosphere') ?? document.createElement('div')
        atmosphere.id = 'eth-site-atmosphere'
        atmosphere.setAttribute('aria-hidden', 'true')
        if (!atmosphere.isConnected) document.body.prepend(atmosphere)
        atmosphere.dataset.mode = mode
        atmosphere.dataset.vignette = background.vignette === false ? 'false' : 'true'
        atmosphere.dataset.grain = background.grain === true ? 'true' : 'false'
        atmosphere.dataset.showOnIntro = background.showOnIntro === true ? 'true' : 'false'
        atmosphere.dataset.showOnOwner = background.showOnOwner === false ? 'false' : 'true'
        const darkness = Math.max(0, Math.min(100, Number(background.darkness ?? appearance.siteBackgroundShade ?? 58))) / 100
        const tint = /^#[0-9a-f]{6}$/i.test(String(background.tint)) ? String(background.tint) : '#000000'
        const tintStrength = Math.max(0, Math.min(100, Number(background.tintStrength ?? 0))) / 100
        const tintLayer = tint
        const tintMix = 'color-mix(in srgb, ' + tintLayer + ' ' + (tintStrength * 100) + '%, transparent)'
        const overlay = 'linear-gradient(rgba(0,0,0,' + darkness + '), rgba(0,0,0,' + darkness + ')), linear-gradient(' + tintMix + ',' + tintMix + ')'
        const imageLayers = [overlay, imageUrl ? 'url("' + imageUrl + '")' : 'none'].join(', ')
        atmosphere.style.backgroundImage = mode === 'image' && imageUrl ? imageLayers : 'none'
        atmosphere.style.backgroundPosition = typeof background.position === 'string' ? background.position : 'center center'
        atmosphere.style.backgroundSize = typeof background.size === 'string' ? background.size : 'cover'
        atmosphere.style.opacity = String(Math.max(0, Math.min(100, Number(background.visibility ?? appearance.siteBackgroundOpacity ?? 78))) / 100)
        atmosphere.style.filter = 'blur(' + Math.max(0, Math.min(64, Number(background.blur ?? appearance.siteBackgroundBlur ?? 32))) + 'px) saturate(' + (Math.max(0, Math.min(200, Number(background.saturation ?? 90))) / 100) + ') brightness(' + (Math.max(0, Math.min(200, Number(background.brightness ?? 100))) / 100) + ')'
        atmosphere.style.setProperty('--eth-site-background-scale', String(Math.max(100, Math.min(160, Number(background.scale ?? 110))) / 100))
        atmosphere.style.setProperty('--eth-site-background-tint-strength', String(tintStrength))
        atmosphere.style.setProperty('--eth-site-background-mobile', mobileImageUrl ? 'url("' + mobileImageUrl + '")' : 'none')
        atmosphere.style.setProperty('--eth-site-background-overlay', overlay)
        atmosphere.style.setProperty('--eth-site-background-parallax', String(Math.max(0, Math.min(100, Number(background.parallax ?? 0))) / 100))
        atmosphere.style.setProperty('--eth-site-background-zoom', String(Math.max(0, Math.min(100, Number(background.scrollZoom ?? 0))) / 100))
        atmosphere.style.backgroundAttachment = background.fixed === false ? 'scroll' : 'fixed'
        let bgFrame = 0
        const updateBackgroundScroll = () => {
          if (bgFrame) return
          bgFrame = window.requestAnimationFrame(() => {
            bgFrame = 0
            const progress = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight))
            atmosphere.style.setProperty('--eth-site-background-scroll-y', `${-window.scrollY * Math.max(0, Math.min(100, Number(background.parallax ?? 0))) / 100 * 0.08}px`)
            atmosphere.style.setProperty('--eth-site-background-scroll-scale', String(1 + progress * Math.max(0, Math.min(100, Number(background.scrollZoom ?? 0))) / 100 * 0.08))
          })
        }
        window.addEventListener('scroll', updateBackgroundScroll, { passive: true })
        updateBackgroundScroll()
        window.addEventListener('pagehide', () => { window.removeEventListener('scroll', updateBackgroundScroll); if (bgFrame) cancelAnimationFrame(bgFrame) }, { once: true })
        let backgroundVideo = atmosphere.querySelector('video')
        if (mode === 'video' && videoUrl) {
          if (!backgroundVideo) {
            backgroundVideo = document.createElement('video')
            backgroundVideo.muted = true
            backgroundVideo.loop = true
            backgroundVideo.autoplay = true
            backgroundVideo.playsInline = true
            backgroundVideo.setAttribute('aria-hidden', 'true')
            atmosphere.prepend(backgroundVideo)
          }
          if (backgroundVideo.src !== new URL(videoUrl, window.location.href).href) backgroundVideo.src = videoUrl
          void backgroundVideo.play().catch(() => undefined)
        } else {
          backgroundVideo?.remove()
        }
        const footerNode = background.footerNodeLabel ?? appearance.footerNodeLabel
        const footerTitle = background.footerMusicTitle ?? appearance.footerMusicTitle
        const footerArtist = background.footerMusicArtist ?? appearance.footerMusicArtist
        root.dataset.ethFooterNode = typeof footerNode === 'string' ? footerNode.slice(0, 48) : 'ch-zrh-eth-038'
        root.dataset.ethFooterMusicTitle = typeof footerTitle === 'string' ? footerTitle.slice(0, 100) : ''
        root.dataset.ethFooterMusicArtist = typeof footerArtist === 'string' ? footerArtist.slice(0, 100) : ''


        const effects = settings.effects ?? {}
        root.dataset.ethDefaultEffect = ['none', 'glow', 'scanlines', 'grain'].includes(String(effects.defaultEffect)) ? String(effects.defaultEffect) : 'none'
        root.dataset.ethTransitions = effects.transitions === false ? 'false' : 'true'
        root.dataset.ethProfileEffects = effects.allowProfileEffects === false ? 'false' : 'true'

        const cursor = settings.cursor ?? {}
        root.dataset.ethDefaultCursor = ['default', 'crosshair', 'glow'].includes(String(cursor.defaultCursor)) ? String(cursor.defaultCursor) : 'default'
        root.dataset.ethCustomCursor = cursor.allowCustomCursor === false ? 'false' : 'true'
        root.dataset.ethCursorTrails = cursor.allowTrails === false ? 'false' : 'true'
        document.getElementById('eth-global-cursor-style')?.remove()
        const cursorImageUrl = safeUrl(cursor.imageUrl)
        if (cursor.enabled === true && cursorImageUrl) {
          const cursorImage = new Image()
          cursorImage.onload = () => {
            if (!active) return
            const size = Math.max(16, Math.min(128, Number(cursor.size ?? 40)))
            const canvas = document.createElement('canvas')
            canvas.width = size; canvas.height = size
            const context = canvas.getContext('2d')
            if (!context) return
            context.drawImage(cursorImage, 0, 0, size, size)
            const hotspotX = Math.max(0, Math.min(size - 1, Number(cursor.hotspotX ?? 4)))
            const hotspotY = Math.max(0, Math.min(size - 1, Number(cursor.hotspotY ?? 4)))
            const fallback = ['auto', 'pointer', 'crosshair'].includes(String(cursor.fallback)) ? String(cursor.fallback) : 'auto'
            let imageData = ''
            try { imageData = canvas.toDataURL('image/png') } catch { return }
            const style = document.createElement('style')
            style.id = 'eth-global-cursor-style'
            style.textContent = 'html, body, body * { cursor: url("' + imageData + '") ' + hotspotX + ' ' + hotspotY + ', ' + fallback + ' !important; }'
            document.head.append(style)
          }
          cursorImage.src = cursorImageUrl
        }

        const site = settings.site ?? {}
        root.dataset.ethSiteName = typeof site.name === 'string' ? site.name : 'ETH'
        root.dataset.ethSupportContact = typeof site.supportContact === 'string' ? site.supportContact : ''
        if (typeof site.description === 'string') {
          const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
          const socialDescription = document.querySelector<HTMLMetaElement>('meta[property="og:description"]')
          if (description) description.content = site.description
          if (socialDescription) socialDescription.content = site.description
        }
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
        root.dataset.ethClickSounds = sounds.clickEnabled === false || sounds.allowClickSounds === false ? 'false' : 'true'
        root.dataset.ethHoverSounds = sounds.hoverEnabled === false || sounds.allowHoverSounds === false ? 'false' : 'true'
        root.dataset.ethSoundCooldown = String(Math.max(0, Math.min(5000, Number(sounds.cooldownMs ?? 180))))
        const clickSoundUrl = safeUrl(sounds.clickUrl)
        const hoverSoundUrl = safeUrl(sounds.hoverUrl)
        root.dataset.ethGlobalClickAudio = clickSoundUrl ? 'true' : 'false'
        root.dataset.ethGlobalHoverAudio = hoverSoundUrl ? 'true' : 'false'
        const lastGlobalSoundAt = { click: 0, hover: 0 }
        const playGlobalSound = (kind: 'click' | 'hover', url: string, volume: number) => {
          if (sounds.enabled === false || !url || volume <= 0) return
          const now = Date.now()
          if (now - lastGlobalSoundAt[kind] < Math.max(0, Number(sounds.cooldownMs ?? 180))) return
          lastGlobalSoundAt[kind] = now
          const audio = new Audio(url)
          audio.volume = Math.max(0, Math.min(1, Number(sounds.defaultVolume ?? 35) / 100 * volume / 100))
          void audio.play().catch(() => undefined)
        }
        const soundTargets = 'a, button, [role="button"], input[type="button"], input[type="submit"], summary, [data-eth-sound]'
        const onGlobalClick = (event: Event) => {
          if (sounds.clickEnabled === false || sounds.allowClickSounds === false) return
          if (event.target instanceof Element && event.target.closest(soundTargets)) playGlobalSound('click', clickSoundUrl, Number(sounds.clickVolume ?? 100))
        }
        const onGlobalHover = (event: PointerEvent) => {
          if (sounds.hoverEnabled === false || sounds.allowHoverSounds === false || !hoverSoundUrl) return
          if (!(event.target instanceof Element)) return
          const target = event.target.closest(soundTargets)
          if (!target || (event.relatedTarget instanceof Node && target.contains(event.relatedTarget))) return
          playGlobalSound('hover', hoverSoundUrl, Number(sounds.hoverVolume ?? 65))
        }
        document.addEventListener('click', onGlobalClick, true)
        document.addEventListener('pointerover', onGlobalHover, true)
        window.addEventListener('pagehide', () => {
          document.removeEventListener('click', onGlobalClick, true)
          document.removeEventListener('pointerover', onGlobalHover, true)
        }, { once: true })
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
      window.removeEventListener('eth:owner-settings-published', refreshExperience)
    }
  }, [])
  return null
}
