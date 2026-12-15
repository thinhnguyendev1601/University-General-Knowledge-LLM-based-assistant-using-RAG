/**
 * DocumentForm — edits the PATCH_FIELDS of one document. Saving sends only the
 * fields that changed, and stays disabled until something has.
 */
import { useId, useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import { ApiError } from '@/services'
import type { DocumentView, Institution } from '@/types'
import { DocumentFields } from './DocumentFields'
import {
  buildPatch,
  createDocumentSchema,
  toFormValues,
  type DocumentFormValues,
} from './documentFormLogic'
import { usePatchDocument } from './useAdminDocuments'
import styles from './DocumentForm.module.css'

interface DocumentFormProps {
  doc: DocumentView
  institutions: Institution[] | undefined
}

export function DocumentForm({ doc, institutions }: DocumentFormProps) {
  const { t } = useTranslation()
  const headingId = useId()
  const schema = useMemo(() => createDocumentSchema(t), [t])
  const mutation = usePatchDocument(doc.id)
  const [saved, setSaved] = useState(false)
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DocumentFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(doc),
  })

  const watched = useWatch({ control })
  const hasChanges =
    Object.keys(buildPatch(doc, { ...toFormValues(doc), ...watched })).length >
    0

  const submit = handleSubmit(async (values) => {
    const patch = buildPatch(doc, values)
    if (Object.keys(patch).length === 0) return
    setSaved(false)
    try {
      const updated = await mutation.mutateAsync(patch)
      reset(toFormValues(updated))
      setSaved(true)
    } catch {
      // Shown below through mutation.error; the edits stay in the form.
    }
  })

  const failure =
    mutation.error instanceof ApiError
      ? mutation.error.message
      : mutation.error
        ? t('admin.detail.saveFailed')
        : null

  return (
    <form
      className={styles.form}
      onSubmit={submit}
      noValidate
      aria-labelledby={headingId}
    >
      <h3 id={headingId} className={styles.sectionTitle}>
        {t('admin.detail.editableFields')}
      </h3>
      <DocumentFields
        doc={doc}
        institutions={institutions}
        register={register}
        errors={errors}
      />
      {failure && (
        <p className={styles.failure} role="alert">
          {failure}
        </p>
      )}
      <div className={styles.actions}>
        <Button type="submit" disabled={!hasChanges || mutation.isPending}>
          {mutation.isPending
            ? t('admin.detail.saving')
            : t('admin.detail.save')}
        </Button>
        {saved && !hasChanges && (
          <p className={styles.saved} role="status">
            {t('admin.detail.saved')}
          </p>
        )}
        {!saved && !hasChanges && (
          <p className={styles.hint}>{t('admin.detail.unchanged')}</p>
        )}
      </div>
    </form>
  )
}
