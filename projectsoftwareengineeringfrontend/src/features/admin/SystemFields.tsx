import { useTranslation } from '@/hooks/useTranslation'
import type { TranslationKey } from '@/i18n'
import type { DocumentView } from '@/types'
import styles from './DocumentDetail.module.css'

interface SystemFieldsProps {
  doc: DocumentView
}

/** Fields the API never lets an admin change, shown as plain text. */
export function SystemFields({ doc }: SystemFieldsProps) {
  const { t, locale } = useTranslation()
  const when = (iso: string) => new Date(iso).toLocaleString(locale)
  const rows: [TranslationKey, string][] = [
    ['admin.fields.id', doc.id],
    ['admin.fields.docId', doc.docId],
    ['admin.fields.lang', doc.lang],
    ['admin.fields.corpusRole', t(`admin.corpusRole.${doc.corpusRole}`)],
    ['admin.fields.versionGroup', doc.versionGroup ?? t('common.empty')],
    ['admin.fields.createdAt', when(doc.createdAt)],
    ['admin.fields.updatedAt', when(doc.updatedAt)],
  ]
  return (
    <dl className={styles.system}>
      {rows.map(([key, value]) => (
        <div key={key} className={styles.systemRow}>
          <dt>{t(key)}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
