/**
 * AdminConsole — searchable document list on the left, metadata editor and
 * version history on the right. Metadata, status and audit only: uploads and
 * re-indexing are outside what api/documents.py offers.
 */
import { useState } from 'react'
import { InfoIcon } from '@/components/icons'
import { Button } from '@/components/ui'
import { useInstitutions } from '@/hooks/useInstitutions'
import { useTranslation } from '@/hooks/useTranslation'
import { DocumentDetail } from './DocumentDetail'
import { DocumentFilters, type DocumentFilterValues } from './DocumentFilters'
import { DocumentTable } from './DocumentTable'
import { Pagination } from './Pagination'
import { useDocumentList } from './useAdminDocuments'
import styles from './AdminConsole.module.css'

const PAGE_SIZE = 20

export function AdminConsole() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState<DocumentFilterValues>({})
  const [offset, setOffset] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const { institutions } = useInstitutions()
  const list = useDocumentList({ ...filters, limit: PAGE_SIZE, offset })

  const applyFilters = (next: DocumentFilterValues) => {
    setFilters(next)
    setOffset(0) // a new search starts at the first page
  }

  let body
  if (list.isPending) {
    body = <p className={styles.status}>{t('admin.list.loading')}</p>
  } else if (list.isError) {
    body = (
      <div className={styles.failure} role="alert">
        <span>{t('admin.list.loadFailed')}</span>
        <Button size="sm" onClick={() => void list.refetch()}>
          {t('common.retry')}
        </Button>
      </div>
    )
  } else if (list.data.items.length === 0) {
    body = <p className={styles.status}>{t('admin.list.empty')}</p>
  } else {
    body = (
      <DocumentTable
        items={list.data.items}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
    )
  }

  return (
    <main className={styles.page}>
      <div className={styles.inner}>
        <header className={styles.head}>
          <h1 className={styles.title}>{t('admin.title')}</h1>
          <p className={styles.subtitle}>{t('admin.subtitle')}</p>
        </header>
        <p className={styles.note} role="note">
          <InfoIcon />
          <span>{t('admin.scopeNote')}</span>
        </p>

        <div className={styles.workspace} data-detail={selectedId !== null}>
          <section className={styles.listPanel} aria-label={t('admin.title')}>
            <DocumentFilters
              value={filters}
              institutions={institutions}
              onChange={applyFilters}
            />
            {body}
            {list.data && (
              <Pagination
                total={list.data.total}
                limit={PAGE_SIZE}
                offset={offset}
                onOffsetChange={setOffset}
              />
            )}
          </section>
          {selectedId !== null && (
            <DocumentDetail
              key={selectedId}
              id={selectedId}
              institutions={institutions}
              onClose={() => setSelectedId(null)}
            />
          )}
        </div>
      </div>
    </main>
  )
}
