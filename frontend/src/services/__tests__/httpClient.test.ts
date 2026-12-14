import { afterEach, expect, it, vi } from 'vitest'
import { ApiError, httpClient, setCsrfToken } from '../httpClient'

afterEach(() => {
  vi.unstubAllGlobals()
  setCsrfToken(null)
})

it('uses cookies and an in-memory CSRF header, never a local mock bearer token', async () => {
  localStorage.setItem(
    'auth-storage',
    JSON.stringify({ state: { token: 'obsolete' } })
  )
  const fetchMock = vi
    .fn()
    .mockResolvedValue(new Response(null, { status: 204 }))
  vi.stubGlobal('fetch', fetchMock)
  setCsrfToken('csrf-secret')
  await httpClient.post('/auth/logout', {})
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/auth/logout',
    expect.objectContaining({
      credentials: 'same-origin',
      headers: expect.objectContaining({
        'X-CSRF-Token': 'csrf-secret',
        'X-Requested-With': 'XMLHttpRequest',
      }),
    })
  )
  expect(fetchMock.mock.calls[0][1].headers.Authorization).toBeUndefined()
})

it('notifies the app about expired sessions without retrying unsafe requests', async () => {
  const listener = vi.fn()
  window.addEventListener('auth-expired', listener)
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify({ message: 'Phiên hết hạn' }), {
      status: 401,
    })
  )
  vi.stubGlobal('fetch', fetchMock)
  await expect(httpClient.get('/auth/me')).rejects.toBeInstanceOf(ApiError)
  expect(listener).toHaveBeenCalledOnce()
  expect(fetchMock).toHaveBeenCalledOnce()
  window.removeEventListener('auth-expired', listener)
})

it('exposes Retry-After so chat can wait before retrying a busy request', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Hệ thống đang bận' }), {
        status: 503,
        headers: { 'Retry-After': '5' },
      })
    )
  )
  await expect(httpClient.post('/chat/messages', {})).rejects.toMatchObject({
    status: 503,
    retryAfterSeconds: 5,
  })
})

it('does not expire a new login because an old session request returned 401 late', async () => {
  const listener = vi.fn()
  window.addEventListener('auth-expired', listener)
  let finish: (response: Response) => void = () => {}
  vi.stubGlobal(
    'fetch',
    vi.fn().mockImplementation(
      () =>
        new Promise((resolve) => {
          finish = resolve
        })
    )
  )
  setCsrfToken('old-session')
  const pending = httpClient.get('/chat/conversations')
  setCsrfToken('new-session')
  finish(
    new Response(JSON.stringify({ message: 'Old session expired' }), {
      status: 401,
    })
  )
  await expect(pending).rejects.toBeInstanceOf(ApiError)
  expect(listener).not.toHaveBeenCalled()
  window.removeEventListener('auth-expired', listener)
})

it('getPaged returns the items together with the X-Total-Count header', async () => {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify([{ id: 'a' }, { id: 'b' }]), {
      status: 200,
      headers: { 'X-Total-Count': '45' },
    })
  )
  vi.stubGlobal('fetch', fetchMock)

  const page = await httpClient.getPaged<{ id: string }>(
    '/admin/documents?limit=2'
  )

  expect(page).toEqual({ items: [{ id: 'a' }, { id: 'b' }], total: 45 })
  expect(fetchMock).toHaveBeenCalledWith(
    '/api/admin/documents?limit=2',
    expect.objectContaining({ credentials: 'same-origin' })
  )
})

it.each([
  ['is missing', undefined],
  ['is not a number', 'many'],
  ['is negative', '-3'],
])(
  'getPaged falls back to the item count when X-Total-Count %s',
  async (_label, header) => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify([1, 2, 3]), {
          status: 200,
          headers: header === undefined ? {} : { 'X-Total-Count': header },
        })
      )
    )
    expect(await httpClient.getPaged('/admin/documents')).toEqual({
      items: [1, 2, 3],
      total: 3,
    })
  }
)

it('getPaged reports API errors like every other request', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: 'Không đủ quyền' }), {
        status: 403,
      })
    )
  )
  await expect(httpClient.getPaged('/admin/documents')).rejects.toMatchObject({
    status: 403,
    message: 'Không đủ quyền',
  })
})
