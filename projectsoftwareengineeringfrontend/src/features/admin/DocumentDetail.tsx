import { useEffect, useId, useRef } from 'react'
import { Button } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import type { Institution } from '@/types'
import { DocumentForm } from './DocumentForm'
import { SystemFields } from './SystemFields'
import { useDocumentDetail } from './useAdminDocuments'
import { VersionsList } from './VersionsList'
import styles from './DocumentDetail.module.css'

interface DocumentDetailProps {
  id: string
  institutions: Institution[] | undefined
  onClose: () => void
}

/** Right-hand panel (a slide-over below 960px): read-only fields, form, versions. */
export function DocumentDetail({
  id,
  institutions,
  onClose,
}: DocumentDetailProps) {
  const { t } = useTranslation()
  const query = useDocumentDetail(id)
  const headingId = useId()
  const systemId = useId()
  const heading = useRef<HTMLHeadingElement>(null)
  const doc = query.data

  // Move focus into the panel so keyboard and screen-reader users land in it.
  useEffect(() => {
    heading.current?.focus()
  }, [])

  return (
    <aside className={styles.panel} aria-labelledby={headingId}>
      <header className={styles.head}>
        <h2 id={headingId} ref={heading} tabIndex={-1} className={styles.title}>
          {doc?.title ?? t('common.loading')}
        </h2>
        <Button variant="ghost" size="sm" onClick={onClose}>
          {t('common.close')}
        </Button>
      </header>

      {query.isError && (
        <div className={styles.failure} role="alert">
          <span>{t('admin.detail.loadFailed')}</span>
          <Button size="sm" onClick={() => void query.refetch()}>
            {t('common.retry')}
          </Button>
        </div>
      )}

      {doc && (
        <>
          <section aria-labelledby={systemId}>
            <h3 id={systemId} className={styles.sectionTitle}>
              {t('admin.detail.systemFields')}
            </h3>
            <SystemFields doc={doc} />
          </section>
          <DocumentForm key={doc.id} doc={doc} institutions={institutions} />
          <VersionsList documentId={doc.id} />
        </>
      )}
    </aside>
  )
}
