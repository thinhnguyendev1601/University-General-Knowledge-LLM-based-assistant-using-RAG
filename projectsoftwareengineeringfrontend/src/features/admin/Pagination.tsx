import { Button } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import styles from './AdminConsole.module.css'

interface PaginationProps {
  /** Unpaged total, from the X-Total-Count header. */
  total: number
  limit: number
  offset: number
  onOffsetChange: (offset: number) => void
  /** Accessible name of the landmark; lists on one page need distinct names. */
  label?: string
}

export function Pagination({
  total,
  limit,
  offset,
  onOffsetChange,
  label,
}: PaginationProps) {
  const { t } = useTranslation()
  if (total <= 0) return null
  const from = offset + 1
  const to = Math.min(offset + limit, total)

  return (
    <nav
      className={styles.pagination}
      aria-label={label ?? t('admin.pagination.label')}
    >
      <p className={styles.range}>
        {t('admin.pagination.range', { from, to, total })}
      </p>
      <div className={styles.pageButtons}>
        <Button
          size="sm"
          variant="secondary"
          disabled={offset <= 0}
          onClick={() => onOffsetChange(Math.max(0, offset - limit))}
        >
          {t('admin.pagination.previous')}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={offset + limit >= total}
          onClick={() => onOffsetChange(offset + limit)}
        >
          {t('admin.pagination.next')}
        </Button>
      </div>
    </nav>
  )
}
