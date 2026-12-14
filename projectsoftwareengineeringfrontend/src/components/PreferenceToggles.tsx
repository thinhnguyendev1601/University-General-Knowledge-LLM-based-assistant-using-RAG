/**
 * PreferenceToggles — EN | VI switch and light/dark toggle.
 * Shared by the app header and the sign-in screens, so both work before login.
 */
import { useTranslation } from '@/hooks/useTranslation'
import { useUIStore } from '@/hooks/useUIStore'
import { LANGUAGES, type Language, type TranslationKey } from '@/i18n'
import { MoonIcon, SunIcon } from './icons'
import styles from './PreferenceToggles.module.css'

// Each language is named in itself, so it stays recognisable from the other one.
const LANGUAGE_NAMES = {
  en: 'prefs.languageEn',
  vi: 'prefs.languageVi',
} as const satisfies Record<Language, TranslationKey>

export function PreferenceToggles() {
  const { t, language } = useTranslation()
  const theme = useUIStore((state) => state.theme)
  const setLanguage = useUIStore((state) => state.setLanguage)
  const toggleTheme = useUIStore((state) => state.toggleTheme)

  return (
    <div className={styles.group}>
      <div
        className={styles.segment}
        role="group"
        aria-label={t('prefs.language')}
      >
        {LANGUAGES.map((code) => (
          <button
            key={code}
            type="button"
            lang={code}
            className={styles.segmentButton}
            aria-pressed={language === code}
            aria-label={t(LANGUAGE_NAMES[code])}
            onClick={() => setLanguage(code)}
          >
            {code.toUpperCase()}
          </button>
        ))}
      </div>
      <button
        type="button"
        className={styles.themeButton}
        onClick={toggleTheme}
        aria-label={t(theme === 'light' ? 'prefs.toDark' : 'prefs.toLight')}
        id="theme-toggle-btn"
      >
        {theme === 'light' ? <MoonIcon /> : <SunIcon />}
      </button>
    </div>
  )
}
