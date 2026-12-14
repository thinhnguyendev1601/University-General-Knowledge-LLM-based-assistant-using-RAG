import type { ReactNode } from 'react'
import styles from './ChatWorkspace.module.css'

interface HistoryRailProps {
  open: boolean
  /** Below 768px the rail is a slide-over drawer with a scrim. */
  narrow: boolean
  onClose: () => void
  children: ReactNode
}

/** Collapsible container for the history sidebar. `inert` keeps it out of the tab order when closed. */
export function HistoryRail({
  open,
  narrow,
  onClose,
  children,
}: HistoryRailProps) {
  return (
    <>
      <div
        className={styles.rail}
        data-open={open}
        inert={!open}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && narrow) onClose()
        }}
      >
        {children}
      </div>
      {narrow && open && (
        <div className={styles.scrim} onClick={onClose} aria-hidden="true" />
      )}
    </>
  )
}
