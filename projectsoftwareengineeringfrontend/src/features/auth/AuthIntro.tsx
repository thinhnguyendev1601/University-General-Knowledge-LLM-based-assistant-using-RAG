import { BrandMark } from '@/components/BrandMark'
import { CheckIcon } from '@/components/icons'
import { useTranslation } from '@/hooks/useTranslation'
import styles from './AuthIntro.module.css'

const POINT_KEYS = [
  'auth.intro.pointCitations',
  'auth.intro.pointScope',
  'auth.intro.pointRefusal',
] as const

/** Left column of the sign-in screens: what the assistant covers and how. */
export function AuthIntro() {
  const { t } = useTranslation()
  return (
    <aside className={styles.intro} aria-label={t('auth.intro.label')}>
      <div className={styles.brand}>
        <BrandMark size={40} />
        <div>
          <p className={styles.brandName}>{t('app.name')}</p>
          <p className={styles.brandSub}>{t('app.fullName')}</p>
        </div>
      </div>
      <div className={styles.body}>
        <p className={styles.headline}>{t('auth.intro.headline')}</p>
        <p className={styles.lead}>{t('auth.intro.lead')}</p>
        <ul className={styles.points}>
          {POINT_KEYS.map((key) => (
            <li key={key}>
              <span className={styles.check}>
                <CheckIcon />
              </span>
              <span>{t(key)}</span>
            </li>
          ))}
        </ul>
        <p className={styles.policy}>{t('auth.intro.policy')}</p>
      </div>
    </aside>
  )
}
