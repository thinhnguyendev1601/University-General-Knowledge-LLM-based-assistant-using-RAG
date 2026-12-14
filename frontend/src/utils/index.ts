import { LOCALES, type Language } from '@/i18n'

/**
 * Tạo UUID đơn giản dùng cho mock data.
 * Không dùng cho bảo mật — chỉ để tạo ID client-side.
 */
export function generateId(): string {
  return crypto.randomUUID()
}

interface RelativeLabels {
  now: string
  minutes: (count: number) => string
  hours: (count: number) => string
  days: (count: number) => string
}

const RELATIVE: Record<Language, RelativeLabels> = {
  vi: {
    now: 'Vừa xong',
    minutes: (count) => `${count} phút trước`,
    hours: (count) => `${count} giờ trước`,
    days: (count) => `${count} ngày trước`,
  },
  en: {
    now: 'Just now',
    minutes: (count) => `${count} min ago`,
    hours: (count) => `${count} h ago`,
    days: (count) => (count === 1 ? '1 day ago' : `${count} days ago`),
  },
}

/**
 * Format ngày giờ ISO 8601 thành chuỗi dễ đọc.
 * Mặc định tiếng Việt để giữ nguyên hành vi cũ.
 */
export function formatDate(
  isoString: string,
  language: Language = 'vi'
): string {
  const date = new Date(isoString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  const labels = RELATIVE[language]

  if (diffMins < 1) return labels.now
  if (diffMins < 60) return labels.minutes(diffMins)
  if (diffHours < 24) return labels.hours(diffHours)
  if (diffDays < 7) return labels.days(diffDays)

  return date.toLocaleDateString(LOCALES[language], {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

/**
 * Tạo tiêu đề hội thoại từ nội dung câu hỏi đầu tiên.
 * Cắt ngắn nếu quá dài.
 */
export function generateConversationTitle(firstMessage: string): string {
  const maxLength = 40
  const trimmed = firstMessage.trim()
  if (trimmed.length <= maxLength) return trimmed
  return trimmed.substring(0, maxLength) + '...'
}

/**
 * Delay helper — dùng cho mock service
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
