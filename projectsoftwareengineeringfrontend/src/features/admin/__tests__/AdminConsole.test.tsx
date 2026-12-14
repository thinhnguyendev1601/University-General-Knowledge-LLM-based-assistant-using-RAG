import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AdminConsole } from '../AdminConsole'
import { useUIStore } from '@/hooks/useUIStore'
import * as services from '@/services'
import type { DocumentVersionView, DocumentView, Institution } from '@/types'

vi.mock('@/services', async () => {
  const actual = await vi.importActual<typeof services>('@/services')
  return {
    ...actual,
    listDocuments: vi.fn(),
    getDocument: vi.fn(),
    patchDocument: vi.fn(),
    listDocumentVersions: vi.fn(),
    getInstitutions: vi.fn(),
  }
})

const listDocuments = vi.mocked(services.listDocuments)
const getDocument = vi.mocked(services.getDocument)
const patchDocument = vi.mocked(services.patchDocument)
const listDocumentVersions = vi.mocked(services.listDocumentVersions)

const institutions: Institution[] = [
  {
    id: 'iu',
    name_en: 'International University - VNU-HCM',
    name_vi: 'Trường Đại học Quốc tế - ĐHQG-HCM',
    covered: true,
  },
  {
    id: 'vnu-hcm',
    name_en: 'Vietnam National University, Ho Chi Minh City',
    name_vi: 'Đại học Quốc gia TP.HCM',
    covered: true,
  },
]

function makeDoc(overrides: Partial<DocumentView> = {}): DocumentView {
  return {
    id: 'doc-a',
    docId: 'iu-reg-2023',
    title: 'Quy chế đào tạo IU',
    publisher: 'Trường Đại học Quốc tế',
    institutionId: 'iu',
    docType: 'regulation',
    lang: 'vi',
    corpusRole: 'indexed',
    docStatus: 'current',
    sourceUrl: 'https://iu.edu.vn/quy-che.pdf',
    publicationDate: '2023-05-01',
    effectiveDate: '2023-09-01',
    versionGroup: 'iu-reg',
    notes: 'Bản chính thức',
    ragManaged: false,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-02T00:00:00Z',
    ...overrides,
  }
}

const docA = makeDoc()
const docB = makeDoc({
  id: 'doc-b',
  docId: 'vnu-hcm-2022',
  title: 'Quy định học bổng ĐHQG',
  publisher: 'ĐHQG-HCM',
  institutionId: 'vnu-hcm',
  corpusRole: 'holdout',
  docStatus: 'superseded',
  sourceUrl: null,
  notes: '',
})

function version(
  overrides: Partial<DocumentVersionView> = {}
): DocumentVersionView {
  return {
    id: 'v1',
    documentId: 'doc-a',
    version: '2023-09',
    origin: 'manifest',
    processingStatus: 'ready',
    fileFormat: 'pdf',
    sha256Raw: 'abcdef1234567890abcdef',
    sha256Text: null,
    nPages: 12,
    createdAt: '2026-01-02T03:04:05Z',
    ...overrides,
  }
}

function renderConsole() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <AdminConsole />
    </QueryClientProvider>
  )
}

/** Clicks a row and returns queries scoped to the detail panel that opens. */
async function openDocument(title: string) {
  await userEvent.click(await screen.findByRole('button', { name: title }))
  return within(await screen.findByRole('complementary', { name: title }))
}

describe('AdminConsole', () => {
  beforeEach(() => {
    listDocuments.mockResolvedValue({ items: [docA, docB], total: 2 })
    getDocument.mockImplementation(async (id) => (id === 'doc-b' ? docB : docA))
    listDocumentVersions.mockResolvedValue({ items: [], total: 0 })
    vi.mocked(services.getInstitutions).mockResolvedValue(institutions)
    useUIStore.setState({ language: 'vi' })
  })

  describe('document list', () => {
    it('shows each document with its role and status, and the scope note', async () => {
      renderConsole()
      const table = await screen.findByRole('table')
      const rows = within(table).getAllByRole('row')

      expect(rows).toHaveLength(3) // header + 2 documents
      expect(
        within(rows[1]).getByText('Quy chế đào tạo IU')
      ).toBeInTheDocument()
      expect(within(rows[1]).getByText('iu-reg-2023')).toBeInTheDocument()
      expect(within(rows[1]).getByText('Đã lập chỉ mục')).toBeInTheDocument()
      expect(within(rows[1]).getByText('Đang hiệu lực')).toBeInTheDocument()
      expect(
        within(rows[2]).getByText('Dành riêng để đánh giá')
      ).toBeInTheDocument()
      expect(within(rows[2]).getByText('Đã bị thay thế')).toBeInTheDocument()
      expect(screen.getByRole('note')).toHaveTextContent(
        /chỉ cập nhật metadata/
      )
    })

    it('asks for the first page of 20', async () => {
      renderConsole()
      await screen.findByRole('table')
      expect(listDocuments).toHaveBeenCalledWith({ limit: 20, offset: 0 })
    })

    it('pages through the list using the total from X-Total-Count', async () => {
      listDocuments.mockImplementation(async (params) => ({
        items: [
          makeDoc({
            id: `p${params?.offset}`,
            docId: `d${params?.offset}`,
            title: `Trang ${params?.offset}`,
          }),
        ],
        total: 45,
      }))
      renderConsole()
      expect(
        await screen.findByText('Hiển thị 1–20 trên 45')
      ).toBeInTheDocument()
      const nav = screen.getByRole('navigation', { name: 'Phân trang' })
      expect(
        within(nav).getByRole('button', { name: 'Trang trước' })
      ).toBeDisabled()

      await userEvent.click(
        within(nav).getByRole('button', { name: 'Trang sau' })
      )
      expect(
        await screen.findByText('Hiển thị 21–40 trên 45')
      ).toBeInTheDocument()
      expect(listDocuments).toHaveBeenLastCalledWith({ limit: 20, offset: 20 })
      expect(
        screen.getByRole('button', { name: 'Trang 20' })
      ).toBeInTheDocument()

      await userEvent.click(
        within(nav).getByRole('button', { name: 'Trang sau' })
      )
      expect(
        await screen.findByText('Hiển thị 41–45 trên 45')
      ).toBeInTheDocument()
      expect(
        within(nav).getByRole('button', { name: 'Trang sau' })
      ).toBeDisabled()
    })

    it('explains an empty result', async () => {
      listDocuments.mockResolvedValue({ items: [], total: 0 })
      renderConsole()
      expect(
        await screen.findByText('Không có tài liệu phù hợp với bộ lọc.')
      ).toBeInTheDocument()
      expect(
        screen.queryByRole('navigation', { name: 'Phân trang' })
      ).not.toBeInTheDocument()
    })

    it('offers a retry when the list cannot be loaded', async () => {
      listDocuments.mockRejectedValueOnce(new Error('offline'))
      renderConsole()
      expect(
        await screen.findByText('Không tải được danh sách tài liệu.')
      ).toBeInTheDocument()

      await userEvent.click(screen.getByRole('button', { name: 'Thử lại' }))
      expect(await screen.findByRole('table')).toBeInTheDocument()
    })

    it('uses English labels when the UI is in English', async () => {
      useUIStore.setState({ language: 'en' })
      renderConsole()
      expect(
        await screen.findByRole('heading', {
          name: 'Manage documents',
          level: 1,
        })
      ).toBeInTheDocument()
      const table = await screen.findByRole('table')
      expect(within(table).getByText('Indexed')).toBeInTheDocument()
      expect(within(table).getByText('Current')).toBeInTheDocument()
      expect(screen.getByLabelText('Search')).toBeInTheDocument()
    })
  })

  describe('search and filters', () => {
    it('searches by keyword with Enter, trimming it, and restarts at page 1', async () => {
      renderConsole()
      const search = within(await screen.findByRole('search'))
      await userEvent.type(
        search.getByLabelText('Tìm kiếm'),
        '  quy chế  {Enter}'
      )

      await waitFor(() =>
        expect(listDocuments).toHaveBeenLastCalledWith({
          q: 'quy chế',
          limit: 20,
          offset: 0,
        })
      )
    })

    it('does not send a blank keyword', async () => {
      renderConsole()
      const search = within(await screen.findByRole('search'))
      await userEvent.type(search.getByLabelText('Tìm kiếm'), '   {Enter}')

      for (const [params] of listDocuments.mock.calls) {
        expect(params?.q).toBeUndefined()
      }
    })

    it('applies the selects at once and the exact document type on submit', async () => {
      renderConsole()
      const search = within(await screen.findByRole('search'))
      await screen.findByRole('option', {
        name: 'Trường Đại học Quốc tế - ĐHQG-HCM',
      })

      await userEvent.selectOptions(
        search.getByLabelText('Vai trò trong kho'),
        'holdout'
      )
      await waitFor(() =>
        expect(listDocuments).toHaveBeenLastCalledWith({
          corpusRole: 'holdout',
          limit: 20,
          offset: 0,
        })
      )
      await userEvent.selectOptions(
        search.getByLabelText('Tình trạng'),
        'superseded'
      )
      await userEvent.selectOptions(search.getByLabelText('Trường'), 'iu')
      await userEvent.type(
        search.getByLabelText('Loại văn bản (khớp chính xác)'),
        'regulation{Enter}'
      )

      await waitFor(() =>
        expect(listDocuments).toHaveBeenLastCalledWith({
          corpusRole: 'holdout',
          docStatus: 'superseded',
          institutionId: 'iu',
          docType: 'regulation',
          limit: 20,
          offset: 0,
        })
      )
    })

    it('clears every filter', async () => {
      renderConsole()
      const search = within(await screen.findByRole('search'))
      await userEvent.type(search.getByLabelText('Tìm kiếm'), 'học bổng{Enter}')
      await userEvent.selectOptions(
        search.getByLabelText('Vai trò trong kho'),
        'excluded'
      )

      await userEvent.click(search.getByRole('button', { name: 'Xoá bộ lọc' }))

      await waitFor(() =>
        expect(listDocuments).toHaveBeenLastCalledWith({ limit: 20, offset: 0 })
      )
      expect(search.getByLabelText('Tìm kiếm')).toHaveValue('')
      expect(search.getByLabelText('Vai trò trong kho')).toHaveValue('')
    })

    it('goes back to the first page when a filter changes', async () => {
      listDocuments.mockResolvedValue({ items: [docA], total: 45 })
      renderConsole()
      await userEvent.click(
        await screen.findByRole('button', { name: 'Trang sau' })
      )
      await waitFor(() =>
        expect(listDocuments).toHaveBeenLastCalledWith({
          limit: 20,
          offset: 20,
        })
      )

      await userEvent.selectOptions(
        within(screen.getByRole('search')).getByLabelText('Vai trò trong kho'),
        'indexed'
      )
      await waitFor(() =>
        expect(listDocuments).toHaveBeenLastCalledWith({
          corpusRole: 'indexed',
          limit: 20,
          offset: 0,
        })
      )
    })
  })

  describe('document details', () => {
    it('shows read-only system fields and exactly the nine editable PATCH fields', async () => {
      renderConsole()
      const detail = await openDocument('Quy chế đào tạo IU')

      expect(getDocument).toHaveBeenCalledWith('doc-a')
      expect(await detail.findByText('iu-reg-2023')).toBeInTheDocument()
      expect(detail.getByText('iu-reg')).toBeInTheDocument()
      // System fields are plain text, not inputs.
      for (const label of [
        'ID',
        'Mã tài liệu',
        'Ngôn ngữ',
        'Vai trò trong kho',
        'Nhóm phiên bản',
      ]) {
        expect(detail.queryByLabelText(label)).not.toBeInTheDocument()
      }

      expect(await detail.findByLabelText('Tiêu đề')).toHaveValue(
        'Quy chế đào tạo IU'
      )
      expect(detail.getByLabelText('Đơn vị ban hành')).toHaveValue(
        'Trường Đại học Quốc tế'
      )
      expect(detail.getByLabelText('Loại văn bản')).toHaveValue('regulation')
      expect(detail.getByLabelText('Tình trạng')).toHaveValue('current')
      expect(detail.getByLabelText('Trường')).toHaveValue('iu')
      expect(detail.getByLabelText('Đường dẫn nguồn')).toHaveValue(
        'https://iu.edu.vn/quy-che.pdf'
      )
      expect(detail.getByLabelText('Ngày ban hành')).toHaveValue('2023-05-01')
      expect(detail.getByLabelText('Ngày hiệu lực')).toHaveValue('2023-09-01')
      expect(detail.getByLabelText('Ghi chú')).toHaveValue('Bản chính thức')
      expect(detail.getAllByRole('textbox')).toHaveLength(7)
      expect(detail.getAllByRole('combobox')).toHaveLength(2)
    })

    it('switches to another document with its own values', async () => {
      renderConsole()
      const first = await openDocument('Quy chế đào tạo IU')
      await userEvent.type(await first.findByLabelText('Tiêu đề'), ' (nháp)')

      const second = await openDocument('Quy định học bổng ĐHQG')
      expect(await second.findByLabelText('Tiêu đề')).toHaveValue(
        'Quy định học bổng ĐHQG'
      )
      expect(second.getByLabelText('Ghi chú')).toHaveValue('')
      expect(second.getByLabelText('Tình trạng')).toHaveValue('superseded')
    })

    it('closes the panel', async () => {
      renderConsole()
      const detail = await openDocument('Quy chế đào tạo IU')
      await userEvent.click(detail.getByRole('button', { name: 'Đóng' }))
      expect(screen.queryByRole('complementary')).not.toBeInTheDocument()
    })

    it('reports a document that cannot be loaded', async () => {
      getDocument.mockRejectedValue(new Error('offline'))
      renderConsole()
      await userEvent.click(
        await screen.findByRole('button', { name: 'Quy chế đào tạo IU' })
      )
      expect(
        await screen.findByText('Không tải được tài liệu này.')
      ).toBeInTheDocument()
    })
  })

  describe('saving metadata', () => {
    it('stays disabled until something changes, then returns to disabled', async () => {
      renderConsole()
      const detail = await openDocument('Quy chế đào tạo IU')
      const save = detail.getByRole('button', { name: 'Lưu thay đổi' })
      await detail.findByLabelText('Tiêu đề')
      expect(save).toBeDisabled()
      expect(detail.getByText('Chưa có thay đổi nào.')).toBeInTheDocument()

      await userEvent.type(detail.getByLabelText('Ghi chú'), '!')
      expect(save).toBeEnabled()
      await userEvent.type(detail.getByLabelText('Ghi chú'), '{Backspace}')
      expect(save).toBeDisabled()
    })

    it('sends only the changed fields and refreshes the list', async () => {
      renderConsole()
      const detail = await openDocument('Quy chế đào tạo IU')
      await userEvent.type(await detail.findByLabelText('Tiêu đề'), ' (sửa)')
      await userEvent.selectOptions(
        detail.getByLabelText('Tình trạng'),
        'superseded'
      )

      const updated = makeDoc({
        title: 'Quy chế đào tạo IU (sửa)',
        docStatus: 'superseded',
        updatedAt: '2026-02-01T00:00:00Z',
      })
      patchDocument.mockResolvedValue(updated)
      listDocuments.mockResolvedValue({ items: [updated, docB], total: 2 })
      await userEvent.click(
        detail.getByRole('button', { name: 'Lưu thay đổi' })
      )

      await waitFor(() =>
        expect(patchDocument).toHaveBeenCalledWith('doc-a', {
          title: 'Quy chế đào tạo IU (sửa)',
          docStatus: 'superseded',
        })
      )
      expect(await detail.findByText('Đã lưu thay đổi.')).toBeInTheDocument()
      expect(
        detail.getByRole('button', { name: 'Lưu thay đổi' })
      ).toBeDisabled()
      expect(
        await screen.findByRole('button', { name: 'Quy chế đào tạo IU (sửa)' })
      ).toBeInTheDocument()
    })

    it('clears optional fields with null', async () => {
      renderConsole()
      const detail = await openDocument('Quy chế đào tạo IU')
      await userEvent.selectOptions(await detail.findByLabelText('Trường'), '')
      await userEvent.clear(detail.getByLabelText('Đường dẫn nguồn'))
      patchDocument.mockResolvedValue(
        makeDoc({ institutionId: null, sourceUrl: null })
      )

      await userEvent.click(
        detail.getByRole('button', { name: 'Lưu thay đổi' })
      )

      await waitFor(() =>
        expect(patchDocument).toHaveBeenCalledWith('doc-a', {
          institutionId: null,
          sourceUrl: null,
        })
      )
    })

    it('blocks invalid values before calling the API', async () => {
      renderConsole()
      const detail = await openDocument('Quy chế đào tạo IU')
      await userEvent.clear(await detail.findByLabelText('Tiêu đề'))
      await userEvent.clear(detail.getByLabelText('Đường dẫn nguồn'))
      await userEvent.type(
        detail.getByLabelText('Đường dẫn nguồn'),
        'javascript:alert(1)'
      )

      await userEvent.click(
        detail.getByRole('button', { name: 'Lưu thay đổi' })
      )

      expect(await detail.findByText('Không được để trống')).toBeInTheDocument()
      expect(
        detail.getByText(/Đường dẫn phải bắt đầu bằng http/)
      ).toBeInTheDocument()
      expect(patchDocument).not.toHaveBeenCalled()
    })

    it('shows the server message and keeps the edits when saving fails', async () => {
      renderConsole()
      const detail = await openDocument('Quy chế đào tạo IU')
      await userEvent.type(await detail.findByLabelText('Ghi chú'), ' thêm')
      patchDocument.mockRejectedValue(
        new services.ApiError(422, 'Mã trường không hợp lệ')
      )

      await userEvent.click(
        detail.getByRole('button', { name: 'Lưu thay đổi' })
      )

      expect(await detail.findByRole('alert')).toHaveTextContent(
        'Mã trường không hợp lệ'
      )
      expect(detail.getByLabelText('Ghi chú')).toHaveValue(
        'Bản chính thức thêm'
      )
      expect(detail.getByRole('button', { name: 'Lưu thay đổi' })).toBeEnabled()
    })

    it('falls back to a generic message for a network failure', async () => {
      renderConsole()
      const detail = await openDocument('Quy chế đào tạo IU')
      await userEvent.type(await detail.findByLabelText('Ghi chú'), '!')
      patchDocument.mockRejectedValue(new Error('offline'))

      await userEvent.click(
        detail.getByRole('button', { name: 'Lưu thay đổi' })
      )

      expect(await detail.findByRole('alert')).toHaveTextContent(
        'Chưa lưu được. Vui lòng thử lại.'
      )
    })
  })

  describe('version history', () => {
    it('lists versions with localized origin and processing, and short hashes', async () => {
      listDocumentVersions.mockResolvedValue({ items: [version()], total: 1 })
      renderConsole()
      const detail = await openDocument('Quy chế đào tạo IU')
      const versions = within(
        await detail.findByRole('region', { name: 'Lịch sử phiên bản' })
      )

      expect(await versions.findByText('2023-09')).toBeInTheDocument()
      expect(versions.getByText('Nhập từ manifest')).toBeInTheDocument()
      expect(versions.getByText('Sẵn sàng')).toBeInTheDocument()
      expect(versions.getByText('pdf')).toBeInTheDocument()
      expect(versions.getByText('12')).toBeInTheDocument()
      const hash = versions.getByText('abcdef123456…')
      expect(hash).toHaveAttribute('title', 'abcdef1234567890abcdef')
      expect(listDocumentVersions).toHaveBeenCalledWith('doc-a', {
        limit: 10,
        offset: 0,
      })
    })

    it('says so when a document has no versions', async () => {
      renderConsole()
      const detail = await openDocument('Quy chế đào tạo IU')
      expect(
        await detail.findByText('Chưa có phiên bản nào.')
      ).toBeInTheDocument()
    })

    it('pages through versions using their own total', async () => {
      listDocumentVersions.mockImplementation(async (_id, params) => ({
        items: [
          version({ id: `v${params?.offset}`, version: `v-${params?.offset}` }),
        ],
        total: 25,
      }))
      renderConsole()
      const detail = await openDocument('Quy chế đào tạo IU')
      expect(
        await detail.findByText('Hiển thị 1–10 trên 25')
      ).toBeInTheDocument()

      const nav = detail.getByRole('navigation', { name: 'Lịch sử phiên bản' })
      await userEvent.click(
        within(nav).getByRole('button', { name: 'Trang sau' })
      )

      expect(
        await detail.findByText('Hiển thị 11–20 trên 25')
      ).toBeInTheDocument()
      expect(listDocumentVersions).toHaveBeenLastCalledWith('doc-a', {
        limit: 10,
        offset: 10,
      })
    })

    it('offers a retry when versions cannot be loaded', async () => {
      listDocumentVersions.mockRejectedValueOnce(new Error('offline'))
      renderConsole()
      const detail = await openDocument('Quy chế đào tạo IU')
      expect(
        await detail.findByText('Không tải được lịch sử phiên bản.')
      ).toBeInTheDocument()

      listDocumentVersions.mockResolvedValue({ items: [version()], total: 1 })
      const alert = within(
        detail.getByText('Không tải được lịch sử phiên bản.')
          .parentElement as HTMLElement
      )
      await userEvent.click(alert.getByRole('button', { name: 'Thử lại' }))
      expect(await detail.findByText('2023-09')).toBeInTheDocument()
    })
  })
})
