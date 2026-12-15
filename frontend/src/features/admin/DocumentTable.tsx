/**
 * DocumentTable — a table on desktop and stacked cards below 768px (the CSS
 * restyles the same markup, using each cell's data-label).
 */
import { Badge } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import type { CorpusRole, DocumentStatus, DocumentView } from '@/types'
import { formatDate } from '@/utils'
import styles from './AdminConsole.module.css'

const ROLE_TONE = {
  indexed: 'brand',
  holdout: 'warning',
  excluded: 'neutral',
} as const satisfies Record<CorpusRole, 'brand' | 'warning' | 'neutral'>

const STATUS_TONE = {
  current: 'success',
  superseded: 'warning',
  unknown: 'neutral',
} as const satisfies Record<DocumentStatus, 'success' | 'warning' | 'neutral'>

interface DocumentTableProps {
  items: DocumentView[]
  selectedId: string | null
  onSelect: (id: string) => void
}

export function DocumentTable({
  items,
  selectedId,
  onSelect,
}: DocumentTableProps) {
  const { t, language } = useTranslation()
  const labels = {
    docId: t('admin.columns.docId'),
    docType: t('admin.fields.docType'),
    institution: t('admin.columns.institution'),
    corpusRole: t('admin.columns.corpusRole'),
    docStatus: t('admin.columns.docStatus'),
    lang: t('admin.columns.lang'),
    updatedAt: t('admin.columns.updatedAt'),
    action: t('admin.columns.action'),
  }

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <caption className="sr-only">{t('admin.title')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('admin.columns.title')}</th>
            {Object.values(labels).map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((doc) => {
            const selected = doc.id === selectedId
            return (
              <tr key={doc.id} data-selected={selected}>
                <td className={styles.titleCell}>
                  <button
                    type="button"
                    className={styles.rowButton}
                    aria-current={selected ? 'true' : undefined}
                    onClick={() => onSelect(doc.id)}
                  >
                    {doc.title}
                  </button>
                </td>
                <td data-label={labels.docId}>{doc.docId}</td>
                <td data-label={labels.docType}>{doc.docType}</td>
                <td data-label={labels.institution}>
                  {doc.institutionId?.toUpperCase() ?? t('common.empty')}
                </td>
                <td data-label={labels.corpusRole}>
                  <Badge tone={ROLE_TONE[doc.corpusRole]}>
                    {t(`admin.corpusRole.${doc.corpusRole}`)}
                  </Badge>
                </td>
                <td data-label={labels.docStatus}>
                  <Badge tone={STATUS_TONE[doc.docStatus]}>
                    {t(`admin.docStatus.${doc.docStatus}`)}
                  </Badge>
                </td>
                <td data-label={labels.lang}>{doc.lang}</td>
                <td data-label={labels.updatedAt}>
                  {formatDate(doc.updatedAt, language)}
                </td>
                <td data-label={labels.action}>
                  <button
                    type="button"
                    className={styles.editAction}
                    aria-label={`${t('admin.columns.edit')}: ${doc.title}`}
                    onClick={() => onSelect(doc.id)}
                  >
                    {t('admin.columns.edit')}
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}