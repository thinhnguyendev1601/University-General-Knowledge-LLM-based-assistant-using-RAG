import { describe, expect, it } from 'vitest'
import {
  DEFAULT_LANGUAGE,
  LANGUAGES,
  isLanguage,
  translate,
  type TranslationKey,
} from '..'
import { en } from '../en'
import { vi as vietnamese } from '../vi'

/** { a: { b: 'x' } } becomes { 'a.b': 'x' }. */
function flatten(node: unknown, prefix = ''): Record<string, string> {
  if (typeof node === 'string') return { [prefix]: node }
  if (typeof node !== 'object' || node === null) return {}
  return Object.entries(node).reduce<Record<string, string>>(
    (all, [key, value]) => ({
      ...all,
      ...flatten(value, prefix ? `${prefix}.${key}` : key),
    }),
    {}
  )
}

function placeholders(text: string): string {
  return [...text.matchAll(/\{(\w+)\}/g)]
    .map((match) => match[1])
    .sort()
    .join(',')
}

const viFlat = flatten(vietnamese)
const enFlat = flatten(en)

describe('dictionaries', () => {
  it('define exactly the same keys in English and Vietnamese', () => {
    expect(Object.keys(enFlat).sort()).toEqual(Object.keys(viFlat).sort())
  })

  it('use the same {placeholders} in both languages', () => {
    for (const key of Object.keys(viFlat)) {
      expect(placeholders(enFlat[key]), key).toBe(placeholders(viFlat[key]))
    }
  })

  it('have no empty values', () => {
    for (const [key, value] of [
      ...Object.entries(viFlat),
      ...Object.entries(enFlat),
    ]) {
      expect(value.trim(), key).not.toBe('')
    }
  })

  it('keep the Vietnamese strings the existing auth tests rely on', () => {
    expect(translate('vi', 'validation.emailDomain')).toBe(
      'Vui lòng sử dụng email trường có đuôi @university.edu.vn'
    )
    expect(translate('vi', 'validation.confirmMismatch')).toBe(
      'Mật khẩu xác nhận không khớp'
    )
    expect(translate('vi', 'auth.links.login')).toBe('Đăng nhập')
    expect(translate('vi', 'auth.links.register')).toBe('Đăng ký')
    expect(translate('vi', 'errors.connection')).toBe(
      'Không thể kết nối đến server. Vui lòng thử lại.'
    )
  })
})

describe('translate', () => {
  it('fills {placeholders} from params', () => {
    expect(translate('en', 'chat.sidebar.rename', { title: 'Exam' })).toBe(
      'Rename conversation Exam'
    )
    expect(translate('vi', 'chat.sidebar.rename', { title: 'Exam' })).toBe(
      'Đổi tên hội thoại Exam'
    )
  })

  it('accepts numbers as params', () => {
    expect(translate('en', 'chat.sources.title', { count: 2 })).toBe(
      'Sources used (2)'
    )
  })

  it('leaves a placeholder visible when its param is missing', () => {
    expect(translate('vi', 'chat.sidebar.rename')).toContain('{title}')
    expect(translate('vi', 'chat.sidebar.rename', { other: 1 })).toContain(
      '{title}'
    )
  })

  it('returns the key itself for an unknown key instead of throwing', () => {
    const missing = 'no.such.key' as string as TranslationKey
    expect(translate('en', missing)).toBe('no.such.key')
  })
})

describe('language helpers', () => {
  it('defaults to Vietnamese and orders the switch as EN | VI', () => {
    expect(DEFAULT_LANGUAGE).toBe('vi')
    expect(LANGUAGES).toEqual(['en', 'vi'])
  })

  it('recognises only supported language codes', () => {
    expect(isLanguage('en')).toBe(true)
    expect(isLanguage('vi')).toBe(true)
    expect(isLanguage('fr')).toBe(false)
    expect(isLanguage(undefined)).toBe(false)
    expect(isLanguage(null)).toBe(false)
  })
})
