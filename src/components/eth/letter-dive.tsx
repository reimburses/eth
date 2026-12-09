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
  zoom = 7,
  focusX = 50,
  focusY = 48,
  depth = 104,
  preview = false,
}: LetterDiveProps) {
  const id = useId().replace(/:/g, '')
  const p = Math.max(0, Math.min(1, progress))
  const eased = p * p * (3 - 2 * p)
  const scale = preview ? 1 : 1 + eased * (zoom - 1)
  const handoffRaw = Math.max(0, Math.min(1, (p - 0.84) / 0.16))
  const handoff = handoffRaw * handoffRaw * (3 - 2 * handoffRaw)
  const wallDepth = Math.max(64, Math.min(220, depth)) * (preview ? 0.82 : 1)
  const wallLayers = 96
  const wallX = wallDepth * 0.46
  const wallY = wallDepth * 0.88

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
          : `perspective(1400px) rotateX(${(1 - eased) * 0.45}deg) scale(${scale})`,
        transformOrigin: `${focusX}% ${focusY}%`,
        transformStyle: 'preserve-3d',
        willChange: 'transform, opacity',
        filter: 'drop-shadow(0 30px 42px rgba(0,0,0,.78))',
      }}
    >
      <defs>
        <mask id={`${id}-face`} maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900">
          <rect width="1600" height="900" fill="black" />
          <text {...TEXT_PROPS} fill="white">eth</text>
        </mask>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#aebbb6" />
          <stop offset=".035" stopColor="#788680" />
          <stop offset=".12" stopColor="#39443f" />
          <stop offset=".3" stopColor="#111714" />
          <stop offset=".56" stopColor="#050807" />
          <stop offset=".78" stopColor="#1a2420" />
          <stop offset=".94" stopColor="#63716b" />
          <stop offset="1" stopColor="#17201c" />
        </linearGradient>
        <linearGradient id={`${id}-face-glass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e5ffff" stopOpacity=".12" />
          <stop offset=".16" stopColor="#d9ffff" stopOpacity=".018" />
          <stop offset=".52" stopColor="#000" stopOpacity=".025" />
          <stop offset="1" stopColor="#c8e5df" stopOpacity=".1" />
        </linearGradient>
        <linearGradient id={`${id}-edge-light`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e5f2ed" stopOpacity=".78" />
          <stop offset=".2" stopColor="#9baaa3" stopOpacity=".24" />
          <stop offset=".62" stopColor="#030605" stopOpacity=".08" />
          <stop offset="1" stopColor="#c4d2cb" stopOpacity=".52" />
        </linearGradient>
        <filter id={`${id}-shadow`} x="-35%" y="-35%" width="180%" height="190%">
          <feGaussianBlur stdDeviation="24" />
        </filter>
      </defs>

      {/* Deep offset extrusion. The tightly spaced silhouettes form one continuous
          side wall; the unblurred front face then sits over its leading edge. */}
      <text
        {...TEXT_PROPS}
        fill="#000"
        stroke="#000"
        strokeWidth="48"
        strokeLinejoin="round"
        transform={`translate(${wallX + 10} ${wallY + 22})`}
        filter={`url(#${id}-shadow)`}
        opacity=".9"
      >eth</text>
      {Array.from({ length: wallLayers }, (_, index) => {
        const t = (index + 1) / wallLayers
        return (
          <text
            key={index}
            {...TEXT_PROPS}
            fill={`url(#${id}-wall)`}
            stroke="#080d0b"
            strokeOpacity=".16"
            strokeWidth=".55"
            strokeLinejoin="round"
            transform={`translate(${t * wallX} ${t * wallY})`}
          >eth</text>
        )
      })}

      {/* Original uploaded pixels are used directly. No blur, resampling filter,
          or destructive compression is applied to the image inside the glyphs. */}
      <image
        href={background}
        x="0"
        y="0"
        width="1600"
        height="900"
        preserveAspectRatio="xMidYMid slice"
        imageRendering="auto"
        mask={`url(#${id}-face)`}
        style={{ filter: `brightness(${brightness / 100}) saturate(.96)` }}
      />
      <rect
        width="1600"
        height="900"
        fill={`url(#${id}-face-glass)`}
        mask={`url(#${id}-face)`}
      />

      {/* Thin machined bevels: a dark inset edge and a restrained top highlight. */}
      <text {...TEXT_PROPS} fill="none" stroke="#020403" strokeWidth="6" strokeLinejoin="round">eth</text>
      <text {...TEXT_PROPS} fill="none" stroke={`url(#${id}-edge-light)`} strokeWidth="2.2" strokeLinejoin="round">eth</text>
      <text
        {...TEXT_PROPS}
        fill="none"
        stroke="#e2f4ef"
        strokeOpacity=".2"
        strokeWidth=".8"
        strokeLinejoin="round"
        transform="translate(-1 -1)"
      >eth</text>
    </svg>
  )
}
