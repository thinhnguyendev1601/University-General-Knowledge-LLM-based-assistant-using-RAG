/** Admin document metadata API (api/documents.py). Admin session required. */
import type {
  DocumentListParams,
  DocumentVersionView,
  DocumentView,
  PageParams,
  Paged,
  PatchDocumentPayload,
} from '@/types'
import { httpClient } from './httpClient'

type QueryValue = string | number | undefined

/** Builds "?a=1&b=2", leaving out undefined and empty values. */
function toQuery(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') search.set(key, String(value))
  }
  const text = search.toString()
  return text ? `?${text}` : ''
}

export function listDocuments(
  params: DocumentListParams = {}
): Promise<Paged<DocumentView>> {
  // The API answers 422 to a blank q, so trim it and omit it when empty.
  const q = params.q?.trim()
  return httpClient.getPaged<DocumentView>(
    `/admin/documents${toQuery({ ...params, q })}`
  )
}

export function getDocument(documentId: string): Promise<DocumentView> {
  return httpClient.get(`/admin/documents/${encodeURIComponent(documentId)}`)
}

/** Send only the changed fields: the API rejects an empty body and unknown keys. */
export function patchDocument(
  documentId: string,
  body: PatchDocumentPayload
): Promise<DocumentView> {
  return httpClient.patch(
    `/admin/documents/${encodeURIComponent(documentId)}`,
    body
  )
}

export function listDocumentVersions(
  documentId: string,
  params: PageParams = {}
): Promise<Paged<DocumentVersionView>> {
  return httpClient.getPaged<DocumentVersionView>(
    `/admin/documents/${encodeURIComponent(documentId)}/versions${toQuery({ ...params })}`
  )
}
