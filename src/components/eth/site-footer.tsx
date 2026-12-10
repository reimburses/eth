import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { getHomepageSettings, type HomepageSettings } from '@/lib/homepage.functions'

const inviteUrl = 'https://discord.gg/eths'

export function SiteFooter() {
  const [copy, setCopy] = useState<HomepageSettings | null>(null)
  const [node, setNode] = useState('ch-zrh-eth-038')
  const [musicTitle, setMusicTitle] = useState('')
  const [musicArtist, setMusicArtist] = useState('')
  const [copied, setCopied] = useState(false)
  const wordmarkRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    getHomepageSettings().then(setCopy).catch(() => undefined)
    const syncNode = () => {
      const root = document.documentElement.dataset
      setNode(root.ethFooterNode || 'ch-zrh-eth-038')
      setMusicTitle(root.ethFooterMusicTitle || '')
      setMusicArtist(root.ethFooterMusicArtist || '')
    }
    syncNode()
    window.addEventListener('eth:platform-settings', syncNode)
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        wordmarkRef.current?.classList.add('is-visible')
        observer.disconnect()
      }
    }, { threshold: 0.18 })
    if (wordmarkRef.current) observer.observe(wordmarkRef.current)
    return () => { observer.disconnect(); window.removeEventListener('eth:platform-settings', syncNode) }
  }, [])

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.open(inviteUrl, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <footer className="eth-invite-footer">
      <div className="eth-invite-footer__inner">
        <p className="eth-invite-footer__eyebrow">discord.gg/</p>
        <a
          ref={wordmarkRef}
          href={inviteUrl}
          target="_blank"
          rel="noreferrer"
          className="eth-invite-footer__wordmark"
          aria-label="Join ETH on Discord"
        >
          ETH
        </a>
        <div className="eth-invite-footer__bottom">
          <div className="eth-invite-footer__status">
            <span className="eth-invite-footer__dot" />
            <span>Secure connection</span>
            <span>{node}</span>
          </div>
          {musicTitle && <div className="eth-invite-footer__music"><span>Music</span><span>{musicTitle}{musicArtist ? ` by ${musicArtist}` : ''}</span></div>}
          <div className="eth-invite-footer__status">
            <button type="button" className="eth-invite-footer__copy" onClick={() => void copyInvite()}>
              {copied ? 'Copied' : 'Copy invite link'}
            </button>
          </div>
          <nav className="eth-invite-footer__legal" aria-label="Legal">
            {copy?.footerTermsLabel && <Link to="/terms">{copy.footerTermsLabel}</Link>}
            {copy?.footerPrivacyLabel && <Link to="/privacy">{copy.footerPrivacyLabel}</Link>}
          </nav>
        </div>
      </div>
    </footer>
  )
}
