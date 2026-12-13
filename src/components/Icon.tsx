import type { SVGProps } from 'react'

/** Icons from Components v2 → Icons (137:2333): 24×24 viewBox, 1.25px line, currentColor. */
const PATHS = {
  // "arrow-up-right" renders as a short right arrow in every Figma instance; kept identical.
  arrow: ['M4.92893 12H19.0711', 'M12.7071 5.63604L19.0711 12L12.7071 18.364'],
  'arrow-right': ['M4 12H20', 'M13 5L20 12L13 19'],
  menu: ['M3 7H21', 'M3 12H21', 'M3 17H21'],
  x: ['M5 5L19 19', 'M19 5L5 19'],
  plus: ['M12 4V20', 'M4 12H20'],
  minus: ['M4 12H20'],
  alert: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7.5V13', 'M12 16.2V16.5'],
  download: ['M12 4V15', 'M7.5 10.5L12 15L16.5 10.5', 'M5 19H19'],
} as const

export type IconName = keyof typeof PATHS

export function Icon({ name, size = 24, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  const round = name === 'download' || name === 'alert'
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap={round ? 'round' : undefined}
      strokeLinejoin={round ? 'round' : undefined}
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  )
}
