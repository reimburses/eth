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
  y: 650,
  width: 1320,
  size: 580,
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

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const smoothstep = (value: number) => {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

export function LetterDive({
  background,
  brightness = 42,
  progress = 0,
  zoom = 18,
  focusX = 50,
  focusY = 48,
  depth = 48,
  preview = false,
}: LetterDiveProps) {
  const id = useId().replace(/:/g, '')
  const p = clamp(progress, 0, 1)

  // The camera keeps accelerating into the letter instead of simply scaling
  // the word until its extrusion becomes an endless wall.
  const cameraProgress = smoothstep(p)
  const cameraScale = preview ? 1 : 1 + cameraProgress * (clamp(zoom, 12, 32) - 1)
  const cameraTransform = `translate(${focusX * 16} ${focusY * 9}) scale(${cameraScale}) translate(${-focusX * 16} ${-focusY * 9})`

  // During the final part of the dive, the camera clears the extrusion. The
  // side walls move out of the camera frustum before the background handoff.
  const passThrough = smoothstep((p - 0.68) / 0.29)
  const wallTravel = preview ? 1 : 1 - passThrough * 0.985
  const wallOpacity = preview ? 1 : 1 - passThrough * 0.92
  // Slightly exaggerate the configured extrusion so the glass reads as a
  // thick object at normal viewport size, not a thin outlined letter.
  const wallDepth = clamp(depth, 24, 180) * 1.45 * (preview ? 1 : wallTravel)
  const wallX = wallDepth * 0.58
  const wallY = wallDepth * 0.74

  const handoff = smoothstep((p - 0.88) / 0.12)
  const wallLayers = 18

  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="eth-letter-dive-svg absolute inset-0 h-full w-full"
      style={{ opacity: preview ? 1 : 1 - handoff }}
    >
      <defs>
        <mask id={`${id}-face`} maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900">
          <rect width="1600" height="900" fill="black" />
          <text {...TEXT_PROPS} fill="white" transform={cameraTransform}>eth</text>
        </mask>
        <linearGradient id={`${id}-face-metal`} x1="0" y1="0" x2="0.92" y2="1">
          <stop offset="0" stopColor="#020605" />
          <stop offset=".12" stopColor="#17231f" />
          <stop offset=".24" stopColor="#07100e" />
          <stop offset=".39" stopColor="#263b39" />
          <stop offset=".52" stopColor="#050908" />
          <stop offset=".68" stopColor="#101b19" />
          <stop offset=".82" stopColor="#020504" />
          <stop offset=".94" stopColor="#1b2925" />
          <stop offset="1" stopColor="#030605" />
        </linearGradient>
        <linearGradient id={`${id}-face-sheen`} x1="0" y1="0" x2="1" y2=".22">
          <stop offset="0" stopColor="#d7eee8" stopOpacity=".02" />
          <stop offset=".18" stopColor="#b5d5cf" stopOpacity=".18" />
          <stop offset=".28" stopColor="#07100f" stopOpacity="0" />
          <stop offset=".55" stopColor="#d5eee8" stopOpacity=".1" />
          <stop offset=".72" stopColor="#020706" stopOpacity="0" />
          <stop offset=".9" stopColor="#c6e6df" stopOpacity=".14" />
          <stop offset="1" stopColor="#07100f" stopOpacity=".02" />
        </linearGradient>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".9" />
          <stop offset=".012" stopColor="#dffff2" stopOpacity=".68" />
          <stop offset=".045" stopColor="#9dc8b6" stopOpacity=".32" />
          <stop offset=".12" stopColor="#e8fff5" stopOpacity=".16" />
          <stop offset=".24" stopColor="#15231e" stopOpacity=".58" />
          <stop offset=".43" stopColor="#07100d" stopOpacity=".78" />
          <stop offset=".62" stopColor="#c7ead9" stopOpacity=".12" />
          <stop offset=".78" stopColor="#effff7" stopOpacity=".2" />
          <stop offset=".94" stopColor="#ffffff" stopOpacity=".82" />
          <stop offset="1" stopColor="#bce5d1" stopOpacity=".48" />
        </linearGradient>
        <linearGradient id={`${id}-wall-reflection`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".88" />
          <stop offset=".16" stopColor="#e2fff1" stopOpacity=".22" />
          <stop offset=".48" stopColor="#07100d" stopOpacity=".08" />
          <stop offset=".72" stopColor="#dffff0" stopOpacity=".16" />
          <stop offset="1" stopColor="#ffffff" stopOpacity=".72" />
        </linearGradient>
        <linearGradient id={`${id}-bevel`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".96" />
          <stop offset=".1" stopColor="#e1fff4" stopOpacity=".68" />
          <stop offset=".28" stopColor="#a9d8c7" stopOpacity=".16" />
          <stop offset=".52" stopColor="#dffff3" stopOpacity=".035" />
          <stop offset=".76" stopColor="#bce9d8" stopOpacity=".22" />
          <stop offset="1" stopColor="#ffffff" stopOpacity=".82" />
        </linearGradient>
        <linearGradient id={`${id}-face-glass`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3fffb" stopOpacity=".105" />
          <stop offset=".1" stopColor="#d9fff1" stopOpacity=".018" />
          <stop offset=".48" stopColor="#dffff4" stopOpacity=".008" />
          <stop offset=".86" stopColor="#c8f0df" stopOpacity=".018" />
          <stop offset="1" stopColor="#ffffff" stopOpacity=".09" />
        </linearGradient>
        <linearGradient id={`${id}-glass-edge`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".92" />
          <stop offset=".16" stopColor="#d7fff0" stopOpacity=".36" />
          <stop offset=".42" stopColor="#b5e6d4" stopOpacity=".06" />
          <stop offset=".72" stopColor="#ffffff" stopOpacity=".18" />
          <stop offset="1" stopColor="#ffffff" stopOpacity=".78" />
        </linearGradient>
        <linearGradient id={`${id}-reflection`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9fff9" stopOpacity=".2" />
          <stop offset=".24" stopColor="#c4e7df" stopOpacity=".025" />
          <stop offset=".7" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#d9fff2" stopOpacity=".12" />
        </linearGradient>
</defs>

      <g opacity={wallOpacity} transform={cameraTransform}>
        {/* A crisp contact shadow anchors the extrusion without a costly blur. */}
        <text
          {...TEXT_PROPS}
          fill="#000"
          stroke="#000"
          strokeWidth="24"
          strokeLinejoin="round"
          transform={`translate(${wallX + 15} ${wallY + 22})`}
          className="eth-letter-dive-shadow"
          opacity=".82"
        >eth</text>

        {/* Closely spaced, un-stroked silhouettes create one continuous
            extruded metal wall without the striped/mesh artifact. */}
        {Array.from({ length: wallLayers }, (_, index) => {
          const t = (index + 1) / wallLayers
          return (
            <text
              key={index}
              className="eth-letter-dive-wall"
              {...TEXT_PROPS}
              fill={`url(#${id}-wall)`}
              transform={`translate(${t * wallX} ${t * wallY})`}
            >eth</text>
          )
        })}

        {/* The back edge catches a narrow rim light; the front edge gets a
            darker chamfer and a separate polished highlight. */}
        {/* A dark glass core gives the side wall its thickness; narrow
            reflected bands sit on top like the highlights in polished crystal. */}
        <text
          {...TEXT_PROPS}
          fill="none"
          stroke="#020806"
          strokeOpacity=".72"
          strokeWidth="12"
          strokeLinejoin="round"
          transform={`translate(${wallX} ${wallY})`}
        >eth</text>
        <text
          {...TEXT_PROPS}
          fill="none"
          stroke={`url(#${id}-wall-reflection)`}
          strokeOpacity=".82"
          strokeWidth="5.5"
          strokeLinejoin="round"
          transform={`translate(${wallX * .88} ${wallY * .88})`}
        >eth</text>
        <text
          {...TEXT_PROPS}
          fill="none"
          stroke="#ffffff"
          strokeOpacity=".72"
          strokeWidth="1.8"
          strokeLinejoin="round"
          transform={`translate(${wallX} ${wallY})`}
        >eth</text>
      </g>

      {/* Keep the metal face visible on a clean black intro; configured
          imagery is layered over this base when the owner supplies it. */}
      {!background && <text {...TEXT_PROPS} fill={`url(#${id}-face-metal)`} transform={cameraTransform}>eth</text>}
      {!background && <rect
        width="1600"
        height="900"
        fill={`url(#${id}-face-sheen)`}
        mask={`url(#${id}-face)`}
      />}
      {!background && <rect
        width="1600"
        height="900"
        fill={`url(#${id}-face-glass)`}
        mask={`url(#${id}-face)`}
      />}

      {/* Use the uploaded source directly inside the face mask. No forced
          downscaling, blur, or rasterized text texture is applied here. */}
      {background && (
        <g mask={`url(#${id}-face)`}>
          {/* Keep the uploaded GIF/image at viewport scale while the vector
              letter mask expands. This avoids magnifying the source pixels. */}
          <image
            href={background}
            x="0"
            y="0"
            width="1600"
            height="900"
            preserveAspectRatio="xMidYMid slice"
            imageRendering="auto"
            style={{ filter: `brightness(${brightness / 100}) saturate(.96)` }}
          />
          <rect width="1600" height="900" fill={`url(#${id}-face-glass)`} />
          <rect width="1600" height="900" fill={`url(#${id}-reflection)`} />
          {/* A faint edge wash gives the transparent face a glass thickness
              without frosting or tinting the image underneath. */}
          <text {...TEXT_PROPS} fill="none" stroke={`url(#${id}-glass-edge)`} strokeWidth="3.4" strokeLinejoin="round" transform={cameraTransform}>eth</text>
        </g>
      )}

      {/* Machined front bevel: broad dark chamfer, fine steel rim, then a
          hairline highlight. This keeps the letters glossy, not outlined. */}
      <g transform={cameraTransform}>
        <text {...TEXT_PROPS} fill="none" stroke="#07120e" strokeOpacity=".24" strokeWidth="8" strokeLinejoin="round">eth</text>
        <text {...TEXT_PROPS} fill="none" stroke={`url(#${id}-bevel)`} strokeWidth="4.2" strokeLinejoin="round">eth</text>
        <text {...TEXT_PROPS} fill="none" stroke="#ffffff" strokeOpacity=".62" strokeWidth="1.25" strokeLinejoin="round" transform="translate(-1 -1)">eth</text>
        <text {...TEXT_PROPS} fill="none" stroke="#c9f4e1" strokeOpacity=".22" strokeWidth="1.1" strokeLinejoin="round" transform="translate(1.5 2)">eth</text>
      </g>
    </svg>
  )
}
