import { describe, expect, it } from 'vitest'
import type { z } from 'zod'
import { translate, type TranslationKey, type TranslationParams } from '@/i18n'
import {
  emailRequestSchema,
  loginSchema,
  newPasswordSchema,
  registrationSchema,
  resetPasswordSchema,
  universityEmailSchema,
  validationMessage,
} from '../authValidation'

const tVi = (key: TranslationKey, params?: TranslationParams) =>
  translate('vi', key, params)
const tEn = (key: TranslationKey, params?: TranslationParams) =>
  translate('en', key, params)

/** [path, message] of the first issue, or null when the value is valid. */
function firstIssue(schema: z.ZodTypeAny, value: unknown) {
  const result = schema.safeParse(value)
  if (result.success) return null
  const issue = result.error.issues[0]
  return [issue.path.join('.'), issue.message]
}

const PASSWORD = 'a sufficiently long password'
const registration = {
  name: 'Student',
  email: 'student@university.edu.vn',
  password: PASSWORD,
  confirmPassword: PASSWORD,
}

describe('universityEmailSchema', () => {
  it('normalizes a valid school email', () => {
    expect(universityEmailSchema.parse('  Student@UNIVERSITY.EDU.VN ')).toBe(
      'student@university.edu.vn'
    )
  })

  it.each([
    ['', 'validation.emailRequired'],
    ['khong-phai-email', 'validation.emailInvalid'],
    ['a@gmail.com', 'validation.emailDomain'],
    ['a@cs.university.edu.vn', 'validation.emailDomain'],
    ['a@university.edu.vn.evil.com', 'validation.emailDomain'],
    [`${'a'.repeat(250)}@university.edu.vn`, 'validation.emailTooLong'],
  ])('reports %j with the key %s', (email, key) => {
    expect(firstIssue(universityEmailSchema, email)).toEqual(['', key])
  })
})

describe('password rules', () => {
  it.each([
    ['x'.repeat(14), 'validation.passwordTooShort'],
    ['x'.repeat(129), 'validation.passwordMax'],
  ])('a new password of this length reports %s', (password, key) => {
    expect(firstIssue(newPasswordSchema, password)).toEqual(['', key])
  })

  it('accepts 15 to 128 characters', () => {
    expect(newPasswordSchema.safeParse('x'.repeat(15)).success).toBe(true)
    expect(newPasswordSchema.safeParse('x'.repeat(128)).success).toBe(true)
  })

  it('login only asks for a non-empty password of at most 128 characters', () => {
    const email = 'a@university.edu.vn'
    expect(loginSchema.safeParse({ email, password: '123' }).success).toBe(true)
    expect(firstIssue(loginSchema, { email, password: '' })).toEqual([
      'password',
      'validation.passwordRequired',
    ])
    expect(
      firstIssue(loginSchema, { email, password: 'x'.repeat(129) })
    ).toEqual(['password', 'validation.passwordTooLong'])
  })
})

describe('form schemas', () => {
  it('registration reports name, email and confirmation on their own fields', () => {
    expect(
      firstIssue(registrationSchema, { ...registration, name: '   ' })
    ).toEqual(['name', 'validation.nameRequired'])
    expect(
      firstIssue(registrationSchema, { ...registration, name: 'x'.repeat(101) })
    ).toEqual(['name', 'validation.nameTooLong'])
    expect(
      firstIssue(registrationSchema, { ...registration, email: 'a@gmail.com' })
    ).toEqual(['email', 'validation.emailDomain'])
    expect(
      firstIssue(registrationSchema, {
        ...registration,
        confirmPassword: 'other',
      })
    ).toEqual(['confirmPassword', 'validation.confirmMismatch'])
    expect(registrationSchema.safeParse(registration).success).toBe(true)
  })

  it('password reset checks the confirmation', () => {
    expect(
      firstIssue(resetPasswordSchema, {
        password: PASSWORD,
        confirmPassword: 'x',
      })
    ).toEqual(['confirmPassword', 'validation.confirmMismatch'])
    expect(
      resetPasswordSchema.safeParse({
        password: PASSWORD,
        confirmPassword: PASSWORD,
      }).success
    ).toBe(true)
  })

  it('email request only needs a school email', () => {
    expect(firstIssue(emailRequestSchema, { email: '' })).toEqual([
      'email',
      'validation.emailRequired',
    ])
  })
})

describe('validationMessage', () => {
  const keys: TranslationKey[] = [
    'validation.emailRequired',
    'validation.emailTooLong',
    'validation.emailInvalid',
    'validation.emailDomain',
    'validation.passwordRequired',
    'validation.passwordTooLong',
    'validation.passwordTooShort',
    'validation.passwordMax',
    'validation.nameRequired',
    'validation.nameTooLong',
    'validation.confirmMismatch',
  ]

  it('turns every schema message into real text in both languages', () => {
    for (const key of keys) {
      const vi = validationMessage(tVi, key)
      const en = validationMessage(tEn, key)
      expect(vi, key).not.toBe(key)
      expect(en, key).not.toBe(key)
      expect(vi, key).not.toBe(en)
    }
  })

  it('translates a message that is already on screen when the language changes', () => {
    const message = 'validation.emailDomain'
    expect(validationMessage(tVi, message)).toBe(
      'Vui lòng sử dụng email trường có đuôi @university.edu.vn'
    )
    expect(validationMessage(tEn, message)).toBe(
      'Use your school email ending in @university.edu.vn'
    )
  })

  it('leaves text that is not a key alone, and passes undefined through', () => {
    expect(validationMessage(tEn, 'Required')).toBe('Required')
    expect(validationMessage(tEn, undefined)).toBeUndefined()
  })
})
