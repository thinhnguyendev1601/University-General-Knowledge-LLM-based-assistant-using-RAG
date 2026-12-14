/**
 * Schemas for the account forms. The messages are translation keys, not text:
 * the form translates them when it renders (see validationMessage), so an error
 * that is already on screen changes language the moment EN | VI is toggled,
 * with no need to validate again.
 */
import { z } from 'zod'
import type { TranslationKey, TranslationParams } from '@/i18n'

type Translate = (key: TranslationKey, params?: TranslationParams) => string

const MSG = {
  emailRequired: 'validation.emailRequired',
  emailTooLong: 'validation.emailTooLong',
  emailInvalid: 'validation.emailInvalid',
  emailDomain: 'validation.emailDomain',
  passwordRequired: 'validation.passwordRequired',
  passwordTooLong: 'validation.passwordTooLong',
  passwordTooShort: 'validation.passwordTooShort',
  passwordMax: 'validation.passwordMax',
  nameRequired: 'validation.nameRequired',
  nameTooLong: 'validation.nameTooLong',
  confirmMismatch: 'validation.confirmMismatch',
} as const satisfies Record<string, TranslationKey>

/** Turns a schema message (a key) into text in the active language. */
export function validationMessage(
  t: Translate,
  message: string | undefined
): string | undefined {
  // A message that is not a known key (for example zod's own "Required") makes
  // translate fall back to the text itself, so nothing is lost.
  return message === undefined ? undefined : t(message as TranslationKey)
}

export const universityEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, MSG.emailRequired)
  .max(254, MSG.emailTooLong)
  .email(MSG.emailInvalid)
  .refine(
    (value) => value.split('@')[1] === 'university.edu.vn',
    MSG.emailDomain
  )

export const newPasswordSchema = z
  .string()
  .min(15, MSG.passwordTooShort)
  .max(128, MSG.passwordMax)

export const loginSchema = z.object({
  email: universityEmailSchema,
  password: z
    .string()
    .min(1, MSG.passwordRequired)
    .max(128, MSG.passwordTooLong),
})

export const emailRequestSchema = z.object({ email: universityEmailSchema })

export const registrationSchema = z
  .object({
    name: z.string().trim().min(1, MSG.nameRequired).max(100, MSG.nameTooLong),
    email: universityEmailSchema,
    password: newPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: MSG.confirmMismatch,
  })

export const resetPasswordSchema = z
  .object({ password: newPasswordSchema, confirmPassword: z.string() })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: MSG.confirmMismatch,
  })

export type LoginValues = z.infer<typeof loginSchema>
export type EmailRequestValues = z.infer<typeof emailRequestSchema>
export type RegistrationValues = z.infer<typeof registrationSchema>
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>
