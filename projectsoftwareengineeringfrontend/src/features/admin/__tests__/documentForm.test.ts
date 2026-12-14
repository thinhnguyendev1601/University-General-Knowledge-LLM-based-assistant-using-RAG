import { describe, expect, it } from 'vitest'
import { translate, type TranslationKey, type TranslationParams } from '@/i18n'
import { PATCH_FIELDS, type DocumentView } from '@/types'
import {
  buildPatch,
  createDocumentSchema,
  toFormValues,
  type DocumentFormValues,
} from '../documentFormLogic'

const doc: DocumentView = {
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
}

const t = (key: TranslationKey, params?: TranslationParams) =>
  translate('vi', key, params)
const schema = createDocumentSchema(t)

function values(overrides: Partial<DocumentFormValues> = {}) {
  return { ...toFormValues(doc), ...overrides }
}

describe('toFormValues', () => {
  it('copies the editable fields and turns null into an empty box', () => {
    expect(toFormValues(doc)).toEqual({
      title: 'Quy chế đào tạo IU',
      publisher: 'Trường Đại học Quốc tế',
      institutionId: 'iu',
      docType: 'regulation',
      sourceUrl: 'https://iu.edu.vn/quy-che.pdf',
      publicationDate: '2023-05-01',
      effectiveDate: '2023-09-01',
      docStatus: 'current',
      notes: 'Bản chính thức',
    })

    const empty = toFormValues({
      ...doc,
      institutionId: null,
      sourceUrl: null,
      publicationDate: null,
      effectiveDate: null,
    })
    expect(empty.institutionId).toBe('')
    expect(empty.sourceUrl).toBe('')
    expect(empty.publicationDate).toBe('')
    expect(empty.effectiveDate).toBe('')
  })
})

describe('buildPatch', () => {
  it('is empty for an untouched form, because the API rejects an empty body', () => {
    expect(buildPatch(doc, toFormValues(doc))).toEqual({})
  })

  it('contains only the fields that changed', () => {
    const patch = buildPatch(
      doc,
      values({ title: 'Quy chế đào tạo IU 2024', docStatus: 'superseded' })
    )
    expect(patch).toEqual({
      title: 'Quy chế đào tạo IU 2024',
      docStatus: 'superseded',
    })
  })

  it('trims what it sends and ignores whitespace-only differences', () => {
    expect(buildPatch(doc, values({ title: '  Quy chế mới  ' }))).toEqual({
      title: 'Quy chế mới',
    })
    expect(
      buildPatch(
        doc,
        values({ title: '  Quy chế đào tạo IU ', notes: ' Bản chính thức  ' })
      )
    ).toEqual({})
  })

  it.each([
    'institutionId',
    'sourceUrl',
    'publicationDate',
    'effectiveDate',
  ] as const)('clears %s with null, never with an empty string', (field) => {
    expect(buildPatch(doc, values({ [field]: '' }))).toEqual({ [field]: null })
    expect(buildPatch(doc, values({ [field]: '   ' }))).toEqual({
      [field]: null,
    })
  })

  it('does not report a change for an optional field that was already empty', () => {
    const bare = { ...doc, institutionId: null, sourceUrl: null }
    expect(buildPatch(bare, toFormValues(bare))).toEqual({})
  })

  it('can set a previously empty optional field', () => {
    const bare = { ...doc, institutionId: null }
    expect(buildPatch(bare, values({ institutionId: 'vnu-hcm' }))).toEqual({
      institutionId: 'vnu-hcm',
    })
  })

  it('sends notes as text, even when emptied: the API forbids null notes', () => {
    expect(buildPatch(doc, values({ notes: '' }))).toEqual({ notes: '' })
  })

  it('only ever uses the PATCH_FIELDS of api/documents.py', () => {
    const everything = buildPatch(
      doc,
      values({
        title: 'a',
        publisher: 'b',
        institutionId: '',
        docType: 'c',
        sourceUrl: '',
        publicationDate: '',
        effectiveDate: '',
        docStatus: 'unknown',
        notes: 'd',
      })
    )
    expect(Object.keys(everything).sort()).toEqual([...PATCH_FIELDS].sort())
    for (const system of [
      'id',
      'docId',
      'lang',
      'corpusRole',
      'versionGroup',
    ]) {
      expect(everything).not.toHaveProperty(system)
    }
  })
})

describe('document schema', () => {
  function issues(overrides: Partial<DocumentFormValues>) {
    const result = schema.safeParse(values(overrides))
    return result.success
      ? []
      : result.error.issues.map((i) => [i.path.join('.'), i.message])
  }

  it('accepts the values of an existing document', () => {
    expect(schema.safeParse(toFormValues(doc)).success).toBe(true)
  })

  it.each(['title', 'publisher', 'docType'] as const)(
    'requires %s, as the API does (min length 1, never null)',
    (field) => {
      expect(issues({ [field]: '   ' })).toEqual([
        [field, 'Không được để trống'],
      ])
    }
  )

  it.each([
    ['title', 1001, 1000],
    ['publisher', 501, 500],
    ['docType', 65, 64],
    ['notes', 10001, 10000],
    ['publicationDate', 65, 64],
  ] as const)(
    'limits %s to the length the API allows',
    (field, length, max) => {
      expect(issues({ [field]: 'x'.repeat(length) })).toEqual([
        [field, `Tối đa ${max} ký tự`],
      ])
      expect(issues({ [field]: 'x'.repeat(max) })).toEqual([])
    }
  )

  it('allows empty optional fields and an empty note', () => {
    expect(
      issues({
        institutionId: '',
        sourceUrl: '',
        publicationDate: '',
        effectiveDate: '',
        notes: '',
      })
    ).toEqual([])
  })

  it.each([
    'javascript:alert(1)',
    'ftp://iu.edu.vn/file',
    'iu.edu.vn/quy-che',
    'https://user:secret@iu.edu.vn/',
    'not a url',
  ])('rejects the source URL %s', (sourceUrl) => {
    expect(issues({ sourceUrl })).toEqual([
      [
        'sourceUrl',
        'Đường dẫn phải bắt đầu bằng http:// hoặc https:// và không chứa thông tin đăng nhập',
      ],
    ])
  })

  it.each(['http://iu.edu.vn/a', 'https://iu.edu.vn/a?b=1#c'])(
    'accepts the source URL %s',
    (sourceUrl) => {
      expect(issues({ sourceUrl })).toEqual([])
    }
  )

  it('rejects a status the API does not know', () => {
    const result = schema.safeParse({
      ...toFormValues(doc),
      docStatus: 'draft',
    })
    expect(result.success).toBe(false)
  })

  it('writes its messages in the language it is given', () => {
    const english = createDocumentSchema((key, params) =>
      translate('en', key, params)
    )
    const result = english.safeParse(values({ title: '' }))
    expect(
      result.success ? [] : result.error.issues.map((i) => i.message)
    ).toEqual(['Required'])
  })
})
