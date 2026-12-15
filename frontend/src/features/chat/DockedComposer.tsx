import type { Institution } from '@/types'
import { InstitutionPicker } from './InstitutionPicker'
import { PromptComposer } from './PromptComposer'

interface DockedComposerProps {
  onSend: (content: string, institutionId?: string) => Promise<boolean>
  disabled: boolean
  institutions: Institution[] | undefined
  institutionsFailed: boolean
  institutionId: string
  onInstitutionChange: (institutionId: string) => void
}

/** Compact composer under the active chat: scope picker and send button only. */
export function DockedComposer({
  onSend,
  disabled,
  institutions,
  institutionsFailed,
  institutionId,
  onInstitutionChange,
}: DockedComposerProps) {
  return (
    <PromptComposer
      variant="docked"
      onSend={onSend}
      disabled={disabled}
      institutionId={institutionId}
      renderStart={() => (
        <InstitutionPicker
          institutions={institutions}
          failed={institutionsFailed}
          value={institutionId}
          onChange={onInstitutionChange}
        />
      )}
    />
  )
}