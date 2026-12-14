import type { TranslationKey } from '@/i18n'

/** Values of `refusalReason` produced by the backend (docs/07_api_and_wiring.md). */
const REASON_KEYS = {
  institution_not_covered: 'chat.refusal.reasons.institution_not_covered',
  low_retrieval_score: 'chat.refusal.reasons.low_retrieval_score',
  model_abstained: 'chat.refusal.reasons.model_abstained',
  unverified_citation: 'chat.refusal.reasons.unverified_citation',
  invalid_model_output: 'chat.refusal.reasons.invalid_model_output',
} as const satisfies Record<string, TranslationKey>

function isKnownReason(reason: string): reason is keyof typeof REASON_KEYS {
  return Object.hasOwn(REASON_KEYS, reason)
}

/** Unknown or missing reasons get a neutral explanation instead of raw codes. */
export function refusalReasonKey(
  reason: string | null | undefined
): TranslationKey {
  return reason && isKnownReason(reason)
    ? REASON_KEYS[reason]
    : 'chat.refusal.reasons.unknown'
}
