/**
 * DocumentFilters — keyword and exact-match type apply on submit (Enter), the
 * selects apply as soon as they change. Maps onto GET /api/admin/documents.
 */
import { useState, type FormEvent } from 'react'
import { Button, Input, Select } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import {
  CORPUS_ROLES,
  DOCUMENT_STATUSES,
  isCorpusRole,
  isDocumentStatus,
  type CorpusRole,
  type DocumentStatus,
  type Institution,
} from '@/types'
import styles from './AdminConsole.module.css'

export interface DocumentFilterValues {
  q?: string
  institutionId?: string
  corpusRole?: CorpusRole
  docStatus?: DocumentStatus
  docType?: string
}

interface DocumentFiltersProps {
  value: DocumentFilterValues
  institutions: Institution[] | undefined
  onChange: (next: DocumentFilterValues) => void
}

export function DocumentFilters({
  value,
  institutions,
  onChange,
}: DocumentFiltersProps) {
  const { t, language } = useTranslation()
  const [q, setQ] = useState(value.q ?? '')
  const [docType, setDocType] = useState(value.docType ?? '')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    onChange({
      ...value,
      q: q.trim() || undefined,
      docType: docType.trim() || undefined,
    })
  }
  const reset = () => {
    setQ('')
    setDocType('')
    onChange({})
  }

  return (
    <form className={styles.filters} role="search" onSubmit={submit}>
      <div className={styles.filterRow}>
        <Input
          id="filter-q"
          type="search"
          label={t('admin.filters.search')}
          placeholder={t('admin.filters.searchPlaceholder')}
          value={q}
          onChange={(event) => setQ(event.target.value)}
        />
        <Input
          id="filter-doc-type"
          label={t('admin.filters.docType')}
          placeholder={t('admin.filters.docTypePlaceholder')}
          value={docType}
          onChange={(event) => setDocType(event.target.value)}
        />
      </div>
      <div className={styles.filterSelectRow}>
        <label className={styles.selectField}>
          <span>{t('admin.filters.institution')}</span>
          <Select
            value={value.institutionId ?? ''}
            onChange={(event) =>
              onChange({
                ...value,
                institutionId: event.target.value || undefined,
              })
            }
          >
            <option value="">{t('common.all')}</option>
            {institutions?.map((item) => (
              <option key={item.id} value={item.id}>
                {language === 'vi' ? item.name_vi : item.name_en}
              </option>
            ))}
          </Select>
        </label>
        <label className={styles.selectField}>
          <span>{t('admin.filters.corpusRole')}</span>
          <Select
            value={value.corpusRole ?? ''}
            onChange={(event) =>
              onChange({
                ...value,
                corpusRole: isCorpusRole(event.target.value)
                  ? event.target.value
                  : undefined,
              })
            }
          >
            <option value="">{t('common.all')}</option>
            {CORPUS_ROLES.map((role) => (
              <option key={role} value={role}>
                {t(`admin.corpusRole.${role}`)}
              </option>
            ))}
          </Select>
        </label>
        <label className={styles.selectField}>
          <span>{t('admin.filters.docStatus')}</span>
          <Select
            value={value.docStatus ?? ''}
            onChange={(event) =>
              onChange({
                ...value,
                docStatus: isDocumentStatus(event.target.value)
                  ? event.target.value
                  : undefined,
              })
            }
          >
            <option value="">{t('common.all')}</option>
            {DOCUMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {t(`admin.docStatus.${status}`)}
              </option>
            ))}
          </Select>
        </label>
        <div className={styles.filterActions}>
          <Button type="submit" variant="secondary">
            {t('admin.filters.search')}
          </Button>
          <Button type="button" variant="ghost" onClick={reset}>
            {t('admin.filters.reset')}
          </Button>
        </div>
      </div>
    </form>
  )
}