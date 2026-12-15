/** Mirrors api/document_schemas.py. Field names are the API's camelCase ones. */

export const CORPUS_ROLES = ['indexed', 'holdout', 'excluded'] as const
export const DOCUMENT_STATUSES = ['current', 'superseded', 'unknown'] as const

export type CorpusRole = (typeof CORPUS_ROLES)[number]
export type DocumentStatus = (typeof DOCUMENT_STATUSES)[number]
export type VersionOrigin = 'manifest' | 'upload'
export type ProcessingStatus = 'uploaded' | 'processing' | 'ready' | 'failed'

export function isCorpusRole(value: string): value is CorpusRole {
  return (CORPUS_ROLES as readonly string[]).includes(value)
}

export function isDocumentStatus(value: string): value is DocumentStatus {
  return (DOCUMENT_STATUSES as readonly string[]).includes(value)
}

export interface DocumentView {
  /** Row UUID: the one the /admin/documents/{id} routes take. */
  id: string
  /** Legacy manifest id: the one chat citations carry. Not a route key. */
  docId: string
  title: string
  publisher: string
  institutionId: string | null
  docType: string
  lang: string
  corpusRole: CorpusRole
  docStatus: DocumentStatus
  sourceUrl: string | null
  publicationDate: string | null
  effectiveDate: string | null
  versionGroup: string | null
  notes: string
  /** Always false today: api/documents.py never sets it. Do not display it. */
  ragManaged: boolean
  createdAt: string
  updatedAt: string
}

export interface DocumentVersionView {
  id: string
  documentId: string
  version: string
  origin: VersionOrigin
  processingStatus: ProcessingStatus | null
  fileFormat: string | null
  sha256Raw: string | null
  sha256Text: string | null
  nPages: number | null
  createdAt: string
}

/**
 * Body of PATCH /api/admin/documents/{id}. Exactly the PATCH_FIELDS of
 * api/documents.py. The API forbids unknown keys and needs at least one field.
 * title, publisher, docType, docStatus and notes can never be null.
 */
export interface PatchDocumentPayload {
  title?: string
  publisher?: string
  institutionId?: string | null
  docType?: string
  sourceUrl?: string | null
  publicationDate?: string | null
  effectiveDate?: string | null
  docStatus?: DocumentStatus
  notes?: string
}

export const PATCH_FIELDS = [
  'title',
  'publisher',
  'institutionId',
  'docType',
  'sourceUrl',
  'publicationDate',
  'effectiveDate',
  'docStatus',
  'notes',
] as const satisfies readonly (keyof PatchDocumentPayload)[]

export interface PageParams {
  /** The API allows 1 to 100. */
  limit?: number
  offset?: number
}

export interface DocumentListParams extends PageParams {
  q?: string
  institutionId?: string
  corpusRole?: CorpusRole
  docStatus?: DocumentStatus
  docType?: string
}

/** A page of items plus the unpaged total from the X-Total-Count header. */
export interface Paged<T> {
  items: T[]
  total: number
}
