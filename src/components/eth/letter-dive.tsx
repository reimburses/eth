import { useId } from 'react'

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
  y: 620,
  width: 1320,
  size: 650,
  family: '"Arial Black", "Helvetica Neue", Arial, sans-serif',
}

const TEXT_PROPS = {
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
  const eased = p * p * (3 - 2 * p)
  const scale = preview ? 1 : 1 + eased * (zoom - 1)
  const handoffRaw = Math.max(0, Math.min(1, (p - 0.84) / 0.16))
  const handoff = handoffRaw * handoffRaw * (3 - 2 * handoffRaw)
  const wallDepth = Math.max(24, Math.min(180, depth)) * (preview ? 0.72 : 1)
  const wallLayers = 56

  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
      style={{
        opacity: preview ? 1 : 1 - handoff,
        transform: preview
          ? undefined
          : `perspective(1400px) rotateX(${(1 - eased) * 0.65}deg) scale(${scale})`,
        transformOrigin: `${focusX}% ${focusY}%`,
        transformStyle: 'preserve-3d',
        willChange: 'transform, opacity',
        filter: 'drop-shadow(0 28px 38px rgba(0,0,0,.72))',
      }}
    >
      <defs>
        <mask id={`${id}-face`} maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900">
          <rect width="1600" height="900" fill="black" />
          <text {...TEXT_PROPS} fill="white">eth</text>
        </mask>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#aab5b2" />
          <stop offset=".045" stopColor="#596360" />
          <stop offset=".16" stopColor="#252d2b" />
          <stop offset=".42" stopColor="#080b0a" />
          <stop offset=".72" stopColor="#171e1c" />
          <stop offset=".9" stopColor="#56615e" />
          <stop offset="1" stopColor="#111615" />
        </linearGradient>
        <linearGradient id={`${id}-face-glass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e5ffff" stopOpacity=".13" />
          <stop offset=".18" stopColor="#d9ffff" stopOpacity=".025" />
          <stop offset=".54" stopColor="#000" stopOpacity=".04" />
          <stop offset="1" stopColor="#c8e5df" stopOpacity=".13" />
        </linearGradient>
        <linearGradient id={`${id}-edge-light`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9e7e3" stopOpacity=".58" />
          <stop offset=".24" stopColor="#84918d" stopOpacity=".12" />
          <stop offset=".72" stopColor="#030605" stopOpacity=".12" />
          <stop offset="1" stopColor="#a8b7b2" stopOpacity=".3" />
        </linearGradient>
        <filter id={`${id}-shadow`} x="-35%" y="-35%" width="180%" height="190%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
        <filter id={`${id}-soft-face`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation=".7" />
        </filter>
      </defs>

      {/* The extrusion is a real offset silhouette. The face covers its front,
          leaving only the continuous side wall visible around the letter edges. */}
      <text
        {...TEXT_PROPS}
        fill="#000"
        stroke="#000"
        strokeWidth="42"
        strokeLinejoin="round"
        transform={`translate(${wallDepth * 0.34} ${wallDepth * 0.78 + 18})`}
        filter={`url(#${id}-shadow)`}
        opacity=".82"
      >eth</text>
      {Array.from({ length: wallLayers }, (_, index) => {
        const t = (index + 1) / wallLayers
        return (
          <text
            key={index}
            {...TEXT_PROPS}
            fill={`url(#${id}-wall)`}
            transform={`translate(${t * wallDepth * 0.34} ${t * wallDepth * 0.78})`}
          >eth</text>
        )
      })}

      <image
        href={background}
        x="0"
        y="0"
        width="1600"
        height="900"
        preserveAspectRatio="xMidYMid slice"
        mask={`url(#${id}-face)`}
        style={{
          filter: `blur(.65px) brightness(${brightness / 100}) saturate(.88)`,
        }}
      />
      <rect
        width="1600"
        height="900"
        fill={`url(#${id}-face-glass)`}
        mask={`url(#${id}-face)`}
      />

      {/* Fine machined edge, not a thick outline. */}
      <text
        {...TEXT_PROPS}
        fill="none"
        stroke="#030605"
        strokeWidth="5"
        strokeLinejoin="round"
      >eth</text>
      <text
        {...TEXT_PROPS}
        fill="none"
        stroke={`url(#${id}-edge-light)`}
        strokeWidth="1.65"
        strokeLinejoin="round"
      >eth</text>
      <text
        {...TEXT_PROPS}
        fill="none"
        stroke="#e2f4ef"
        strokeOpacity=".17"
        strokeWidth=".7"
        strokeLinejoin="round"
        transform="translate(-.8 -.8)"
      >eth</text>
    </svg>
  )
}
