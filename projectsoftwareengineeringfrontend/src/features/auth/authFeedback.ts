import type { Language } from '@/i18n'
import { localizeServerMessage } from '@/i18n/serverMessages'

/**
 * Text for a failed request. The form keeps the thrown value, not text, so the
 * message can be translated when it renders and follows a later language switch.
 * Messages the API writes in Vietnamese pass through unless they are known ones;
 * anything that is not an Error gets the form's own fallback.
 */
export function failureText(
  cause: unknown,
  language: Language,
  fallback: string
): string {
  return cause instanceof Error
    ? localizeServerMessage(language, cause.message)
    : fallback
}
