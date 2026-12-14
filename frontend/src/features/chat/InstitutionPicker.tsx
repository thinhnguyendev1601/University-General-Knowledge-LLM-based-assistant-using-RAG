import { Badge, Select } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import type { Institution } from '@/types'
import styles from './PromptComposer.module.css'

interface InstitutionPickerProps {
  institutions: Institution[] | undefined
  /** The list could not be loaded: keep auto-detect working and say so. */
  failed: boolean
  /** '' means auto-detect. */
  value: string
  onChange: (institutionId: string) => void
}

export function InstitutionPicker({
  institutions,
  failed,
  value,
  onChange,
}: InstitutionPickerProps) {
  const { t, language } = useTranslation()
  const nameOf = (item: Institution) =>
    language === 'vi' ? item.name_vi : item.name_en
  const indexed = institutions?.filter((item) => item.covered) ?? []
  const notIndexed = institutions?.filter((item) => !item.covered) ?? []

  return (
    <div className={styles.scope}>
      <Badge tone="brand" title={t('app.fullName')}>
        {t('chat.scope.badge')}
      </Badge>
      <Select
        className={styles.scopeSelect}
        aria-label={t('chat.scope.label')}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{t('chat.scope.auto')}</option>
        {indexed.length > 0 && (
          <optgroup label={t('chat.scope.groupIndexed')}>
            {indexed.map((item) => (
              <option key={item.id} value={item.id}>
                {nameOf(item)}
              </option>
            ))}
          </optgroup>
        )}
        {notIndexed.length > 0 && (
          <optgroup label={t('chat.scope.groupNotIndexed')}>
            {notIndexed.map((item) => (
              <option key={item.id} value={item.id} disabled>
                {t('chat.scope.notIndexed', { name: nameOf(item) })}
              </option>
            ))}
          </optgroup>
        )}
      </Select>
      {failed && (
        <p className={styles.scopeNote}>{t('chat.scope.loadFailed')}</p>
      )}
    </div>
  )
}
