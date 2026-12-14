import { useId, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import { Pagination } from './Pagination'
import { useDocumentVersions } from './useAdminDocuments'
import styles from './DocumentDetail.module.css'

const PAGE_SIZE = 10

interface RowProps {
  label: string
  children: ReactNode
}

function Row({ label, children }: RowProps) {
  return (
    <div className={styles.versionRow}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

/** First 12 characters of a SHA-256; the full value is in the tooltip. */
function Hash({ value }: { value: string | null }) {
  const { t } = useTranslation()
  if (!value) return <>{t('common.empty')}</>
  return (
    <code className={styles.hash} title={value}>
      {value.slice(0, 12)}…
    </code>
  )
}

export function VersionsList({ documentId }: { documentId: string }) {
  const { t, locale } = useTranslation()
  const headingId = useId()
  const [offset, setOffset] = useState(0)
  const query = useDocumentVersions(documentId, PAGE_SIZE, offset)
  const empty = t('common.empty')

  return (
    <section className={styles.versions} aria-labelledby={headingId}>
      <h3 id={headingId} className={styles.sectionTitle}>
        {t('admin.versions.title')}
      </h3>
      {query.isPending && <p className={styles.muted}>{t('common.loading')}</p>}
      {query.isError && (
        <div className={styles.failure} role="alert">
          <span>{t('admin.versions.loadFailed')}</span>
          <Button size="sm" onClick={() => void query.refetch()}>
            {t('common.retry')}
          </Button>
        </div>
      )}
      {query.data && query.data.items.length === 0 && (
        <p className={styles.muted}>{t('admin.versions.empty')}</p>
      )}
      {query.data && query.data.items.length > 0 && (
        <>
          <ul className={styles.versionList}>
            {query.data.items.map((item) => (
              <li key={item.id} className={styles.version}>
                <dl>
                  <Row label={t('admin.versions.version')}>{item.version}</Row>
                  <Row label={t('admin.versions.origin')}>
                    {t(`admin.versions.originValues.${item.origin}`)}
                  </Row>
                  <Row label={t('admin.versions.processing')}>
                    {item.processingStatus
                      ? t(
                          `admin.versions.processingValues.${item.processingStatus}`
                        )
                      : empty}
                  </Row>
                  <Row label={t('admin.versions.format')}>
                    {item.fileFormat ?? empty}
                  </Row>
                  <Row label={t('admin.versions.pages')}>
                    {item.nPages ?? empty}
                  </Row>
                  <Row label={t('admin.versions.sha256Raw')}>
                    <Hash value={item.sha256Raw} />
                  </Row>
                  <Row label={t('admin.versions.sha256Text')}>
                    <Hash value={item.sha256Text} />
                  </Row>
                  <Row label={t('admin.versions.createdAt')}>
                    {new Date(item.createdAt).toLocaleString(locale)}
                  </Row>
                </dl>
              </li>
            ))}
          </ul>
          <Pagination
            total={query.data.total}
            limit={PAGE_SIZE}
            offset={offset}
            onOffsetChange={setOffset}
            label={t('admin.versions.title')}
          />
        </>
      )}
    </section>
  )
}
