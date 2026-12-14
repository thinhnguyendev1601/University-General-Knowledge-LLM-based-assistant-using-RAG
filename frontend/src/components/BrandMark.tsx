import styles from './BrandMark.module.css'

interface BrandMarkProps {
  size?: number
}

/** Flat blue tile with a graduation-cap glyph. Colours come from tokens. */
export function BrandMark({ size = 32 }: BrandMarkProps) {
  return (
    <svg
      className={styles.mark}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
    >
      <rect className={styles.tile} width="32" height="32" rx="8" />
      <g className={styles.glyph} transform="translate(6 6) scale(0.8333)">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </g>
    </svg>
  )
}
