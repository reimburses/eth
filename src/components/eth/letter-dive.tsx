import { useId, useMemo } from 'react'

type LetterDiveProps = {
  background: string
  brightness?: number
  progress?: number
  zoom?: number
  focusX?: number
  focusY?: number
  depth?: number
  preview?: boolean
}

const LETTER = {
  x: 800,
  y: 610,
  width: 1320,
  size: 560,
  family: '"Arial Black", Impact, Arial, sans-serif',
}

const LETTER_TEXT_PROPS = {
  x: LETTER.x,
  y: LETTER.y,
  textAnchor: 'middle' as const,
  textLength: LETTER.width,
  lengthAdjust: 'spacingAndGlyphs' as const,
  fontFamily: LETTER.family,
  fontSize: LETTER.size,
  fontWeight: 900,
}

export function LetterDive({
  background,
  brightness = 38,
  progress = 0,
  zoom = 5.2,
  focusX = 65,
  focusY = 52,
  depth = 92,
  preview = false,
}: LetterDiveProps) {
  const id = useId().replace(/:/g, '')
  const p = Math.max(0, Math.min(1, progress))
  const scale = preview ? 1 : 1 + p * (zoom - 1)
  const handoffRaw = Math.max(0, Math.min(1, (p - 0.82) / 0.18))
  const handoff = handoffRaw * handoffRaw * (3 - 2 * handoffRaw)
  const wallLayers = Math.max(32, Math.min(140, Math.round(depth)))
  const textProps = LETTER_TEXT_PROPS
  const wall = useMemo(() => Array.from({ length: wallLayers }, (_, index) => {
    const t = index + 1
    const offset = (t / wallLayers) * (preview ? 56 : 92)
    return (
      <text
        key={t}
        {...textProps}
        fill={`url(#${id}-wall)`}
        stroke="#080b0b"
        strokeWidth="1.7"
        strokeLinejoin="round"
        transform={`translate(${offset * 0.58} ${offset * 0.82})`}
      >ETH</text>
    )
  }), [wallLayers, preview, id])

  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
      style={{
        opacity: preview ? 1 : 1 - handoff,
        transform: preview ? undefined : `perspective(1200px) rotateX(${(1 - p) * 1.1}deg) scale(${scale})`,
        transformOrigin: `${focusX}% ${focusY}%`,
        transformStyle: 'preserve-3d',
        willChange: 'transform, opacity',
        filter: 'drop-shadow(0 24px 36px rgba(0,0,0,.78))',
      }}
    >
      <defs>
        <mask id={`${id}-letter-mask`}>
          <rect width="1600" height="900" fill="black" />
          <text {...textProps} fill="white">ETH</text>
        </mask>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#89908f" />
          <stop offset=".12" stopColor="#424948" />
          <stop offset=".32" stopColor="#171c1b" />
          <stop offset=".56" stopColor="#050707" />
          <stop offset=".78" stopColor="#303837" />
          <stop offset="1" stopColor="#090c0c" />
        </linearGradient>
        <linearGradient id={`${id}-bevel`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c2ccca" stopOpacity=".68" />
          <stop offset=".12" stopColor="#737d7b" stopOpacity=".9" />
          <stop offset=".28" stopColor="#252b2a" />
          <stop offset=".7" stopColor="#090c0b" />
          <stop offset=".88" stopColor="#68716f" stopOpacity=".78" />
          <stop offset="1" stopColor="#111514" />
        </linearGradient>
        <linearGradient id={`${id}-gloss`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".22" />
          <stop offset=".2" stopColor="#d9ffff" stopOpacity=".055" />
          <stop offset=".52" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#d9ffff" stopOpacity=".11" />
        </linearGradient>
        <filter id={`${id}-shadow`} x="-35%" y="-35%" width="170%" height="180%">
          <feGaussianBlur stdDeviation="24" />
        </filter>
        <filter id={`${id}-front-softness`} x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation=".55" />
        </filter>
      </defs>

      {/* A single continuous extrusion, lit from above-left, gives the letters their deep side walls. */}
      <text {...textProps} fill="#000" stroke="#000" strokeWidth="112" strokeLinejoin="round" transform="translate(28 38)" filter={`url(#${id}-shadow)`} opacity=".8">ETH</text>
      {wall}

      {/* Front bevel: broad dark shoulder, narrow metallic lip, then the image-filled face. */}
      <text {...textProps} fill="none" stroke="#080b0b" strokeWidth="34" strokeLinejoin="round">ETH</text>
      <text {...textProps} fill="none" stroke={`url(#${id}-bevel)`} strokeWidth="23" strokeLinejoin="round">ETH</text>
      <text {...textProps} fill="none" stroke="#aab4b1" strokeOpacity=".28" strokeWidth="2.2" strokeLinejoin="round" transform="translate(-1 -1)">ETH</text>
      <image
        href={background}
        x="0"
        y="0"
        width="1600"
        height="900"
        preserveAspectRatio="xMidYMid slice"
        mask={`url(#${id}-letter-mask)`}
        style={{ filter: `blur(.55px) brightness(${brightness / 100}) saturate(.88)` }}
      />
      <rect width="1600" height="900" fill={`url(#${id}-gloss)`} mask={`url(#${id}-letter-mask)`} />
      <text {...textProps} fill="none" stroke="#050707" strokeWidth="7" strokeLinejoin="round" opacity=".94">ETH</text>
      <text {...textProps} fill="none" stroke="#d8eeee" strokeOpacity=".24" strokeWidth="1.2" strokeLinejoin="round">ETH</text>
    </svg>
  )
}
