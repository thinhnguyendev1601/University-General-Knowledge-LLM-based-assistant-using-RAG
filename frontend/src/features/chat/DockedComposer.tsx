import type { Institution } from '@/types'
import { InstitutionPicker } from './InstitutionPicker'
import { PromptComposer } from './PromptComposer'
import { TopicPills } from './TopicPills'

interface DockedComposerProps {
  onSend: (content: string, institutionId?: string) => Promise<boolean>
  disabled: boolean
  institutions: Institution[] | undefined
  institutionsFailed: boolean
  institutionId: string
  onInstitutionChange: (institutionId: string) => void
}

/** The compact composer under the chat: scope picker and topic pills share its toolbar. */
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
      renderStart={(insertText) => (
        <>
          <InstitutionPicker
            institutions={institutions}
            failed={institutionsFailed}
            value={institutionId}
            onChange={onInstitutionChange}
          />
          <TopicPills onPick={insertText} />
        </>
      )}
    />
  )
}
