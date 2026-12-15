import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  getDocument,
  listDocuments,
  listDocumentVersions,
  patchDocument,
} from '@/services'
import type { DocumentListParams, PatchDocumentPayload } from '@/types'

/** The list keeps showing the previous page while the next one loads. */
export function useDocumentList(params: DocumentListParams) {
  return useQuery({
    queryKey: ['admin', 'documents', params],
    queryFn: () => listDocuments(params),
    placeholderData: keepPreviousData,
  })
}

export function useDocumentDetail(documentId: string) {
  return useQuery({
    queryKey: ['admin', 'document', documentId],
    queryFn: () => getDocument(documentId),
  })
}

export function useDocumentVersions(
  documentId: string,
  limit: number,
  offset: number
) {
  return useQuery({
    queryKey: ['admin', 'versions', documentId, limit, offset],
    queryFn: () => listDocumentVersions(documentId, { limit, offset }),
    placeholderData: keepPreviousData,
  })
}

/** Saving refreshes the open document and every cached list page. */
export function usePatchDocument(documentId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (patch: PatchDocumentPayload) =>
      patchDocument(documentId, patch),
    onSuccess: (updated) => {
      client.setQueryData(['admin', 'document', documentId], updated)
      void client.invalidateQueries({ queryKey: ['admin', 'documents'] })
    },
  })
}
