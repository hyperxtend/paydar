import { CHANNELS, CHANNEL_LABELS } from '../../types/notification'

interface Props {
  value:    string[]
  onChange: (channels: string[]) => void
}

/** Checkbox tiles for picking one or more notification channels. */
export default function ChannelPicker({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {CHANNELS.map((ch) => {
        const checked = value.includes(ch)
        return (
          <label
            key={ch}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors ${
              checked
                ? 'border-brand-500 bg-brand-50 text-brand-700'
                : 'border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            <input
              type="checkbox"
              className="sr-only"
              checked={checked}
              onChange={() => {
                onChange(
                  checked ? value.filter((v) => v !== ch) : [...value, ch]
                )
              }}
            />
            <span
              className={`h-4 w-4 rounded border flex items-center justify-center flex-shrink-0 ${
                checked ? 'bg-brand-600 border-brand-600' : 'border-gray-300'
              }`}
            >
              {checked && (
                <svg className="h-3 w-3 text-white" viewBox="0 0 12 12" fill="currentColor">
                  <path d="M10 3L5 8.5 2 5.5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
            <span className="text-sm">{CHANNEL_LABELS[ch]}</span>
          </label>
        )
      })}
    </div>
  )
}
