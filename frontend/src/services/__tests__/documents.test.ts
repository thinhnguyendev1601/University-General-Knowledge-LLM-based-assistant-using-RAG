import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getDocument,
  listDocuments,
  listDocumentVersions,
  patchDocument,
} from '../documents'
import { httpClient } from '../httpClient'

vi.mock('../httpClient', () => ({
  httpClient: {
    get: vi.fn(),
    getPaged: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}))

const ID = '3f2b7c1e-8a44-4d0e-9b6a-0c1d2e3f4a5b'

beforeEach(() => vi.resetAllMocks())

describe('listDocuments', () => {
  it('calls the admin list endpoint and returns the paged result', async () => {
    const page = { items: [], total: 45 }
    vi.mocked(httpClient.getPaged).mockResolvedValue(page)

    expect(await listDocuments({ limit: 20, offset: 40 })).toBe(page)
    expect(httpClient.getPaged).toHaveBeenCalledWith(
      '/admin/documents?limit=20&offset=40'
    )
  })

  it('sends every filter under the names the API expects', async () => {
    vi.mocked(httpClient.getPaged).mockResolvedValue({ items: [], total: 0 })
    await listDocuments({
      q: 'quy chế',
      institutionId: 'iu',
      corpusRole: 'indexed',
      docStatus: 'current',
      docType: 'regulation',
      limit: 20,
      offset: 0,
    })

    const url = vi.mocked(httpClient.getPaged).mock.calls[0][0]
    const query = new URLSearchParams(url.split('?')[1])
    expect(Object.fromEntries(query)).toEqual({
      q: 'quy chế',
      institutionId: 'iu',
      corpusRole: 'indexed',
      docStatus: 'current',
      docType: 'regulation',
      limit: '20',
      offset: '0',
    })
  })

  it('trims q and omits it when blank, because the API rejects blank keywords', async () => {
    vi.mocked(httpClient.getPaged).mockResolvedValue({ items: [], total: 0 })
    const sent = (call: number) => {
      const url = vi.mocked(httpClient.getPaged).mock.calls[call][0]
      return new URLSearchParams(url.split('?')[1] ?? '')
    }

    await listDocuments({ q: '  học bổng  ' })
    expect(sent(0).get('q')).toBe('học bổng') // decoded: spaces may travel as + or %20

    await listDocuments({ q: '   ' })
    expect(vi.mocked(httpClient.getPaged).mock.calls[1][0]).toBe(
      '/admin/documents'
    )
  })

  it('omits empty filters', async () => {
    vi.mocked(httpClient.getPaged).mockResolvedValue({ items: [], total: 0 })
    await listDocuments({ institutionId: '', docType: '', limit: 20 })
    expect(vi.mocked(httpClient.getPaged).mock.calls[0][0]).toBe(
      '/admin/documents?limit=20'
    )
  })
})

describe('document detail and versions', () => {
  it('reads one document by its row id', async () => {
    vi.mocked(httpClient.get).mockResolvedValue({ id: ID })
    await getDocument(ID)
    expect(httpClient.get).toHaveBeenCalledWith(`/admin/documents/${ID}`)
  })

  it('escapes the id in the path', async () => {
    vi.mocked(httpClient.get).mockResolvedValue({})
    await getDocument('a/b?c')
    expect(httpClient.get).toHaveBeenCalledWith('/admin/documents/a%2Fb%3Fc')
  })

  it('lists versions with their own total and paging', async () => {
    const page = { items: [], total: 3 }
    vi.mocked(httpClient.getPaged).mockResolvedValue(page)

    expect(await listDocumentVersions(ID, { limit: 10, offset: 10 })).toBe(page)
    expect(httpClient.getPaged).toHaveBeenCalledWith(
      `/admin/documents/${ID}/versions?limit=10&offset=10`
    )
  })
})

describe('patchDocument', () => {
  it('PATCHes exactly the body it is given', async () => {
    vi.mocked(httpClient.patch).mockResolvedValue({ id: ID })
    await patchDocument(ID, { title: 'Mới', institutionId: null })
    expect(httpClient.patch).toHaveBeenCalledWith(`/admin/documents/${ID}`, {
      title: 'Mới',
      institutionId: null,
    })
  })
})
