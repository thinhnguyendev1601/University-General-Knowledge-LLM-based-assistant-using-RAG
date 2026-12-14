/**
 * Pure logic of the metadata form: validation that mirrors api/document_schemas.py
 * (PatchDocument) and a patch builder that sends only the fields that changed.
 */
import { z } from 'zod'
import type { TranslationKey, TranslationParams } from '@/i18n'
import {
  DOCUMENT_STATUSES,
  type DocumentView,
  type PatchDocumentPayload,
} from '@/types'
import { isSafeHttpUrl } from '@/utils/chatFormat'

type Translate = (key: TranslationKey, params?: TranslationParams) => string

/** Maximum lengths enforced by PatchDocument. */
export const LIMITS = {
  title: 1000,
  publisher: 500,
  docType: 64,
  sourceUrl: 4096,
  date: 64,
  notes: 10000,
} as const

export function createDocumentSchema(t: Translate) {
  const max = (limit: number) => t('admin.validation.max', { max: limit })
  const required = (limit: number) =>
    z
      .string()
      .trim()
      .min(1, t('admin.validation.required'))
      .max(limit, max(limit))
  const optional = (limit: number) => z.string().trim().max(limit, max(limit))

  return z.object({
    title: required(LIMITS.title),
    publisher: required(LIMITS.publisher),
    institutionId: z.string(),
    docType: required(LIMITS.docType),
    sourceUrl: optional(LIMITS.sourceUrl).refine(
      (value) => value === '' || isSafeHttpUrl(value),
      t('admin.validation.url')
    ),
    publicationDate: optional(LIMITS.date),
    effectiveDate: optional(LIMITS.date),
    docStatus: z.enum(DOCUMENT_STATUSES),
    notes: z.string().max(LIMITS.notes, max(LIMITS.notes)),
  })
}

export type DocumentFormValues = z.infer<
  ReturnType<typeof createDocumentSchema>
>

/** Inputs cannot hold null, so an empty box stands for "not set". */
export function toFormValues(doc: DocumentView): DocumentFormValues {
  return {
    title: doc.title,
    publisher: doc.publisher,
    institutionId: doc.institutionId ?? '',
    docType: doc.docType,
    sourceUrl: doc.sourceUrl ?? '',
    publicationDate: doc.publicationDate ?? '',
    effectiveDate: doc.effectiveDate ?? '',
    docStatus: doc.docStatus,
    notes: doc.notes,
  }
}

/**
 * Only changed fields. The API rejects an empty body and, for title, publisher,
 * docType, docStatus and notes, an explicit null; the other four are cleared
 * with null because "" is not a valid value for them.
 */
export function buildPatch(
  doc: DocumentView,
  values: DocumentFormValues
): PatchDocumentPayload {
  const patch: PatchDocumentPayload = {}
  const text = (value: string) => value.trim()
  const nullable = (value: string) => value.trim() || null

  if (text(values.title) !== doc.title) patch.title = text(values.title)
  if (text(values.publisher) !== doc.publisher) {
    patch.publisher = text(values.publisher)
  }
  if (text(values.docType) !== doc.docType) patch.docType = text(values.docType)
  if (values.docStatus !== doc.docStatus) patch.docStatus = values.docStatus
  if (text(values.notes) !== doc.notes.trim()) patch.notes = text(values.notes)

  if (nullable(values.institutionId) !== (doc.institutionId || null)) {
    patch.institutionId = nullable(values.institutionId)
  }
  if (nullable(values.sourceUrl) !== (doc.sourceUrl || null)) {
    patch.sourceUrl = nullable(values.sourceUrl)
  }
  if (nullable(values.publicationDate) !== (doc.publicationDate || null)) {
    patch.publicationDate = nullable(values.publicationDate)
  }
  if (nullable(values.effectiveDate) !== (doc.effectiveDate || null)) {
    patch.effectiveDate = nullable(values.effectiveDate)
  }
  return patch
}
