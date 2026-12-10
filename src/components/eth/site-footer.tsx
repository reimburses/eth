import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { getHomepageSettings, type HomepageSettings } from '@/lib/homepage.functions'

export function SiteFooter() {
  return (
    <footer className="eth-site-footer">
      <div className="eth-site-footer__inner mx-auto flex max-w-content flex-col gap-3 px-4 py-5 text-xs text-text-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <a href="https://discord.gg/eths" target="_blank" rel="noreferrer" className="transition hover:text-foreground">{copy?.navDiscordLabel || "Discord"}</a>
        <nav className="flex gap-4" aria-label="Legal">
          <Link to="/terms" className="hover:text-text-2">{copy?.footerTermsLabel || "Terms"}</Link>
          <Link to="/privacy" className="hover:text-text-2">{copy?.footerPrivacyLabel || "Privacy"}</Link>
        </nav>
      </div>
    </footer>
  )
}
