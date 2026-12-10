import { BadgeCheck } from 'lucide-react'
import { EthMark } from '@/components/eth/logo'

type LetterDiveChromeProps = {
  serverPfpUrl?: string
  discordInviteUrl?: string
  brandLabel?: string
  inviteLabel?: string
  footerLabel?: string
}

/** Shared letter-intro branding. Used by the live homepage and Studio preview. */
export function LetterDiveChrome({ serverPfpUrl = '', discordInviteUrl = 'https://discord.gg/eths', brandLabel = 'eth', inviteLabel: customInviteLabel, footerLabel = 'private group.' }: LetterDiveChromeProps) {
  const configured = discordInviteUrl.trim()
  const candidate = /^https?:\/\//i.test(configured) ? configured : `https://${configured}`
  const validInvite = /^https:\/\/(discord\.gg\/|discord\.com\/invite\/)[^\s/?#]+\/?$/i.test(candidate)
  const inviteUrl = validInvite && !/^https:\/\/discord\.gg\/Zgfnu3j4h\/?$/i.test(candidate)
    ? candidate.replace(/\/$/, '')
    : 'https://discord.gg/eths'
  const inviteText = customInviteLabel === undefined ? inviteUrl.replace(/^https?:\/\//i, '') : customInviteLabel.trim()

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between px-[6.7vw] pt-[2.8vh] pb-[6.5vh] text-white">
      <div className="flex w-full items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3.5">
          {serverPfpUrl
            ? <img src={serverPfpUrl} alt="" className="size-10 shrink-0 rounded-xl border border-white/15 object-cover shadow-lg sm:size-10" />
            : <EthMark className="size-10 shrink-0" />}
          {brandLabel && <span className="text-[clamp(17px,1.8vw,23px)] font-semibold tracking-tight">{brandLabel}</span>}
          {brandLabel && <BadgeCheck className="size-6 shrink-0 fill-[#5865f2] text-white drop-shadow-[0_2px_8px_#5865f266]" strokeWidth={2.2} aria-label="Verified" />}
        </div>
        {inviteText && <a
          href={inviteUrl}
          target="_blank"
          rel="noreferrer"
          className="pointer-events-auto shrink-0 text-right text-[clamp(14px,1.8vw,22px)] font-semibold tracking-tight text-white/90 transition-opacity hover:opacity-65 focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          aria-label={`Join the ETH Discord: ${inviteText}`}
        >
          {inviteText}
        </a>}}
      </div>
      {footerLabel && <div className="w-full text-left text-[clamp(13px,1.55vw,20px)] font-medium tracking-tight text-white/45">{footerLabel}</div>}
    </div>
  )
}
