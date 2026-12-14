import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui'
import { useTranslation } from '@/hooks/useTranslation'
import styles from './ConversationRename.module.css'

interface ConversationRenameProps {
  title: string
  onSave: (title: string) => Promise<boolean>
  onCancel: () => void
}

export function ConversationRename({
  title,
  onSave,
  onCancel,
}: ConversationRenameProps) {
  const { t } = useTranslation()
  const [value, setValue] = useState(title)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    input.current?.focus()
    input.current?.select()
  }, [])
  return (
    <form
      className={styles.form}
      onSubmit={async (event) => {
        event.preventDefault()
        if (saving || !value.trim()) return
        setSaving(true)
        const saved = await onSave(value.trim())
        setSaving(false)
        if (saved) onCancel()
        else setError(true)
      }}
    >
      <label htmlFor="conversation-title">
        {t('chat.sidebar.renameLabel')}
      </label>
      <input
        ref={input}
        id="conversation-title"
        value={value}
        maxLength={200}
        disabled={saving}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && !saving) onCancel()
        }}
      />
      {error && <p role="alert">{t('chat.sidebar.renameFailed')}</p>}
      <div className={styles.actions}>
        <Button size="sm" type="submit" disabled={saving || !value.trim()}>
          {saving
            ? t('chat.sidebar.renameSaving')
            : t('chat.sidebar.renameSave')}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          type="button"
          onClick={onCancel}
          disabled={saving}
        >
          {t('common.cancel')}
        </Button>
      </div>
    </form>
  )
}
