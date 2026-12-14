import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { Input, Select } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import { DOCUMENT_STATUSES, type DocumentView, type Institution } from '@/types'
import type { DocumentFormValues } from './documentFormLogic'
import styles from './DocumentForm.module.css'

interface DocumentFieldsProps {
  doc: DocumentView
  institutions: Institution[] | undefined
  register: UseFormRegister<DocumentFormValues>
  errors: FieldErrors<DocumentFormValues>
}

/** The nine fields PATCH /api/admin/documents/{id} accepts, and nothing else. */
export function DocumentFields({
  doc,
  institutions,
  register,
  errors,
}: DocumentFieldsProps) {
  const { t, language } = useTranslation()

  // The select is uncontrolled, so the current school must be an option from
  // the first render, even while the school list is still loading.
  const schools = (institutions ?? []).map((item) => ({
    id: item.id,
    label: language === 'vi' ? item.name_vi : item.name_en,
  }))
  if (doc.institutionId && !schools.some((s) => s.id === doc.institutionId)) {
    schools.push({
      id: doc.institutionId,
      label: doc.institutionId.toUpperCase(),
    })
  }

  return (
    <>
      <Input
        id="doc-title"
        label={t('admin.fields.title')}
        error={errors.title?.message}
        {...register('title')}
      />
      <Input
        id="doc-publisher"
        label={t('admin.fields.publisher')}
        error={errors.publisher?.message}
        {...register('publisher')}
      />
      <div className={styles.pair}>
        <Input
          id="doc-type"
          label={t('admin.fields.docType')}
          error={errors.docType?.message}
          {...register('docType')}
        />
        <div className={styles.field}>
          <label htmlFor="doc-status">{t('admin.fields.docStatus')}</label>
          <Select id="doc-status" {...register('docStatus')}>
            {DOCUMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {t(`admin.docStatus.${status}`)}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className={styles.field}>
        <label htmlFor="doc-institution">
          {t('admin.fields.institutionId')}
        </label>
        <Select id="doc-institution" {...register('institutionId')}>
          <option value="">{t('common.empty')}</option>
          {schools.map((school) => (
            <option key={school.id} value={school.id}>
              {school.label}
            </option>
          ))}
        </Select>
      </div>
      <Input
        id="doc-source-url"
        inputMode="url"
        label={t('admin.fields.sourceUrl')}
        error={errors.sourceUrl?.message}
        {...register('sourceUrl')}
      />
      <div className={styles.pair}>
        <Input
          id="doc-publication-date"
          label={t('admin.fields.publicationDate')}
          error={errors.publicationDate?.message}
          {...register('publicationDate')}
        />
        <Input
          id="doc-effective-date"
          label={t('admin.fields.effectiveDate')}
          error={errors.effectiveDate?.message}
          {...register('effectiveDate')}
        />
      </div>
      <div className={styles.field}>
        <label htmlFor="doc-notes">{t('admin.fields.notes')}</label>
        <textarea
          id="doc-notes"
          className={styles.textarea}
          rows={4}
          aria-invalid={errors.notes ? 'true' : 'false'}
          {...register('notes')}
        />
        {errors.notes && (
          <span className={styles.error} role="alert">
            {errors.notes.message}
          </span>
        )}
      </div>
    </>
  )
}
