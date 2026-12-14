/**
 * i18n core: a typed dictionary lookup, no runtime library.
 * Pure module: it must not import hooks or stores.
 */
import { en } from './en'
import { vi, type Dictionary } from './vi'

export type Language = 'en' | 'vi'

/** Button order in the EN | VI switch. */
export const LANGUAGES: readonly Language[] = ['en', 'vi']

/** Vietnamese is the default: the audience is HCMIU students. */
export const DEFAULT_LANGUAGE: Language = 'vi'

export const LOCALES: Record<Language, string> = {
  en: 'en-US',
  vi: 'vi-VN',
}

/** Every dotted path that ends in a string, e.g. 'chat.composer.send'. */
type Leaves<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? `${Prefix}${K}`
    : Leaves<T[K], `${Prefix}${K}.`>
}[keyof T & string]

export type TranslationKey = Leaves<Dictionary>
export type TranslationParams = Record<string, string | number>

const dictionaries: Record<Language, Dictionary> = { vi, en }

export function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'vi'
}

function lookup(dictionary: Dictionary, key: string): string | undefined {
  let node: unknown = dictionary
  for (const part of key.split('.')) {
    if (typeof node !== 'object' || node === null) return undefined
    node = (node as Record<string, unknown>)[part]
  }
  return typeof node === 'string' ? node : undefined
}

export function translate(
  language: Language,
  key: TranslationKey,
  params?: TranslationParams
): string {
  const template =
    lookup(dictionaries[language], key) ??
    lookup(dictionaries[DEFAULT_LANGUAGE], key) ??
    key
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match
  )
}
