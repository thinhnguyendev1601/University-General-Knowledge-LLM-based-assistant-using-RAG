import { useCallback } from 'react'
import {
  LOCALES,
  translate,
  type TranslationKey,
  type TranslationParams,
} from '@/i18n'
import { useUIStore } from './useUIStore'

/** `t` is stable per language, so it is safe in effect dependency lists. */
export function useTranslation() {
  const language = useUIStore((state) => state.language)
  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) =>
      translate(language, key, params),
    [language]
  )
  return { t, language, locale: LOCALES[language] }
}
